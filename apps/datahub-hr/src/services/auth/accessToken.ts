/*
 * The backend access token (JWT). Same claims the Admin Portal reads. Decoded only — the signature is the backend's to
 * verify on every request.
 */

export interface AccessTokenClaims {
  /** The user id (`sub`). */
  userId: string;
  email: string;
  displayName: string;
  /** `role` claim(s). */
  roles: string[];
  /** `permission` claims, e.g. `hr.leave.approve.team`. */
  permissions: string[];
  /** Epoch milliseconds. */
  expiresAt: number;
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  return new TextDecoder().decode(Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)));
}

/** The claims of a well-formed token (expired ones included — check `expiresAt`), otherwise `null`. */
export function readAccessToken(token: string): AccessTokenClaims | null {
  try {
    const claims = JSON.parse(decodeBase64Url(token.split('.')[1] ?? '')) as Record<string, unknown>;
    if (typeof claims.sub !== 'string' || typeof claims.email !== 'string' || typeof claims.exp !== 'number') return null;
    // A claim with one value is a string, with several an array.
    const list = (value: unknown) => [value ?? []].flat().filter((v): v is string => typeof v === 'string');
    return {
      userId: claims.sub,
      email: claims.email,
      displayName: typeof claims.display_name === 'string' && claims.display_name ? claims.display_name : claims.email,
      roles: list(claims.role),
      permissions: list(claims.permission),
      expiresAt: claims.exp * 1000,
    };
  } catch {
    return null;
  }
}
