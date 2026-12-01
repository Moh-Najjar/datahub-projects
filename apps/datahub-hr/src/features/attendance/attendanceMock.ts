import { evaluateRecord, monthTotals } from '@/features/attendance/rules';
import { isWorkingDay, MY_SHIFT } from '@/features/attendance/shiftMock';
import type { AttendanceHistory, AttendanceRecord, Correction, CorrectionInput, MonthSummary, TodayAttendance } from '@/features/attendance/types';
import { HOLIDAYS } from '@/features/holidays/holidaysMock';
import { isOnApprovedLeave } from '@/features/leave/leaveStore';
import type { MyProfile } from '@/features/profile/types';
import { createMockStore } from '@/services/api/mock/store';
import { ApiError } from '@/services/api/types';
import { addDays, parseLocal, toDate, toDateTime, todayIso } from '@/utils/date';

/*
 * SIMULATED, FICTIONAL attendance. Past days are generated deterministically from the date; TODAY has only what the
 * employee checks in and out (simulated). No punch is real: nothing reads a location, a device or biometrics.
 * The punch rules are the Admin Portal's. The Admin Portal has no self check-in permission and no correction workflow:
 * both are agreed simulations until the backend defines them.
 */

/** Minutes relative to the shift start; one entry is later than the grace period. */
const ARRIVALS = [-8, -3, 2, -5, 6, -1, 4, -6, 19, 0, 3];
/** Days of the month on which the generated history has no punches / no check-out. */
const ABSENT_DAY = 4;
const NO_CHECKOUT_DAY = 8;
/** The current month and the three before it (Admin Portal). */
const WINDOW_MONTHS = 4;

const shiftedTime = (dateTime: string, minutes: number) => toDateTime(parseLocal(dateTime).getTime() + minutes * 60_000);

type Punches = Pick<AttendanceRecord, 'checkIn' | 'checkOut'>;

/** What the employee punched, by employee and date. */
const punches = new Map<string, Punches>();
export const corrections = createMockStore<Correction>([], 'cor');

export function resetAttendanceMock(): void {
  punches.clear();
  corrections.reset();
}

const key = (employeeId: string, date: string) => `${employeeId}|${date}`;

function generatedPunches(date: string, now: number): Punches {
  const day = Number(date.slice(8));
  if (date >= todayIso(now) || day === ABSENT_DAY) return { checkIn: null, checkOut: null };
  return {
    checkIn: shiftedTime(`${date}T${MY_SHIFT.startTime}`, ARRIVALS[day % ARRIVALS.length]!),
    checkOut: day === NO_CHECKOUT_DAY ? null : shiftedTime(`${date}T${MY_SHIFT.endTime}`, day % 7),
  };
}

/** The record of a working day as it stands at `now`. */
export function recordFor(employee: MyProfile, date: string, now: number): AttendanceRecord {
  const scheduledStart = `${date}T${MY_SHIFT.startTime}`;
  const scheduledEnd = `${date}T${MY_SHIFT.endTime}`;
  const onLeave = isOnApprovedLeave(employee.id, date);
  const { checkIn, checkOut } = onLeave
    ? { checkIn: null, checkOut: null }
    : (punches.get(key(employee.id, date)) ?? generatedPunches(date, now));
  const base = { scheduledStart, scheduledEnd, checkIn, checkOut, onLeave, shift: MY_SHIFT };
  return { id: `att-${employee.id}-${date}`, employeeId: employee.id, date, ...base, ...evaluateRecord(base, now) };
}

/** Whether work is already recorded on a day (leave cannot cover it). */
export const hasCheckIn = (employee: MyProfile, date: string, now: number) =>
  hasRecord(employee, date, now) && !!recordFor(employee, date, now).checkIn;

/** First day of the oldest month kept. */
function windowStart(now: number): string {
  const today = new Date(now);
  return toDate(new Date(today.getFullYear(), today.getMonth() - (WINDOW_MONTHS - 1), 1).getTime());
}

const hasRecord = (employee: MyProfile, date: string, now: number) =>
  isWorkingDay(date) && date >= employee.hireDate && date >= windowStart(now) && date <= todayIso(now);

/** A month's records (oldest first), up to today. */
function recordsOfMonth(employee: MyProfile, month: string, now: number): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  for (let date = `${month}-01`; date.startsWith(month); date = addDays(date, 1)) {
    if (hasRecord(employee, date, now)) records.push(recordFor(employee, date, now));
  }
  return records;
}

/** How far ahead the next shift is searched (longer than any seeded leave). */
const NEXT_SHIFT_DAYS = 60;

function nextShiftAfter(employee: MyProfile, today: string): TodayAttendance['nextShift'] {
  for (let offset = 1; offset <= NEXT_SHIFT_DAYS; offset++) {
    const date = addDays(today, offset);
    if (isWorkingDay(date) && !isOnApprovedLeave(employee.id, date)) return { date, shift: MY_SHIFT };
  }
  return null;
}

export function todayAttendance(employee: MyProfile, now: number): TodayAttendance {
  const today = todayIso(now);
  return {
    record: isWorkingDay(today) ? recordFor(employee, today, now) : null,
    holiday: HOLIDAYS.find((h) => h.date === today) ?? null,
    nextShift: nextShiftAfter(employee, today),
  };
}

