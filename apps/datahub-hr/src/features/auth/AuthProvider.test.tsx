import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import type { AuthAdapter } from '@/features/auth/types';
import { getAccessToken, reportUnauthorized } from '@/services/auth/credentials';
import { tokenStorage } from '@/services/auth/tokenStorage';
import { storeSession, testToken } from '@/test/auth';

const adapter = (overrides: Partial<AuthAdapter> = {}): AuthAdapter => ({
  devAccounts: [],
  signIn: jest.fn(async () => ({ accessToken: testToken(), refreshToken: 'refresh-1' })),
  refresh: jest.fn(async () => ({ accessToken: testToken({ expiresIn: 1800 }), refreshToken: 'refresh-2' })),
  signOut: jest.fn(async () => {}),
  ...overrides,
});

async function start(authAdapter: AuthAdapter | null = adapter()) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider adapter={authAdapter}>{children}</AuthProvider>
    </QueryClientProvider>
  );
  const hook = await renderHook(useAuth, { wrapper });
  await waitFor(() => expect(hook.result.current.state.status).not.toBe('restoring'));
  return { ...hook, queryClient };
}

const refused = () => Promise.reject(new Error('refused'));

describe('restoring a session', () => {
  it('starts signed out without stored tokens', async () => {
    const { result } = await start();
    expect(result.current.state).toEqual({ status: 'signedOut', reason: null });
  });

  it('restores a valid session and sends its token with requests', async () => {
    await storeSession();
    const { result } = await start();
    expect(result.current.state.status).toBe('signedIn');
    expect(getAccessToken()).not.toBeNull();
  });

  it('renews an expired token', async () => {
    await storeSession({ expiresIn: -10 }, 'refresh-1');
    const auth = adapter();
    const { result } = await start(auth);
    await waitFor(() => expect(result.current.state.status).toBe('signedIn'));
    expect(auth.refresh).toHaveBeenCalledWith('refresh-1');
  });

  it('ends an expired session that cannot be renewed and removes its tokens', async () => {
    await storeSession({ expiresIn: -10 }, 'refresh-1');
    const { result } = await start(adapter({ refresh: refused }));
    await waitFor(() => expect(result.current.state).toEqual({ status: 'signedOut', reason: 'expired' }));
    await waitFor(async () => expect(await tokenStorage.read()).toBeNull());
  });

  it('refuses a user without an HR role', async () => {
    await storeSession({ role: 'blogs-admin' });
    const { result } = await start();
    expect(result.current.state).toEqual({ status: 'signedOut', reason: 'noAccess' });
  });

  it('discards stored tokens when there is no sign-in adapter (production)', async () => {
    await storeSession();
    const { result } = await start(null);
    expect(result.current.state.status).toBe('signedOut');
    await waitFor(async () => expect(await tokenStorage.read()).toBeNull());
  });
});

describe('signing in and out', () => {
  it('stores the tokens, then removes tokens, credentials and cached data on sign-out', async () => {
    const auth = adapter();
    const { result, queryClient } = await start(auth);
    await act(() => result.current.signIn('any'));
    expect(result.current.state.status).toBe('signedIn');
    await waitFor(async () => expect(await tokenStorage.read()).toMatchObject({ refreshToken: 'refresh-1' }));

    queryClient.setQueryData(['profile', 'me'], { private: true });
    await act(async () => result.current.signOut());
    expect(result.current.state).toEqual({ status: 'signedOut', reason: null });
    expect(getAccessToken()).toBeNull();
    expect(queryClient.getQueryData(['profile', 'me'])).toBeUndefined();
    expect(auth.signOut).toHaveBeenCalled();
    await waitFor(async () => expect(await tokenStorage.read()).toBeNull());
  });

  it('reports a failed sign-in', async () => {
    const { result } = await start(adapter({ signIn: refused }));
    await act(() => result.current.signIn('any'));
    expect(result.current.state).toEqual({ status: 'signedOut', reason: 'failed' });
  });

  it('does not let a renewal that finishes late restore a signed-out session', async () => {
    let finish = () => {};
    const refresh: AuthAdapter['refresh'] = () =>
      new Promise((resolve) => (finish = () => resolve({ accessToken: testToken(), refreshToken: 'late' })));
    await storeSession({}, 'refresh-1');
    const { result } = await start(adapter({ refresh }));
    await act(async () => reportUnauthorized());
    await act(async () => result.current.signOut());
    await act(async () => finish());
    expect(result.current.state.status).toBe('signedOut');
    expect(getAccessToken()).toBeNull();
  });
});

describe('while signed in', () => {
  afterEach(() => jest.useRealTimers());

  it('renews the token shortly before it expires', async () => {
    jest.useFakeTimers();
    await storeSession({ expiresIn: 120 }, 'refresh-1');
    const auth = adapter();
    const { result } = await start(auth);
    expect(auth.refresh).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTimeAsync(61_000));
    expect(auth.refresh).toHaveBeenCalledTimes(1);
    expect(result.current.state.status).toBe('signedIn');
  });

  it('keeps the session until expiry when renewal is refused, then ends it', async () => {
    jest.useFakeTimers();
    await storeSession({ expiresIn: 120 }, 'refresh-1');
    const { result } = await start(adapter({ refresh: refused }));
    await act(() => jest.advanceTimersByTimeAsync(61_000));
    expect(result.current.state.status).toBe('signedIn');
    await act(() => jest.advanceTimersByTimeAsync(60_000));
    expect(result.current.state).toEqual({ status: 'signedOut', reason: 'expired' });
  });

  it('ends the session when the backend rejects the token and it cannot be renewed', async () => {
    await storeSession({}, 'refresh-1');
    const { result } = await start(adapter({ refresh: refused }));
    await act(async () => reportUnauthorized());
    await waitFor(() => expect(result.current.state).toEqual({ status: 'signedOut', reason: 'expired' }));
  });
});
