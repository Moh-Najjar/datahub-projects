import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/states';
import { useAccess } from '@/features/auth/access';
import { DemoNotice } from '@/features/home/components/DemoNotice';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { LeaveBalances } from '@/features/leave/components/LeaveBalances';
import { MonthCard } from '@/features/attendance/components/MonthCard';
import { PendingRequests } from '@/features/home/components/PendingRequests';
import { QuickActions } from '@/features/home/components/QuickActions';
import { RecentNotifications } from '@/features/home/components/RecentNotifications';
import { TeamSummary } from '@/features/home/components/TeamSummary';
import { TodayCard } from '@/features/attendance/components/TodayCard';
import { UpcomingHolidays } from '@/features/home/components/UpcomingHolidays';
import { useMyProfile } from '@/features/profile/useMyProfile';
import { useRefresh } from '@/hooks/useRefresh';
import { useI18n } from '@/i18n/I18nProvider';
import { isApiError } from '@/services/api/types';

/** The employee's home. Every section loads, fails and retries on its own. */
export function HomeScreen() {
  const refresh = useRefresh();
  const { canUse } = useAccess();
  const { t } = useI18n();
  const { error } = useMyProfile();
  // A signed-in account that is not linked to an employee has no personal HR data to show.
  const noRecord = isApiError(error) && error.code === 'NOT_FOUND';
  // Sections the user may not see are not rendered, so nothing is fetched for them.
  const attendance = !noRecord && canUse('attendance');
  const leave = !noRecord && canUse('leave');

  return (
    <Screen refresh={refresh}>
      {noRecord ? (
        <Card>
          <EmptyState icon="profile" title={t.home.noRecordTitle} message={t.home.noRecordMessage} />
        </Card>
      ) : (
        <HomeHeader />
      )}
      {attendance ? <TodayCard /> : null}
      <QuickActions />
      <TeamSummary />
      {attendance ? <MonthCard /> : null}
      {leave ? <LeaveBalances /> : null}
      {leave ? <PendingRequests /> : null}
      <UpcomingHolidays />
      <RecentNotifications />
      <DemoNotice />
    </Screen>
  );
}
