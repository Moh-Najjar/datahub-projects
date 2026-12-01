import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { useMyTodayAttendance, usePunch } from '@/features/attendance/useAttendance';
import { errorText } from '@/i18n/errorText';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing } from '@/theme/tokens';
import { confirmAction } from '@/utils/confirm';

/** The SIMULATED check-in / check-out for today's shift, confirmed first. */
export function PunchPanel() {
  const { t } = useI18n();
  const record = useMyTodayAttendance().data?.record;
  const punch = usePunch();
  const next = !record || record.onLeave || record.checkOut ? null : record.checkIn ? 'out' : 'in';

  const ask = (kind: 'in' | 'out') =>
    confirmAction(
      {
        title: kind === 'in' ? t.punch.checkInTitle : t.punch.checkOutTitle,
        message: t.punch.confirmMessage,
        confirm: kind === 'in' ? t.punch.checkIn : t.punch.checkOut,
        cancel: t.auth.cancel,
      },
      () => punch.mutate(kind),
    );

  return (
    <View style={styles.panel}>
      {next ? (
        <Button label={next === 'in' ? t.punch.checkIn : t.punch.checkOut} disabled={punch.isPending} onPress={() => ask(next)} />
      ) : null}
      {punch.isError ? <Notice tone="error" message={errorText(punch.error, t)} /> : null}
      {punch.isSuccess ? (
        <Notice tone="success" message={punch.variables === 'in' ? t.punch.checkedIn : t.punch.checkedOut} />
      ) : record?.checkOut ? (
        <Notice message={t.punch.done} />
      ) : null}
      <Notice message={t.punch.simulated} />
    </View>
  );
}

const styles = StyleSheet.create({ panel: { gap: spacing.xs } });
