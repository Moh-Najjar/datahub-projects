import { useState } from 'react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChoiceChips } from '@/components/ChoiceChips';
import { Notice } from '@/components/Notice';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/states';
import { NotificationRow } from '@/features/notifications/NotificationRow';
import { useMarkAllRead, useNotifications, useUnreadNotificationCount } from '@/features/notifications/useNotifications';
import { useRefresh } from '@/hooks/useRefresh';
import { errorText } from '@/i18n/errorText';
import { useI18n } from '@/i18n/I18nProvider';

export function NotificationsScreen() {
  const { t } = useI18n();
  const [view, setView] = useState<'all' | 'unread'>('all');
  const notifications = useNotifications({
    page: 1,
    pageSize: 50,
    sortBy: 'createdAt',
    sortDirection: 'desc',
    filters: view === 'unread' ? { read: false } : {},
  });
  const unread = useUnreadNotificationCount().data ?? 0;
  const markAll = useMarkAllRead();
  const refresh = useRefresh();
  return (
    <Screen title={t.tabs.notifications} refresh={refresh}>
      <ChoiceChips
        label={t.tabs.notifications}
        value={view}
        onChange={setView}
        choices={[
          { value: 'all', label: t.requestList.all },
          { value: 'unread', label: t.notifications.unreadItem },
        ]}
      />
      {unread > 0 ? (
        <Button variant="secondary" label={t.notifications.markAll} disabled={markAll.isPending} onPress={() => markAll.mutate(undefined)} />
      ) : null}
      {markAll.isError ? <Notice tone="error" message={errorText(markAll.error, t)} /> : null}
      <Card list>
        <QueryBoundary query={notifications} loadingLines={5}>
          {({ items }) =>
            items.length === 0 ? (
              <EmptyState icon="notifications" message={view === 'unread' ? t.notifications.noUnread : t.notifications.empty} />
            ) : (
              items.map((item, index) => <NotificationRow key={item.id} item={item} divider={index > 0} />)
            )
          }
        </QueryBoundary>
      </Card>
      <Notice message={t.notifications.noPush} />
    </Screen>
  );
}
