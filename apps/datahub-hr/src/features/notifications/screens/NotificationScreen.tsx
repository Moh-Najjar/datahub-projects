import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { useAccess } from '@/features/auth/access';
import { NOTIFICATION_ICONS } from '@/features/notifications/NotificationRow';
import type { AppNotification, NotificationTarget } from '@/features/notifications/types';
import { useMarkRead, useNotification } from '@/features/notifications/useNotifications';
import { useI18n } from '@/i18n/I18nProvider';
import type { Feature } from '@/services/auth/features';
import { spacing } from '@/theme/tokens';

/** Where a notification leads, and the feature the user needs to go there. */
function destination(target: NotificationTarget): { feature: Feature; href: Href } {
  switch (target.kind) {
    case 'leave':
      return { feature: 'leave', href: { pathname: '/leave-request/[id]', params: { id: target.id } } };
    case 'approval':
      return { feature: 'approvals', href: { pathname: '/approvals/[id]', params: { id: target.id } } };
    case 'document':
      return { feature: 'documents', href: { pathname: '/documents/[id]', params: { id: target.id } } };
    case 'attendance':
      return { feature: 'attendance', href: '/attendance' };
  }
}

function Details({ item }: { item: AppNotification }) {
  const router = useRouter();
  const { t, pick, format } = useI18n();
  const { canUse } = useAccess();
  const { mutate: markRead } = useMarkRead();
  const { id, read } = item;

  // Opening a notification reads it.
  useEffect(() => {
    if (!read) markRead(id);
  }, [id, read, markRead]);

  const to = item.target ? destination(item.target) : null;
  return (
    <>
      <Card style={styles.card}>
        <IconTile icon={NOTIFICATION_ICONS[item.type]} />
        <AppText variant="heading">{pick(item.title)}</AppText>
        <AppText>{pick(item.body)}</AppText>
        <AppText variant="caption" color="textMuted">
          {format.date(item.createdAt, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </AppText>
      </Card>
      {to && canUse(to.feature) ? <Button label={t.notifications.open} onPress={() => router.push(to.href)} /> : null}
    </>
  );
}

export function NotificationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const notification = useNotification(id);
  return (
    <Screen detail title={t.notifications.details}>
      <QueryBoundary query={notification}>{(item) => <Details item={item} />}</QueryBoundary>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.xs, alignItems: 'flex-start' } });
