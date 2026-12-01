import type { Localized } from '@datahub/shared-types';
import type { PublicHoliday } from '@/features/holidays/types';

/* The employee's view of the Admin Portal's attendance contracts (drafts of the future HR backend). */

export const ATTENDANCE_STATUSES = ['present', 'late', 'absent', 'on-leave', 'half-day', 'incomplete', 'scheduled'] as const;
/** Computed by the backend from the shift, the date and the punches; see `rules.ts`. */
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export interface Shift {
  id: string;
  code: string;
  name: Localized<string>;
  /** `HH:mm`. */
  startTime: string;
  endTime: string;
  breakMinutes: number;
  /** Check-ins up to this many minutes after the start are not late. */
  graceMinutes: number;
  /** 0 = Sunday … 6 = Saturday. */
  workDays: readonly number[];
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  shift: Shift;
  scheduledStart: string;
  scheduledEnd: string;
  checkIn: string | null;
  checkOut: string | null;
  onLeave: boolean;
  status: AttendanceStatus;
  /** Worked time minus the break; `null` until checked out. */
  workedMinutes: number | null;
  lateMinutes: number;
}

export interface TodayAttendance {
  /** `null` when today is not one of the employee's working days. */
  record: AttendanceRecord | null;
  /** Today's public holiday, if any. Information only: the shift schedule decides who works (Admin Portal rule). */
  holiday: PublicHoliday | null;
  /** The next scheduled working day after today that approved leave does not cover. */
  nextShift: { date: string; shift: Shift } | null;
}

export interface MonthTotals {
  workingDays: number;
  present: number;
  late: number;
  absent: number;
  onLeave: number;
  halfDay: number;
  incomplete: number;
  totalMinutes: number;
  averageMinutes: number | null;
}

export interface MonthSummary {
  /** `YYYY-MM`. */
  month: string;
  totals: MonthTotals;
}

export interface AttendanceHistory {
  /** `YYYY-MM`. */
  month: string;
  /** The oldest month the backend keeps. */
  firstMonth: string;
  totals: MonthTotals;
  /** Newest first. */
  records: AttendanceRecord[];
}

/* Correction requests (no Admin Portal counterpart yet: they stay pending until the employee cancels them). */

export type CorrectionStatus = 'pending' | 'cancelled';

export interface Correction {
  id: string;
  employeeId: string;
  /** The attendance day being corrected. */
  date: string;
  /** Proposed date-times; `null` = keep the recorded one. */
  checkIn: string | null;
  checkOut: string | null;
  reason: string;
  status: CorrectionStatus;
  submittedAt: string;
}

export interface CorrectionInput {
  date: string;
  /** `HH:mm`, or empty to keep the recorded time. */
  checkIn: string;
  checkOut: string;
  reason: string;
}
