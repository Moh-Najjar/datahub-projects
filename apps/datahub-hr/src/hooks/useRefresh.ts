import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

/** Pull-to-refresh: asks every query on screen again. Failures are shown by the sections themselves. */
export function useRefresh() {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = () => {
    setRefreshing(true);
    void queryClient.refetchQueries({ type: 'active' }).finally(() => setRefreshing(false));
  };
  return { refreshing, onRefresh };
}
