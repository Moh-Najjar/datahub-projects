import { useRouter } from 'expo-router';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { ListItem } from '@/components/ListItem';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { useMyLeaveRequests } from '@/features/leave/useLeave';
import { useI18n } from '@/i18n/I18nProvider';

const PARAMS = { page: 1, pageSize: 3, sortBy: 'startDate', filters: { status: 'pending' } } as const;

export function PendingRequests() {
  const router = useRouter();
  const { t, pick, format } = useI18n();
  const requests = useMyLeaveRequests(PARAMS);
  return (
    <Section
      title={t.leave.pendingRequests}
      count={requests.data?.total ? format.number(requests.data.total) : undefined}
      action={{ label: t.common.seeAll, onPress: () => router.navigate('/requests') }}>
      <Card list>
        <QueryBoundary query={requests}>
          {({ items }) =>
            items.length === 0 ? (
              <EmptyState icon="requests" message={t.leave.noPending} />
            ) : (
              items.map((request, index) => {
                const start = format.date(request.startDate, { day: 'numeric', month: 'short' });
                const end = format.date(request.endDate, { day: 'numeric', month: 'short' });
                return (
                  <ListItem
                    key={request.id}
                    divider={index > 0}
                    leading={<IconTile icon="leave" color="warning" background="warningSoft" />}
                    title={pick(request.leaveType.name)}
                    subtitle={request.startDate === request.endDate ? start : `${start} – ${end}`}
                    meta={t.leave.days(request.days, format.number(request.days))}
                    trailing={<StatusChip label={t.leave.pending} tone="warning" />}
                    onPress={() => router.push({ pathname: '/leave-request/[id]', params: { id: request.id } })}
                  />
                );
              })
            )
          }
        </QueryBoundary>
      </Card>
    </Section>
  );
}
