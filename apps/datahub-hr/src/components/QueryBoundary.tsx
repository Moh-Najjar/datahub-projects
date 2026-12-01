import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ErrorState, LoadingState } from '@/components/states';

export interface QueryBoundaryProps<T> {
  query: UseQueryResult<T>;
  loadingLines?: number;
  children: (data: T) => ReactNode;
}

/** Loading / error + retry / data for one query. Data already on screen stays when a refresh fails. */
export function QueryBoundary<T>({ query, loadingLines, children }: QueryBoundaryProps<T>) {
  if (query.data !== undefined) return children(query.data);
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  return <LoadingState lines={loadingLines} />;
}
