import type { AuthAdapter } from '@/features/auth/types';

/*
 * The adapter in force. There is no native Workspace flow yet, so production builds have NONE (`null`): the app says
 * sign-in is unavailable. Metro removes the `require` below from production bundles — keep it inside the `__DEV__` test.
 */
export const authAdapter: AuthAdapter | null = __DEV__
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- a static import would ship it to production.
  ? (require('@/features/auth/devAuthMock') as typeof import('@/features/auth/devAuthMock')).devAuthAdapter
  : null;
