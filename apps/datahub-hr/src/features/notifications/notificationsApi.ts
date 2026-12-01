import { markAllRead, notificationsOf } from '@/features/notifications/notificationsMock';
import type { AppNotification, NotificationFilters } from '@/features/notifications/types';
import { queryCollection } from '@/services/api/mock/collection';
import { mockRequest, type RequestOptions } from '@/services/api/mock/mockRequest';
import type { ListParams, Paginated } from '@/services/api/types';

/* Every signed-in user has an inbox; another user's notification does not exist for the caller. */
export const notificationsApi = {
  list: (params: ListParams<NotificationFilters>, options?: RequestOptions): Promise<Paginated<AppNotification>> =>
    mockRequest((c) => queryCollection(notificationsOf(c.userId).all(), params), options),

  get: (id: string, options?: RequestOptions): Promise<AppNotification> =>
    mockRequest((c) => notificationsOf(c.userId).get(id), options),

  getUnreadCount: (options?: RequestOptions): Promise<number> =>
    mockRequest((c) => notificationsOf(c.userId).all().filter((n) => !n.read).length, options),

  markRead: (id: string): Promise<AppNotification> => mockRequest((c) => notificationsOf(c.userId).update(id, { read: true })),

  markAllRead: (): Promise<number> => mockRequest((c) => markAllRead(c.userId)),
};
