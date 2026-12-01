import type { AttendanceRecord, AttendanceStatus, MonthTotals } from '@/features/attendance/types';
import { parseLocal } from '@/utils/date';

/*
 * Attendance rules, the same as the Admin Portal's (`modules/attendance/utils/time.ts` and its month totals). Used by
 * the simulated backend; the real backend computes them and the app only displays the result.
 */

/** How long after the scheduled end a missing check-out turns a record "incomplete". */
const CHECKOUT_ALLOWANCE_MINUTES = 4 * 60;

type Evaluable = Pick<AttendanceRecord, 'scheduledStart' | 'scheduledEnd' | 'checkIn' | 'checkOut' | 'onLeave'> & {
  shift: Pick<AttendanceRecord['shift'], 'breakMinutes' | 'graceMinutes'>;
};

export type Evaluation = Pick<AttendanceRecord, 'status' | 'workedMinutes' | 'lateMinutes'>;

const ms = (dateTime: string) => parseLocal(dateTime).getTime();

/** A missing check-in is NOT automatically "absent": until the shift has ended the record is "scheduled". */
export function evaluateRecord(r: Evaluable, now: number): Evaluation {
  if (r.onLeave) return { status: 'on-leave', workedMinutes: null, lateMinutes: 0 };
  const start = ms(r.scheduledStart);
  const end = ms(r.scheduledEnd);
  if (!r.checkIn) return { status: now >= end ? 'absent' : 'scheduled', workedMinutes: null, lateMinutes: 0 };

  const checkIn = ms(r.checkIn);
  const lateMinutes = checkIn > start + r.shift.graceMinutes * 60_000 ? Math.round((checkIn - start) / 60_000) : 0;
  if (!r.checkOut) {
    const overdue = now >= end + CHECKOUT_ALLOWANCE_MINUTES * 60_000;
    return { status: overdue ? 'incomplete' : lateMinutes > 0 ? 'late' : 'present', workedMinutes: null, lateMinutes };
  }

  const span = Math.round((ms(r.checkOut) - checkIn) / 60_000);
  // The break is deducted only from a span long enough to contain it.
  const workedMinutes = Math.max(0, span > r.shift.breakMinutes * 2 ? span - r.shift.breakMinutes : span);
  const scheduledMinutes = Math.round((end - start) / 60_000) - r.shift.breakMinutes;
  if (workedMinutes < scheduledMinutes / 2) return { status: 'half-day', workedMinutes, lateMinutes };
  return { status: lateMinutes > 0 ? 'late' : 'present', workedMinutes, lateMinutes };
}

/** "Not started" days are not yet working days; "attended" includes late, half-day and incomplete ones. */
export function monthTotals(records: readonly Pick<AttendanceRecord, 'status' | 'workedMinutes'>[]): MonthTotals {
  const count = (...statuses: AttendanceStatus[]) => records.filter((r) => statuses.includes(r.status)).length;
  const worked = records.flatMap((r) => (r.workedMinutes === null ? [] : [r.workedMinutes]));
  const totalMinutes = worked.reduce((sum, m) => sum + m, 0);
  return {
    workingDays: records.length - count('scheduled'),
    present: count('present', 'late', 'half-day', 'incomplete'),
    late: count('late'),
    absent: count('absent'),
    onLeave: count('on-leave'),
    halfDay: count('half-day'),
    incomplete: count('incomplete'),
    totalMinutes,
    averageMinutes: worked.length ? Math.round(totalMinutes / worked.length) : null,
  };
}
