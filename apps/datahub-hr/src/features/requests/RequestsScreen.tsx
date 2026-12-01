import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChoiceChips } from '@/components/ChoiceChips';
import { IconTile } from '@/components/IconTile';
import { ListItem } from '@/components/ListItem';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState, LoadingState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { useAccess } from '@/features/auth/access';
import { LeaveBalances } from '@/features/leave/components/LeaveBalances';
import { LEAVE_TONE } from '@/features/leave/status';
import type { LeaveStatus } from '@/features/leave/types';
import { useMyRequestItems, type RequestKind } from '@/features/requests/useMyRequestItems';
import { useRefresh } from '@/hooks/useRefresh';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing } from '@/theme/tokens';

type KindFilter = RequestKind | 'all';
type StatusFilter = LeaveStatus | 'all';
const STATUSES: readonly StatusFilter[] = ['all', 'pending', 'approved', 'rejected', 'cancelled'];

/** One list of everything the employee has asked for, newest first, with filters. */
export function RequestsScreen() {
  const router = useRouter();
  const { t, pick, format } = useI18n();
  const { canUse } = useAccess();
  const refresh = useRefresh();
  const [kind, setKind] = useState<KindFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const { items, isPending, error, retry } = useMyRequestItems();
  const shown = items.filter((i) => (kind === 'all' || i.kind === kind) && (status === 'all' || i.status === status));

  return (
    <Screen title={t.tabs.requests} refresh={refresh}>
      {canUse('requestLeave') ? <Button label={t.leaveForm.requestLeave} onPress={() => router.push('/leave-new')} /> : null}
      <LeaveBalances />
      <View style={styles.filters}>
        <ChoiceChips
          label={t.requestList.kind}
          value={kind}
          onChange={setKind}
          choices={[
            { value: 'all', label: t.requestList.all },
            { value: 'leave', label: t.requestList.leave },
            { value: 'attendance', label: t.requestList.attendance },
          ]}
        />
        <ChoiceChips
          label={t.requestList.status}
          value={status}
          onChange={setStatus}
          choices={STATUSES.map((value) => ({ value, label: value === 'all' ? t.requestList.all : t.leaveForm.status[value] }))}
        />
      </View>
      <Card list>
        {error ? (
          <ErrorState error={error} onRetry={retry} />
        ) : isPending ? (
          <LoadingState lines={5} />
        ) : shown.length === 0 ? (
          <EmptyState icon="requests" message={t.requestList.empty} />
        ) : (
          shown.map((item, index) => {
            const start = format.date(item.startDate, { day: 'numeric', month: 'short' });
            const end = format.date(item.endDate, { day: 'numeric', month: 'short', year: 'numeric' });
            return (
              <ListItem
                key={item.id}
                divider={index > 0}
                leading={<IconTile icon={item.kind === 'leave' ? 'leave' : 'attendance'} />}
                title={item.leaveType ? pick(item.leaveType) : t.requestList.correction}
                subtitle={item.startDate === item.endDate ? end : `${start} – ${end}`}
                meta={item.days === null ? undefined : t.leave.days(item.days, format.number(item.days))}
                trailing={<StatusChip label={t.leaveForm.status[item.status]} tone={LEAVE_TONE[item.status]} />}
                onPress={() =>
                  router.push(
                    item.kind === 'leave'
                      ? { pathname: '/leave-request/[id]', params: { id: item.id } }
                      : { pathname: '/attendance-day/[date]', params: { date: item.startDate } },
                  )
                }
              />
            );
          })
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ filters: { gap: spacing.xs } });
