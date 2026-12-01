import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '@/features/notifications/notificationsApi';
import type { NotificationFilters } from '@/features/notifications/types';
import type { ListParams } from '@/services/api/types';

export const useNotifications = (params: ListParams<NotificationFilters>) =>
  useQuery({ queryKey: ['notifications', 'list', params], queryFn: ({ signal }) => notificationsApi.list(params, { signal }) });

export const useNotification = (id: string) =>
  useQuery({ queryKey: ['notifications', 'item', id], queryFn: ({ signal }) => notificationsApi.get(id, { signal }) });

export const useUnreadNotificationCount = () =>
  useQuery({ queryKey: ['notifications', 'unread'], queryFn: ({ signal }) => notificationsApi.getUnreadCount({ signal }) });

function useNotificationMutation<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }) });
}

export const useMarkRead = () => useNotificationMutation((id: string) => notificationsApi.markRead(id));

export const useMarkAllRead = () => useNotificationMutation(() => notificationsApi.markAllRead());
