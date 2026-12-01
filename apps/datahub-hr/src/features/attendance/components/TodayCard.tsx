import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Icon, type IconName } from '@/components/Icon';
import { QueryBoundary } from '@/components/QueryBoundary';
import { StatusChip } from '@/components/StatusChip';
import { Card } from '@/components/Card';
import { ATTENDANCE_TONE } from '@/features/attendance/status';
import type { AttendanceRecord, TodayAttendance } from '@/features/attendance/types';
import { useMyTodayAttendance } from '@/features/attendance/useAttendance';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme/tokens';

function Punch({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.punch}>
      <Icon name={icon} size={20} color="onPrimaryMuted" />
      <AppText variant="heading" color="onPrimary">
        {value}
      </AppText>
      <AppText variant="caption" color="onPrimaryMuted">
        {label}
      </AppText>
    </View>
  );
}

function RecordCard({ record, holiday }: { record: AttendanceRecord; holiday: TodayAttendance['holiday'] }) {
  const { t, pick, format } = useI18n();
  const { shift, checkIn, checkOut, workedMinutes, lateMinutes, status } = record;
  const none = t.attendance.notRecorded;
  return (
    <View style={styles.hero}>
      <View style={styles.top}>
        <View style={styles.heading}>
          <AppText variant="caption" color="onPrimaryMuted">
            {t.attendance.today} · {format.date(record.date, { weekday: 'long', day: 'numeric', month: 'long' })}
          </AppText>
          <AppText variant="heading" color="onPrimary">
            {pick(shift.name)}
          </AppText>
          <AppText variant="footnote" color="onPrimaryMuted">
            {format.time(record.scheduledStart)} – {format.time(record.scheduledEnd)}
          </AppText>
        </View>
        <StatusChip label={t.attendance.status[status]} tone={ATTENDANCE_TONE[status]} />
      </View>
      {holiday ? (
        <AppText variant="footnote" color="onPrimary" style={styles.holiday}>
          {t.attendance.holidayToday(pick(holiday.name))}
        </AppText>
      ) : null}
      <View style={styles.punches}>
        <Punch icon="checkIn" label={t.attendance.checkIn} value={checkIn ? format.time(checkIn) : none} />
        <Punch icon="checkOut" label={t.attendance.checkOut} value={checkOut ? format.time(checkOut) : none} />
        {lateMinutes > 0 && workedMinutes === null ? (
          <Punch icon="attendance" label={t.attendance.late} value={format.duration(lateMinutes)} />
        ) : (
          <Punch icon="attendance" label={t.attendance.worked} value={workedMinutes === null ? none : format.duration(workedMinutes)} />
        )}
      </View>
    </View>
  );
}

function DayOffCard({ holiday, nextShift }: Pick<TodayAttendance, 'holiday' | 'nextShift'>) {
  const { t, pick, format } = useI18n();
  return (
    <Card style={styles.dayOff}>
      <AppText variant="heading">{t.attendance.noShift}</AppText>
      <AppText variant="footnote" color="textSecondary">
        {holiday ? t.attendance.holidayToday(pick(holiday.name)) : t.attendance.noShiftHint}
      </AppText>
      {nextShift ? (
        <View style={styles.next}>
          <AppText variant="caption" color="textMuted">
            {t.attendance.nextShift}
          </AppText>
          <AppText variant="label">{format.date(nextShift.date, { weekday: 'long', day: 'numeric', month: 'long' })}</AppText>
          <AppText variant="footnote" color="textSecondary">
            {pick(nextShift.shift.name)} · {format.time(`${nextShift.date}T${nextShift.shift.startTime}`)} –{' '}
            {format.time(`${nextShift.date}T${nextShift.shift.endTime}`)}
          </AppText>
        </View>
      ) : null}
    </Card>
  );
}

/** Today's shift and punches. */
export function TodayCard() {
  const today = useMyTodayAttendance();
  return (
    <QueryBoundary query={today} loadingLines={4}>
      {({ record, holiday, nextShift }) =>
        record ? <RecordCard record={record} holiday={holiday} /> : <DayOffCard holiday={holiday} nextShift={nextShift} />
      }
    </QueryBoundary>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.primaryDark, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  heading: { flex: 1, gap: 2 },
  holiday: { padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.onPrimarySoft },
  dayOff: { gap: spacing.xxs },
  next: { marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  punches: { flexDirection: 'row', gap: spacing.xs },
  punch: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.sm, borderRadius: radius.md, backgroundColor: colors.onPrimarySoft },
});
