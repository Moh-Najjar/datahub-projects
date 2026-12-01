import { focusManager, QueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { isRetryable } from '@/services/api/types';

/**
 * TanStack Query defaults (as in the Admin Portal): 30 s freshness, no retry on client errors, two retries on
 * network/server errors, mutations never retried. Cached data stays in memory only — nothing is persisted.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => isRetryable(error) && failureCount < 2,
      },
      mutations: { retry: false },
    },
  });
}

/** React Native has no window focus: stale queries refresh when the app returns to the foreground. */
export function useRefreshOnForeground(): void {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
    return () => subscription.remove();
  }, []);
}
