import { useQueryClient } from '@tanstack/react-query';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { authAdapter } from '@/features/auth/authAdapter';
import { sessionFromToken } from '@/features/auth/session';
import type { AuthAdapter, Session } from '@/features/auth/types';
import { onUnauthorized, setAccessToken } from '@/services/auth/credentials';
import { tokenStorage, type TokenSet } from '@/services/auth/tokenStorage';

/** Renew this long before the access token expires. */
const REFRESH_AHEAD_MS = 60_000;

/** Why the user is on the sign-in screen without having asked to be. */
export type SignOutReason = 'expired' | 'noAccess' | 'failed';

export type AuthState =
  | { status: 'restoring' }
  | { status: 'signedOut'; reason: SignOutReason | null }
  | { status: 'signedIn'; session: Session; tokens: TokenSet };

export interface AuthContextValue {
  state: AuthState;
  adapter: AuthAdapter | null;
  signIn: (accountId: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Owns the session: restores it from secure storage, renews it, ends it when it expires or the backend rejects it, and
 * on every sign-out removes the tokens and all cached HR data. Must sit inside the QueryClientProvider.
 */
export function AuthProvider({ adapter = authAdapter, children }: { adapter?: AuthAdapter | null; children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>({ status: 'restoring' });
  /** The tokens in force, readable by timers and listeners. */
  const current = useRef<TokenSet | null>(null);
  /** Bumped by every sign-in and sign-out, so a slower earlier operation cannot overwrite a newer one. */
  const generation = useRef(0);
  const renewal = useRef<Promise<void> | null>(null);
  /** Secure-storage writes run in order: a late write must never follow a sign-out's removal. */
  const storage = useRef<Promise<void>>(Promise.resolve());

  const persist = useCallback((tokens: TokenSet | null) => {
    storage.current = storage.current.then(() => (tokens ? tokenStorage.write(tokens) : tokenStorage.clear()));
  }, []);

  const end = useCallback(
    (reason: SignOutReason | null) => {
      generation.current++;
      current.current = null;
      setAccessToken(null);
      persist(null);
      setState({ status: 'signedOut', reason });
    },
    [persist],
  );

  const apply = useCallback(
    (tokens: TokenSet) => {
      const result = sessionFromToken(tokens.accessToken);
      if (!result.ok) {
        end(result.reason === 'no-access' ? 'noAccess' : result.reason === 'expired' ? 'expired' : 'failed');
        return;
      }
      current.current = tokens;
      setAccessToken(tokens.accessToken);
      persist(tokens);
      setState({ status: 'signedIn', session: result.session, tokens });
    },
    [end, persist],
  );

  /** One renewal at a time. `keepIfValid`: a failure leaves a still-valid session to run to its expiry. */
  const renew = useCallback(
    (tokens: TokenSet, keepIfValid: boolean) => {
      renewal.current ??= (async () => {
        const started = generation.current;
        try {
          if (!adapter || !tokens.refreshToken) throw new Error('This session cannot be renewed');
          const next = await adapter.refresh(tokens.refreshToken);
          if (started !== generation.current) return;
          apply(next);
          // Anything refused with the old token is asked again.
          void queryClient.invalidateQueries();
        } catch {
          if (started !== generation.current) return;
          if (!(keepIfValid && sessionFromToken(tokens.accessToken).ok)) end('expired');
        }
      })().finally(() => {
        renewal.current = null;
      });
      return renewal.current;
    },
    [adapter, apply, end, queryClient],
  );

  // Restore the stored session once.
  useEffect(() => {
    const started = generation.current;
    void tokenStorage.read().then((tokens) => {
      if (started !== generation.current) return;
      if (!tokens || !adapter) return end(null);
      const result = sessionFromToken(tokens.accessToken);
      if (result.ok || result.reason !== 'expired') return apply(tokens);
      return renew(tokens, false);
    });
  }, [adapter, apply, end, renew]);

  // Renew shortly before expiry; at expiry renew or end. Timers pause in the background, so check on return too.
  const tokens = state.status === 'signedIn' ? state.tokens : null;
  const expiresAt = state.status === 'signedIn' ? state.session.expiresAt : null;
  useEffect(() => {
    if (!tokens || expiresAt === null) return;
    const ahead = expiresAt - REFRESH_AHEAD_MS - Date.now();
    const early = ahead > 0 ? setTimeout(() => void renew(tokens, true), ahead) : undefined;
    const atExpiry = setTimeout(() => void renew(tokens, false), Math.max(0, expiresAt - Date.now()));
    const foreground = AppState.addEventListener('change', (app) => {
      if (app === 'active' && Date.now() >= expiresAt - REFRESH_AHEAD_MS) void renew(tokens, true);
    });
    return () => {
      clearTimeout(early);
      clearTimeout(atExpiry);
      foreground.remove();
    };
  }, [tokens, expiresAt, renew]);

  useEffect(
    () =>
      onUnauthorized(() => {
        if (current.current) void renew(current.current, false);
      }),
    [renew],
  );

  // Signed out: the protected screens are gone, so nothing refetches what is removed here.
  useEffect(() => {
    if (state.status === 'signedOut') queryClient.clear();
  }, [state.status, queryClient]);

  const signIn = useCallback(
    async (accountId: string) => {
      if (!adapter) return;
      const started = ++generation.current;
      try {
        const next = await adapter.signIn(accountId);
        if (started !== generation.current) return;
        // Never show one user's cached data to the next.
        queryClient.clear();
        apply(next);
      } catch {
        if (started === generation.current) end('failed');
      }
    },
    [adapter, apply, end, queryClient],
  );

  const signOut = useCallback(() => {
    const leaving = current.current;
    end(null);
    if (leaving) void adapter?.signOut(leaving).catch(() => undefined);
  }, [adapter, end]);

  const value = useMemo(() => ({ state, adapter, signIn, signOut }), [state, adapter, signIn, signOut]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
