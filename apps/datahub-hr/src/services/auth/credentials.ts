/*
 * The access token API requests are sent with, held in memory. The auth feature sets it; API services (and the future
 * HTTP client) read it and report a rejected token here.
 */

let accessToken: string | null = null;
const listeners = new Set<() => void>();

export const getAccessToken = () => accessToken;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

/** Called when the backend answers `UNAUTHORIZED`. */
export function reportUnauthorized(): void {
  for (const listener of listeners) listener();
}

export function onUnauthorized(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
