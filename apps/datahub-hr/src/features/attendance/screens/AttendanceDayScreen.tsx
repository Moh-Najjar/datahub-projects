import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { InfoSection } from '@/components/InfoSection';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { StatusChip } from '@/components/StatusChip';
import { ATTENDANCE_TONE } from '@/features/attendance/status';
import { useMyAttendanceRecord } from '@/features/attendance/useAttendance';
import { useI18n } from '@/i18n/I18nProvider';

export function AttendanceDayScreen() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date: string }>();
  const { t, pick, format } = useI18n();
  const record = useMyAttendanceRecord(date);
  return (
    <Screen detail title={t.punch.dayTitle}>
      <QueryBoundary query={record}>
        {(r) => (
          <>
            <StatusChip label={t.attendance.status[r.status]} tone={ATTENDANCE_TONE[r.status]} />
            <InfoSection
              title={format.date(r.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              rows={[
                { label: t.punch.shiftTitle, value: pick(r.shift.name) },
                { label: t.punch.hours, value: `${format.time(r.scheduledStart)} – ${format.time(r.scheduledEnd)}` },
                { label: t.attendance.checkIn, value: r.checkIn ? format.time(r.checkIn) : null },
                { label: t.attendance.checkOut, value: r.checkOut ? format.time(r.checkOut) : null },
                { label: t.attendance.worked, value: r.workedMinutes === null ? null : format.duration(r.workedMinutes) },
                { label: t.attendance.late, value: r.lateMinutes ? format.duration(r.lateMinutes) : null },
              ]}
            />
            {r.onLeave ? null : (
              <Button
                label={t.punch.requestCorrection}
                onPress={() => router.push({ pathname: '/attendance-correction', params: { date: r.date } })}
              />
            )}
          </>
        )}
      </QueryBoundary>
    </Screen>
  );
}
