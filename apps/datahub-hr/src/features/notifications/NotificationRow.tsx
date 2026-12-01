import { useRouter } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { IconTile } from '@/components/IconTile';
import { ListItem } from '@/components/ListItem';
import { StatusChip } from '@/components/StatusChip';
import type { AppNotification, NotificationType } from '@/features/notifications/types';
import { useI18n } from '@/i18n/I18nProvider';

export const NOTIFICATION_ICONS: Record<NotificationType, IconName> = {
  leave: 'leave',
  attendance: 'attendance',
  document: 'document',
  announcement: 'announcement',
};

/** One inbox entry; opens its details. */
export function NotificationRow({ item, divider }: { item: AppNotification; divider: boolean }) {
  const router = useRouter();
  const { t, pick, format } = useI18n();
  return (
    <ListItem
      divider={divider}
      leading={<IconTile icon={NOTIFICATION_ICONS[item.type]} />}
      title={pick(item.title)}
      subtitle={pick(item.body)}
      meta={format.date(item.createdAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
      trailing={item.read ? null : <StatusChip label={t.notifications.unreadItem} tone="info" />}
      onPress={() => router.push({ pathname: '/notification/[id]', params: { id: item.id } })}
    />
  );
}
