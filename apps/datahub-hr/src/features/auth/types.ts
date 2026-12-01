import type { Localized } from '@datahub/shared-types';
import type { Permission, Role } from '@/services/auth/permissions';
import type { TokenSet } from '@/services/auth/tokenStorage';

/** The signed-in user, read entirely from the access token (never from storage or the app itself). */
export interface Session {
  userId: string;
  email: string;
  name: string;
  /** The first role this app knows; for display only — access follows `permissions`. */
  role: Role;
  permissions: readonly Permission[];
  /** Epoch milliseconds (the access token's expiry). */
  expiresAt: number;
}

export interface DevAccount {
  id: string;
  name: Localized<string>;
  role: Role;
}

/**
 * How tokens are obtained. The real adapter will run the DataHub Workspace's authorization flow (Authorization Code +
 * PKCE, native redirect) once the Workspace offers it; screens and session handling do not change.
 */
export interface AuthAdapter {
  /** Fictional accounts offered by the development adapter; empty for a real flow. */
  readonly devAccounts: readonly DevAccount[];
  signIn(accountId: string): Promise<TokenSet>;
  /** Rejects when the session can no longer be renewed. */
  refresh(refreshToken: string): Promise<TokenSet>;
  /** Ends the session on the server (best effort). */
  signOut(tokens: TokenSet): Promise<void>;
}
