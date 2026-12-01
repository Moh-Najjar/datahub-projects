import type { Localized } from '@datahub/shared-types';

/* The Admin Portal has no notification feed yet (settings only): this contract is a mobile-first draft. */

export type NotificationType = 'leave' | 'attendance' | 'document' | 'announcement';

/** What a notification is about, so the app can open it. */
export type NotificationTarget =
  | { kind: 'leave' | 'approval' | 'document'; id: string }
  | { kind: 'attendance' };

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: Localized<string>;
  body: Localized<string>;
  /** ISO timestamp. */
  createdAt: string;
  read: boolean;
  target: NotificationTarget | null;
}

export interface NotificationFilters {
  read: boolean;
}
