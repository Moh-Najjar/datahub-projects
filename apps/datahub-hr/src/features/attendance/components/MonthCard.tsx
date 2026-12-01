import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/states';
import type { MonthSummary } from '@/features/attendance/types';
import { useMyMonthSummary } from '@/features/attendance/useAttendance';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, spacing, type ColorName } from '@/theme/tokens';

function Figure({ label, value, color }: { label: string; value: string; color: ColorName }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.figure}>
      <AppText variant="title" color={color}>
        {value}
      </AppText>
      <AppText variant="caption" color="textSecondary" style={styles.center}>
        {label}
      </AppText>
    </View>
  );
}

/** The figures of one month. */
export function MonthTotalsView({ month, totals }: MonthSummary) {
  const { t, format } = useI18n();
  if (totals.workingDays === 0) return <EmptyState icon="attendance" message={t.attendance.noDays} />;
  return (
    <>
      <AppText variant="label">{format.date(`${month}-01`, { month: 'long', year: 'numeric' })}</AppText>
      <View style={styles.row}>
        <Figure label={t.attendance.present} value={format.number(totals.present)} color="success" />
        <Figure label={t.attendance.lateDays} value={format.number(totals.late)} color="warning" />
        <Figure label={t.attendance.absent} value={format.number(totals.absent)} color="error" />
        <Figure label={t.attendance.onLeave} value={format.number(totals.onLeave)} color="info" />
      </View>
      <ProgressBar value={totals.present / totals.workingDays} color="success" />
      <AppText variant="footnote" color="textSecondary">
        {t.attendance.attendedOf(format.number(totals.present), format.number(totals.workingDays))}
      </AppText>
      <View style={[styles.row, styles.hours]}>
        <Figure label={t.attendance.totalWorked} value={format.duration(totals.totalMinutes)} color="text" />
        <Figure
          label={t.attendance.dailyAverage}
          value={totals.averageMinutes === null ? t.attendance.notRecorded : format.duration(totals.averageMinutes)}
          color="text"
        />
      </View>
    </>
  );
}

/** This month at a glance (Home). */
export function MonthCard() {
  const { t } = useI18n();
  const summary = useMyMonthSummary();
  return (
    <Section title={t.attendance.thisMonth}>
      <Card style={styles.card}>
        <QueryBoundary query={summary}>{(data) => <MonthTotalsView {...data} />}</QueryBoundary>
      </Card>
    </Section>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  row: { flexDirection: 'row' },
  hours: { paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  figure: { flex: 1, alignItems: 'center' },
  center: { textAlign: 'center' },
});
