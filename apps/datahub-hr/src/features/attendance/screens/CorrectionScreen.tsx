import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { useCreateCorrection } from '@/features/attendance/useAttendance';
import { errorText, fieldError } from '@/i18n/errorText';
import { useI18n } from '@/i18n/I18nProvider';

/** Digits typed on a number pad become `HH:mm`. */
const asTime = (text: string) => {
  const digits = text.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, -2).padStart(2, '0')}:${digits.slice(-2)}` : digits;
};

export function CorrectionScreen() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date: string }>();
  const { t, format } = useI18n();
  const create = useCreateCorrection();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [reason, setReason] = useState('');
  const problem = (field: string) => fieldError(create.error, field, t);
  const shownOnField = ['checkIn', 'checkOut', 'reason'].some(problem);

  return (
    <Screen detail title={t.punch.correctionTitle}>
      <Notice message={`${format.date(date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${t.punch.correctionHint}`} />
      {create.isSuccess ? (
        <>
          <Notice tone="success" message={t.punch.submitted} />
          <Button label={t.common.back} onPress={() => router.back()} />
        </>
      ) : (
        <>
          <TextField
            label={t.punch.newCheckIn}
            value={checkIn}
            onChangeText={(text) => setCheckIn(asTime(text))}
            keyboardType="number-pad"
            placeholder="08:00"
            hint={t.punch.timeHint}
            error={problem('checkIn')}
          />
          <TextField
            label={t.punch.newCheckOut}
            value={checkOut}
            onChangeText={(text) => setCheckOut(asTime(text))}
            keyboardType="number-pad"
            placeholder="16:00"
            error={problem('checkOut')}
          />
          <TextField label={t.punch.reason} value={reason} onChangeText={setReason} multiline maxLength={500} error={problem('reason')} />
          {create.isError && !shownOnField ? <Notice tone="error" message={errorText(create.error, t)} /> : null}
          <Button label={t.punch.submit} disabled={create.isPending} onPress={() => create.mutate({ date, checkIn, checkOut, reason })} />
        </>
      )}
    </Screen>
  );
}
