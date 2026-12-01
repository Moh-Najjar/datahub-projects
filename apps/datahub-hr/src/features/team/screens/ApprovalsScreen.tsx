import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Card } from '@/components/Card';
import { ChoiceChips } from '@/components/ChoiceChips';
import { ListItem } from '@/components/ListItem';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { LEAVE_TONE } from '@/features/leave/status';
import type { ApprovalView } from '@/features/team/types';
import { useApprovals } from '@/features/team/useTeam';
import { useRefresh } from '@/hooks/useRefresh';
import { useI18n } from '@/i18n/I18nProvider';

export function ApprovalsScreen() {
  const router = useRouter();
  const { t, pick, format } = useI18n();
  const [view, setView] = useState<ApprovalView>('pending');
  // Waiting requests: soonest first. History: latest first.
  const approvals = useApprovals(view, {
    page: 1,
    pageSize: 50,
    sortBy: 'startDate',
    sortDirection: view === 'pending' ? 'asc' : 'desc',
  });
  const refresh = useRefresh();
  const day = (date: string) => format.date(date, { day: 'numeric', month: 'short' });
  return (
    <Screen detail title={t.team.approvals} refresh={refresh}>
      <ChoiceChips
        label={t.team.approvals}
        value={view}
        onChange={setView}
        choices={[
          { value: 'pending', label: t.team.waiting },
          { value: 'history', label: t.team.history },
        ]}
      />
      <Card list>
        <QueryBoundary query={approvals} loadingLines={5}>
          {({ items }) =>
            items.length === 0 ? (
              <EmptyState icon="approvals" message={view === 'pending' ? t.team.nothingWaiting : t.team.noHistory} />
            ) : (
              items.map((r, index) => (
                <ListItem
                  key={r.id}
                  divider={index > 0}
                  title={pick(r.employeeName)}
                  subtitle={`${pick(r.leaveType.name)} · ${t.leave.days(r.days, format.number(r.days))}`}
                  meta={r.startDate === r.endDate ? day(r.startDate) : `${day(r.startDate)} – ${day(r.endDate)}`}
                  trailing={<StatusChip label={t.leaveForm.status[r.status]} tone={LEAVE_TONE[r.status]} />}
                  onPress={() => router.push({ pathname: '/approvals/[id]', params: { id: r.id } })}
                />
              ))
            )
          }
        </QueryBoundary>
      </Card>
    </Screen>
  );
}
