import { getMockConfig, takeQueuedFailure } from '@/services/api/mock/mockConfig';
import { ApiError } from '@/services/api/types';
import { readAccessToken } from '@/services/auth/accessToken';
import { getAccessToken, reportUnauthorized } from '@/services/auth/credentials';
import { permissionsFromToken, type Permission } from '@/services/auth/permissions';

export interface RequestOptions {
  signal?: AbortSignal;
}

export interface MockRequestOptions extends RequestOptions {
  /** The caller needs ANY of these permissions (`FORBIDDEN` otherwise). */
  requires?: readonly Permission[];
}

/** Who is asking, as the backend knows it: from the access token only. */
export interface Caller {
  userId: string;
  permissions: readonly Permission[];
}

/** React Native's `AbortSignal` has no `reason`, so cancellation is reported with a standard `AbortError`. */
function abortError(): Error {
  const error = new Error('Aborted');
  error.name = 'AbortError';
  return error;
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort);
  });
}

function authorize(token: string | null, requires: readonly Permission[] | undefined): Caller {
  const claims = token ? readAccessToken(token) : null;
  if (!claims || claims.expiresAt <= Date.now()) {
    // Only a request made with the token still in force ends the session.
    if (token && token === getAccessToken()) reportUnauthorized();
    throw new ApiError('UNAUTHORIZED', 'Not signed in');
  }
  const permissions = permissionsFromToken(claims.permissions);
  if (requires && !requires.some((p) => permissions.includes(p))) throw new ApiError('FORBIDDEN', 'Permission required');
  return { userId: claims.userId, permissions };
}

/**
 * Runs one SIMULATED API call: waits a random latency, applies queued/random failures, checks the access token sent
 * with the request, then runs the handler. Results are deep-cloned so callers can never mutate the in-memory data.
 * Handlers throw `ApiError` for business errors.
 */
export async function mockRequest<T>(handler: (caller: Caller) => T, { signal, requires }: MockRequestOptions = {}): Promise<T> {
  const { delayMs, failureRate } = getMockConfig();
  const queued = takeQueuedFailure();
  const token = getAccessToken();
  const latency = delayMs.min + Math.random() * Math.max(0, delayMs.max - delayMs.min);
  if (latency > 0) await wait(latency, signal);

  if (queued) throw new ApiError(queued, `Simulated ${queued} error`);
  if (failureRate > 0 && Math.random() < failureRate) throw new ApiError('SERVER', 'Simulated server error');

  return structuredClone(handler(authorize(token, requires)));
}
