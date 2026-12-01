import { useRouter } from 'expo-router';
import { Card } from '@/components/Card';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/states';
import { NotificationRow } from '@/features/notifications/NotificationRow';
import { useNotifications } from '@/features/notifications/useNotifications';
import { useI18n } from '@/i18n/I18nProvider';

const PARAMS = { page: 1, pageSize: 3, sortBy: 'createdAt', sortDirection: 'desc' } as const;

export function RecentNotifications() {
  const router = useRouter();
  const { t } = useI18n();
  const notifications = useNotifications(PARAMS);
  return (
    <Section title={t.notifications.title} action={{ label: t.common.seeAll, onPress: () => router.navigate('/notifications') }}>
      <Card list>
        <QueryBoundary query={notifications}>
          {({ items }) =>
            items.length === 0 ? (
              <EmptyState icon="notifications" message={t.notifications.empty} />
            ) : (
              items.map((item, index) => <NotificationRow key={item.id} item={item} divider={index > 0} />)
            )
          }
        </QueryBoundary>
      </Card>
    </Section>
  );
}
