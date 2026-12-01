import { isWorkingDay } from '@/features/attendance/shiftMock';
import { HOLIDAYS } from '@/features/holidays/holidaysMock';
import { leaveType } from '@/features/leave/leaveTypesMock';
import type { LeaveRequest, LeaveStatus, LeaveTypeRef } from '@/features/leave/types';
import { allEmployees } from '@/features/profile/profileMock';
import { createMockStore, type MockStore } from '@/services/api/mock/store';
import { addDays, todayIso } from '@/utils/date';

/*
 * The leave DATA of the simulated backend (lowest layer, as in the Admin Portal): requests and "approved leave on a
 * date". Attendance reads it, so this file must never import the attendance mock (only its pure shift rule).
 * FICTIONAL requests, placed relative to today.
 */

/** Stored rows; `can` depends on who asks and is added by `leaveMock`. */
export type LeaveRow = Omit<LeaveRequest, 'can'>;

export const typeRef = (id: string): LeaveTypeRef => {
  const { code, name, paid } = leaveType(id)!;
  return { id, code, name, paid };
};

const counts = (date: string) => isWorkingDay(date) && !HOLIDAYS.some((h) => h.date === date);

/** The first `days` countable dates from `from`. */
function countableDates(from: string, days: number): string[] {
  const dates: string[] = [];
  for (let date = from; dates.length < days; date = addDays(date, 1)) {
    if (counts(date)) dates.push(date);
  }
  return dates;
}

type Seed = [typeId: string, offset: number, days: number, status: LeaveStatus];

/** The demo employees' history. */
const OWN: Seed[] = [
  ['lt-01', -120, 4, 'approved'],
  ['lt-02', -60, 2, 'approved'],
  ['lt-01', -9, 1, 'approved'],
  ['lt-07', 5, 1, 'pending'],
  ['lt-01', 14, 3, 'pending'],
];

/** Other team members, so a manager has something to see. */
const TEAM: Record<string, Seed[]> = {
  'emp-0013': [['lt-01', 0, 2, 'approved'], ['lt-01', -40, 3, 'approved']],
  'emp-0014': [['lt-01', 21, 5, 'pending'], ['lt-02', -30, 1, 'rejected']],
};

const MANAGER = { en: 'Dana Yousef', ar: 'دانا يوسف' };

function seed(): LeaveRow[] {
  const today = todayIso();
  const year = today.slice(0, 4);
  let number = 0;
  return allEmployees().flatMap((employee) => {
    const name = { en: `${employee.name.first.en} ${employee.name.last.en}`, ar: `${employee.name.first.ar} ${employee.name.last.ar}` };
    return (TEAM[employee.id] ?? OWN).map(([typeId, offset, days, status], i): LeaveRow => {
      let dates = countableDates(addDays(today, offset), days);
      // A request stays within one calendar year.
      if (dates[0]!.slice(0, 4) !== dates.at(-1)!.slice(0, 4)) dates = countableDates(`${dates.at(-1)!.slice(0, 4)}-01-01`, days);
      const submittedAt = new Date(`${addDays(today, Math.min(offset, 0) - 7)}T09:00:00`).toISOString();
      const decided = status === 'approved' || status === 'rejected';
      const rejectionReason = status === 'rejected' ? 'The medical note was not provided within the required time.' : null;
      return {
        id: `lv-${employee.id}-${i + 1}`,
        number: `LR-${year}-${String(++number).padStart(4, '0')}`,
        employeeId: employee.id,
        employeeName: name,
        leaveType: typeRef(typeId),
        startDate: dates[0]!,
        endDate: dates.at(-1)!,
        days,
        reason: 'Personal arrangements (example).',
        document: leaveType(typeId)!.requiresDocument ? { fileName: 'medical-note-example.pdf', sizeBytes: 48_000 } : null,
        status,
        submittedAt,
        rejectionReason,
        history: [
          { at: submittedAt, action: 'submitted', by: name, note: '' },
          ...(decided ? [{ at: submittedAt, action: status, by: MANAGER, note: rejectionReason ?? '' } as const] : []),
        ],
      };
    });
  });
}

let store: MockStore<LeaveRow> | null = null;

/** The in-memory request table of the whole organisation, seeded on first use. */
export const leaveRows = () => (store ??= createMockStore(seed(), 'lv'));

export function resetLeaveMock(): void {
  store = null;
}

/** Whether approved leave covers the date (Attendance shows such days as "On leave"). */
export const isOnApprovedLeave = (employeeId: string, date: string) =>
  leaveRows()
    .all()
    .some((r) => r.employeeId === employeeId && r.status === 'approved' && r.startDate <= date && date <= r.endDate);
