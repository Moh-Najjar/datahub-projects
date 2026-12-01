import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ListItem } from '@/components/ListItem';
import { Notice } from '@/components/Notice';
import { StatusChip } from '@/components/StatusChip';
import { CORRECTION_TONE } from '@/features/attendance/status';
import type { Correction } from '@/features/attendance/types';
import { useCancelCorrection } from '@/features/attendance/useAttendance';
import { errorText } from '@/i18n/errorText';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing } from '@/theme/tokens';
import { confirmAction } from '@/utils/confirm';

/** One correction request with its proposed times; pending ones can be cancelled. */
export function CorrectionCard({ correction }: { correction: Correction }) {
  const { t, format } = useI18n();
  const cancel = useCancelCorrection();
  const times = [
    correction.checkIn ? `${t.attendance.checkIn}: ${format.time(correction.checkIn)}` : null,
    correction.checkOut ? `${t.attendance.checkOut}: ${format.time(correction.checkOut)}` : null,
  ].filter(Boolean);
  const ask = () =>
    confirmAction(
      { title: t.punch.cancelTitle, message: t.punch.cancelMessage, confirm: t.punch.cancelRequest, cancel: t.punch.keep, destructive: true },
      () => cancel.mutate(correction.id),
    );
  return (
    <Card list>
      <ListItem
        title={format.date(correction.date, { weekday: 'long', day: 'numeric', month: 'long' })}
        subtitle={times.join(' · ')}
        meta={correction.reason}
        trailing={<StatusChip label={t.punch.correctionStatus[correction.status]} tone={CORRECTION_TONE[correction.status]} />}
      />
      {correction.status === 'pending' ? (
        <View style={styles.actions}>
          <Button variant="danger" label={t.punch.cancelRequest} disabled={cancel.isPending} onPress={ask} />
          {cancel.isError ? <Notice tone="error" message={errorText(cancel.error, t)} /> : null}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({ actions: { gap: spacing.xs, paddingBottom: spacing.sm } });
