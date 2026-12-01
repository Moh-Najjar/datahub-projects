import type { Session } from '@/features/auth/types';
import { readAccessToken } from '@/services/auth/accessToken';
import { isRole, permissionsFromToken } from '@/services/auth/permissions';

/**
 * `expired` may still be renewed; `no-access` is a valid DataHub user without an HR role (as in the Admin Portal);
 * `invalid` is not a usable token.
 */
export type SessionResult = { ok: true; session: Session } | { ok: false; reason: 'expired' | 'no-access' | 'invalid' };

export function sessionFromToken(accessToken: string, now: number = Date.now()): SessionResult {
  const claims = readAccessToken(accessToken);
  if (!claims) return { ok: false, reason: 'invalid' };
  const role = claims.roles.find(isRole);
  if (!role) return { ok: false, reason: 'no-access' };
  if (claims.expiresAt <= now) return { ok: false, reason: 'expired' };
  const { userId, email, displayName: name, expiresAt } = claims;
  return { ok: true, session: { userId, email, name, role, expiresAt, permissions: permissionsFromToken(claims.permissions) } };
}
