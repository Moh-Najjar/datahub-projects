import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { ListItem } from '@/components/ListItem';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { CorrectionCard } from '@/features/attendance/components/CorrectionCard';
import { MonthTotalsView } from '@/features/attendance/components/MonthCard';
import { PunchPanel } from '@/features/attendance/components/PunchPanel';
import { TodayCard } from '@/features/attendance/components/TodayCard';
import { ATTENDANCE_TONE } from '@/features/attendance/status';
import type { AttendanceRecord, Shift } from '@/features/attendance/types';
import { useMyAttendanceHistory, useMyCorrections, useMyTodayAttendance } from '@/features/attendance/useAttendance';
import { useRefresh } from '@/hooks/useRefresh';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing } from '@/theme/tokens';
import { addDays, addMonths, todayIso } from '@/utils/date';

function ShiftSection({ shift }: { shift: Shift }) {
  const { t, pick, format } = useI18n();
  const day = todayIso();
  return (
    <Section title={t.punch.shiftTitle}>
      <Card list>
        <ListItem title={pick(shift.name)} subtitle={`${format.time(`${day}T${shift.startTime}`)} – ${format.time(`${day}T${shift.endTime}`)}`} />
        <ListItem divider title={t.punch.breakTime} subtitle={t.punch.minutes(format.number(shift.breakMinutes))} />
        <ListItem divider title={t.punch.grace} subtitle={t.punch.minutes(format.number(shift.graceMinutes))} />
        <ListItem
          divider
          title={t.punch.workDays}
          // 4 January 2026 is a Sunday.
          subtitle={shift.workDays.map((d) => format.date(addDays('2026-01-04', d), { weekday: 'short' })).join(' · ')}
        />
      </Card>
    </Section>
  );
}

function RecordRow({ record, divider }: { record: AttendanceRecord; divider: boolean }) {
  const router = useRouter();
  const { t, format } = useI18n();
  const { checkIn, checkOut, lateMinutes, status, workedMinutes } = record;
  const time = (value: string | null) => (value ? format.time(value) : t.attendance.notRecorded);
  const note =
    // A missing punch matters more than lateness.
    status === 'incomplete' ? t.punch.missingCheckOut
    : status === 'absent' ? t.punch.missingCheckIn
    : lateMinutes > 0 ? t.punch.lateBy(format.duration(lateMinutes))
    : workedMinutes !== null ? `${t.attendance.worked}: ${format.duration(workedMinutes)}`
    : undefined;
  return (
    <ListItem
      divider={divider}
      title={format.date(record.date, { weekday: 'short', day: 'numeric', month: 'short' })}
      subtitle={`${time(checkIn)} – ${time(checkOut)}`}
      meta={note}
      trailing={<StatusChip label={t.attendance.status[status]} tone={ATTENDANCE_TONE[status]} />}
      onPress={() => router.push({ pathname: '/attendance-day/[date]', params: { date: record.date } })}
    />
  );
}

function History() {
  const { t, format } = useI18n();
  const current = todayIso().slice(0, 7);
  const [month, setMonth] = useState(current);
  const history = useMyAttendanceHistory(month);
  return (
    <Section title={t.punch.history}>
      <View style={styles.months}>
        <IconButton
          label={t.punch.previousMonth}
          icon="back"
          disabled={!history.data || month <= history.data.firstMonth}
          onPress={() => setMonth(addMonths(month, -1))}
        />
        <AppText variant="label" style={styles.month}>
          {format.date(`${month}-01`, { month: 'long', year: 'numeric' })}
        </AppText>
        <IconButton label={t.punch.nextMonth} icon="forward" disabled={month >= current} onPress={() => setMonth(addMonths(month, 1))} />
      </View>
      <QueryBoundary query={history} loadingLines={6}>
        {({ records, totals }) =>
          records.length === 0 ? (
            <Card>
              <EmptyState icon="attendance" message={t.punch.noRecords} />
            </Card>
          ) : (
            <View style={styles.list}>
              <Card style={styles.totals}>
                <MonthTotalsView month={month} totals={totals} />
              </Card>
              <Card list>
                {records.map((record, index) => (
                  <RecordRow key={record.id} record={record} divider={index > 0} />
                ))}
              </Card>
            </View>
          )
        }
      </QueryBoundary>
    </Section>
  );
}

const CORRECTIONS = { page: 1, pageSize: 20, sortBy: 'submittedAt', sortDirection: 'desc' } as const;

function Corrections() {
  const { t } = useI18n();
  const corrections = useMyCorrections(CORRECTIONS);
  return (
    <Section title={t.punch.corrections}>
      <QueryBoundary query={corrections}>
        {({ items }) =>
          items.length === 0 ? (
            <Card>
              <EmptyState icon="calendarAdd" message={t.punch.noCorrections} />
            </Card>
          ) : (
            <View style={styles.list}>
              {items.map((correction) => (
                <CorrectionCard key={correction.id} correction={correction} />
              ))}
            </View>
          )
        }
      </QueryBoundary>
    </Section>
  );
}

export function AttendanceScreen() {
  const { t } = useI18n();
  const refresh = useRefresh();
  const today = useMyTodayAttendance().data;
  const shift = today?.record?.shift ?? today?.nextShift?.shift;
  return (
    <Screen title={t.tabs.attendance} refresh={refresh}>
      <TodayCard />
      <PunchPanel />
      <History />
      {shift ? <ShiftSection shift={shift} /> : null}
      <Corrections />
    </Screen>
  );
}

const styles = StyleSheet.create({
  months: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  month: { flex: 1, textAlign: 'center' },
  totals: { gap: spacing.sm },
  list: { gap: spacing.xs },
});