export function monthSummary(employee: MyProfile, now: number): MonthSummary {
  const month = todayIso(now).slice(0, 7);
  return { month, totals: monthTotals(recordsOfMonth(employee, month, now)) };
}

const invalid = (field: string, reason: string): never => {
  throw new ApiError('VALIDATION', 'Validation failed', { [field]: [reason] });
};

export function history(employee: MyProfile, month: string, now: number): AttendanceHistory {
  const first = windowStart(now).slice(0, 7);
  if (month < first || month > todayIso(now).slice(0, 7)) invalid('month', 'outsideWindow');
  const records = recordsOfMonth(employee, month, now);
  return { month, firstMonth: first, totals: monthTotals(records), records: records.reverse() };
}

export function dayRecord(employee: MyProfile, date: string, now: number): AttendanceRecord {
  if (!hasRecord(employee, date, now)) throw new ApiError('NOT_FOUND', 'No attendance record for that day');
  return recordFor(employee, date, now);
}

/** Punches lie between 4 h before the scheduled start and 12 h after its end, and not in the future. */
function punchProblem(record: Pick<AttendanceRecord, 'scheduledStart' | 'scheduledEnd'>, time: string, now: number): string | null {
  const at = parseLocal(time).getTime();
  if (at > now) return 'futureTime';
  const earliest = parseLocal(record.scheduledStart).getTime() - 4 * 3_600_000;
  const latest = parseLocal(record.scheduledEnd).getTime() + 12 * 3_600_000;
  return at < earliest || at > latest ? 'outsideShift' : null;
}

/** SIMULATED punch of today's shift, at the backend's time. */
export function punch(employee: MyProfile, kind: 'in' | 'out', now: number): AttendanceRecord {
  const today = todayIso(now);
  if (!hasRecord(employee, today, now)) invalid('time', 'noShift');
  const record = recordFor(employee, today, now);
  if (record.onLeave) invalid('time', 'onLeave');
  if (kind === 'in' && record.checkIn) invalid('time', 'alreadyCheckedIn');
  if (kind === 'out' && !record.checkIn) invalid('time', 'notCheckedIn');
  if (kind === 'out' && record.checkOut) invalid('time', 'alreadyCheckedOut');
  const time = toDateTime(now);
  const problem = punchProblem(record, time, now);
  if (problem) invalid('time', problem);
  if (kind === 'out' && time <= record.checkIn!) invalid('time', 'beforeCheckIn');
  punches.set(key(employee.id, today), {
    checkIn: kind === 'in' ? time : record.checkIn,
    checkOut: kind === 'out' ? time : record.checkOut,
  });
  return recordFor(employee, today, now);
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function createCorrection(employee: MyProfile, input: CorrectionInput, now: number): Correction {
  if (!hasRecord(employee, input.date, now)) invalid('date', 'noShift');
  const record = recordFor(employee, input.date, now);
  if (record.onLeave) invalid('date', 'onLeave');

  const errors: Record<string, string[]> = {};
  const proposed: Punches = { checkIn: null, checkOut: null };
  for (const field of ['checkIn', 'checkOut'] as const) {
    const value = input[field].trim();
    if (!value) continue;
    if (!TIME.test(value)) {
      errors[field] = ['invalidTime'];
      continue;
    }
    proposed[field] = `${input.date}T${value}`;
    const problem = punchProblem(record, proposed[field], now);
    if (problem) errors[field] = [problem];
  }
  if (!errors.checkIn && !errors.checkOut) {
    const checkIn = proposed.checkIn ?? record.checkIn;
    const checkOut = proposed.checkOut ?? record.checkOut;
    if (!proposed.checkIn && !proposed.checkOut) errors.checkIn = ['required'];
    else if ((proposed.checkIn ?? record.checkIn) === record.checkIn && (proposed.checkOut ?? record.checkOut) === record.checkOut) {
      errors.checkIn = ['noChange'];
    } else if (checkOut && !checkIn) errors.checkIn = ['required'];
    else if (checkOut && checkIn && checkOut <= checkIn) errors.checkOut = ['beforeCheckIn'];
  }
  const reason = input.reason.trim();
  if (!reason) errors.reason = ['required'];
  else if (reason.length > 500) errors.reason = ['tooLong'];
  if (corrections.all().some((c) => c.employeeId === employee.id && c.date === input.date && c.status === 'pending')) {
    errors.date = ['duplicateRequest'];
  }
  if (Object.keys(errors).length) throw new ApiError('VALIDATION', 'Validation failed', errors);

  return corrections.create({
    employeeId: employee.id,
    date: input.date,
    ...proposed,
    reason,
    status: 'pending',
    submittedAt: new Date(now).toISOString(),
  });
}

export function cancelCorrection(employee: MyProfile, id: string): Correction {
  // Someone else's request does not exist for this caller.
  if (corrections.get(id).employeeId !== employee.id) throw new ApiError('NOT_FOUND', 'Unknown request');
  return corrections.transition(id, (c) => c.status === 'pending', { status: 'cancelled' });
}
