import { hasCheckIn, monthSummary, todayAttendance } from '@/features/attendance/attendanceMock';
import { isWorkingDay } from '@/features/attendance/shiftMock';
import { ATTENDANCE_STATUSES } from '@/features/attendance/types';
import { HOLIDAYS } from '@/features/holidays/holidaysMock';
import { balancesFor, toRequest } from '@/features/leave/leaveMock';
import { leaveRows, type LeaveRow } from '@/features/leave/leaveStore';
import { leaveType } from '@/features/leave/leaveTypesMock';
import { countLeaveDays, overlaps } from '@/features/leave/rules';
import type { LeaveRequest } from '@/features/leave/types';
import { notifyEmployee } from '@/features/notifications/notificationsMock';
import { allEmployees, fullName, linkedEmployee, teamOf } from '@/features/profile/profileMock';
import type { MyProfile } from '@/features/profile/types';
import type { ApprovalDetails, ApprovalView, Decision, TeamAbsence, TeamAttendance, TeamLeave } from '@/features/team/types';
import type { Caller } from '@/services/api/mock/mockRequest';
import { ApiError } from '@/services/api/types';
import type { Permission } from '@/services/auth/permissions';
import { addDays, todayIso } from '@/utils/date';

/*
 * SIMULATED manager backend with the Admin Portal's rules: organisation permission = everyone, team permission = the
 * departments the user manages; never one's own request; only pending requests are decided; rejection needs a reason.
 * An approval COMMENT is requested for mobile and has no Admin Portal counterpart yet.
 */

/** Everyone the caller may see with an organisation-wide permission, otherwise their team. Never themselves. */
function scope(caller: Caller, organisation: Permission): MyProfile[] {
  const me = linkedEmployee(caller.userId);
  if (caller.permissions.includes(organisation)) return allEmployees().filter((e) => e.id !== me?.id);
  return me ? teamOf(me.id) : [];
}

export function teamAttendance(caller: Caller, now: number): TeamAttendance {
  const members = scope(caller, 'hr.attendance.view').map((e) => ({
    id: e.id,
    name: e.name,
    position: e.position,
    department: e.department,
    today: todayAttendance(e, now).record?.status ?? null,
    month: monthSummary(e, now).totals,
  }));
  const today = Object.fromEntries(
    ATTENDANCE_STATUSES.map((status) => [status, members.filter((m) => m.today === status).length]),
  ) as TeamAttendance['today'];
  return { today, members };
}

const absence = (r: LeaveRow): TeamAbsence => ({
  requestId: r.id,
  name: r.employeeName,
  leaveType: r.leaveType.name,
  startDate: r.startDate,
  endDate: r.endDate,
});

export function teamLeave(caller: Caller, now: number): TeamLeave {
  const ids = new Set(scope(caller, 'hr.leave.view').map((e) => e.id));
  const rows = leaveRows()
    .all()
    .filter((r) => ids.has(r.employeeId));
  const today = todayIso(now);
  const approved = rows.filter((r) => r.status === 'approved').sort((a, b) => a.startDate.localeCompare(b.startDate));
  return {
    pendingRequests: rows.filter((r) => r.status === 'pending').length,
    onLeaveToday: approved.filter((r) => r.startDate <= today && today <= r.endDate).map(absence),
    upcoming: approved.filter((r) => r.startDate > today && r.startDate <= addDays(today, 30)).map(absence),
  };
}

/** The employees whose requests the caller may decide (never their own). */
const deciders = (caller: Caller) => new Set(scope(caller, 'hr.leave.approve').map((e) => e.id));

export function approvalRows(caller: Caller, view: ApprovalView): LeaveRequest[] {
  const ids = deciders(caller);
  return leaveRows()
    .all()
    .filter((r) => ids.has(r.employeeId) && (r.status === 'pending') === (view === 'pending'))
    .map((r) => toRequest(r, { own: false, decider: true }));
}

function decidable(caller: Caller, id: string): { row: LeaveRow; employee: MyProfile } {
  const row = leaveRows().get(id);
  if (row.employeeId === linkedEmployee(caller.userId)?.id) throw new ApiError('FORBIDDEN', 'You cannot decide your own request');
  // Outside the approval scope the request does not exist for this caller.
  if (!deciders(caller).has(row.employeeId)) throw new ApiError('NOT_FOUND', 'Unknown request');
  return { row, employee: allEmployees().find((e) => e.id === row.employeeId)! };
}

export function approvalDetails(caller: Caller, id: string): ApprovalDetails {
  const { row, employee } = decidable(caller, id);
  const balance = balancesFor(employee, Number(row.startDate.slice(0, 4))).find((b) => b.leaveType.id === row.leaveType.id);
  return { request: toRequest(row, { own: false, decider: true }), balance: balance?.allocated == null ? null : balance };
}

const invalid = (field: string, reason: string): never => {
  throw new ApiError('VALIDATION', 'Validation failed', { [field]: [reason] });
};

export function decide(caller: Caller, id: string, decision: Decision, comment: string, now: number): LeaveRequest {
  const { row, employee } = decidable(caller, id);
  if (row.status !== 'pending') throw new ApiError('CONFLICT', 'The request is no longer pending');
  const note = comment.trim();
  if (note.length > 300) invalid('comment', 'tooLong');

  if (decision === 'reject') {
    if (!note) invalid('comment', 'reasonRequired');
    if (note.length < 5) invalid('comment', 'reasonTooShort');
  } else {
    if (employee.status !== 'active') invalid('form', 'inactiveEmployee');
    const clash = leaveRows()
      .all()
      .some((r) => r.id !== row.id && r.employeeId === row.employeeId && r.status === 'approved' && overlaps(r, row));
    if (clash) invalid('form', 'overlapApproved');
    const type = leaveType(row.leaveType.id)!;
    const { countedDates } = countLeaveDays(row.startDate, row.endDate, isWorkingDay, type.excludesPublicHolidays, HOLIDAYS);
    if (countedDates.some((date) => hasCheckIn(employee, date, now))) invalid('form', 'attendanceRecorded');
  }

  const me = linkedEmployee(caller.userId);
  const status = decision === 'approve' ? 'approved' : 'rejected';
  const next = leaveRows().transition(id, (r) => r.status === 'pending', {
    status,
    rejectionReason: decision === 'reject' ? note : null,
    history: [
      ...row.history,
      { at: new Date(now).toISOString(), action: status, by: me ? fullName(me) : { en: 'HR', ar: 'الموارد البشرية' }, note },
    ],
  });
  notifyEmployee(
    employee.id,
    {
      type: 'leave',
      title:
        status === 'approved'
          ? { en: 'Leave request approved', ar: 'تمت الموافقة على طلب الإجازة' }
          : { en: 'Leave request rejected', ar: 'تم رفض طلب الإجازة' },
      body: {
        en: `Request ${row.number}${note ? `: ${note}` : ''}`,
        ar: `الطلب ${row.number}${note ? `: ${note}` : ''}`,
      },
      target: { kind: 'leave', id: row.id },
    },
    now,
  );
  return toRequest(next, { own: false, decider: true });
}
