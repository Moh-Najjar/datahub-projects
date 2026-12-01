import { hasCheckIn } from '@/features/attendance/attendanceMock';
import { isWorkingDay } from '@/features/attendance/shiftMock';
import { HOLIDAYS } from '@/features/holidays/holidaysMock';
import { allocationFor, countLeaveDays, overlaps } from '@/features/leave/rules';
import { leaveRows, typeRef, type LeaveRow } from '@/features/leave/leaveStore';
import { leaveType, LEAVE_TYPES, type LeaveTypeRow } from '@/features/leave/leaveTypesMock';
import type { LeaveBalance, LeaveQuote, LeaveRequest, LeaveRequestInput, LeaveTypeOption } from '@/features/leave/types';
import { notifyEmployee } from '@/features/notifications/notificationsMock';
import { approversOf, fullName } from '@/features/profile/profileMock';
import type { MyProfile } from '@/features/profile/types';
import { ApiError } from '@/services/api/types';
import { parseLocal, todayIso } from '@/utils/date';

/*
 * SIMULATED leave rules — the Admin Portal's (`modules/leave/mock/leaveMock.ts`): working days of the shift schedule
 * minus excluded holidays; one calendar year per request; no overlap; no days already worked; document and balance
 * checked on submission; remaining = allocated − used − pending; the employee cancels pending leave, and approved leave
 * only before it starts. Not offered on mobile: drafts and editing.
 */

/** Longest range one request may span (calendar days). */
const MAX_SPAN_DAYS = 120;
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

const eligible = (type: LeaveTypeRow, employee: MyProfile) => type.eligibility === 'all' || type.eligibility === employee.personal.gender;

export const typeOptions = (employee: MyProfile): LeaveTypeOption[] =>
  LEAVE_TYPES.filter((t) => eligible(t, employee)).map((t) => ({
    ...typeRef(t.id),
    requiresDocument: t.requiresDocument,
    requiresApproval: t.requiresApproval,
    maxConsecutiveDays: t.maxConsecutiveDays,
  }));

function balanceOf(employee: MyProfile, type: LeaveTypeRow, year: number): LeaveBalance {
  const days = (status: 'approved' | 'pending') =>
    leaveRows()
      .all()
      .filter((r) => r.employeeId === employee.id && r.leaveType.id === type.id && r.status === status && r.startDate.startsWith(`${year}-`))
      .reduce((sum, r) => sum + r.days, 0);
  const allocated = allocationFor(type, employee.hireDate, year);
  const used = days('approved');
  const pending = days('pending');
  return {
    employeeId: employee.id,
    leaveType: typeRef(type.id),
    year,
    allocated,
    used,
    pending,
    remaining: allocated === null ? null : allocated - used - pending,
  };
}

/** The types the employee may take that have an allocation, plus any type they have used. */
export const balancesFor = (employee: MyProfile, year: number): LeaveBalance[] =>
  LEAVE_TYPES.filter((t) => eligible(t, employee))
    .map((t) => balanceOf(employee, t, year))
    .filter((b) => b.allocated !== null || b.used + b.pending > 0);

type Errors = Record<string, string[]>;

const fail = (errors: Errors): never => {
  throw new ApiError('VALIDATION', 'Validation failed', errors);
};

const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseLocal(value).getTime());

/** The format rules of the request form (the Admin Portal's schema). */
function checkFormat(input: LeaveRequestInput) {
  const errors: Errors = {};
  if (!input.leaveTypeId) errors.leaveTypeId = ['required'];
  if (!isDate(input.startDate)) errors.startDate = ['invalidDate'];
  if (!isDate(input.endDate)) errors.endDate = ['invalidDate'];
  if (input.reason.trim().length > 500) errors.reason = ['tooLong'];
  if (input.document && input.document.sizeBytes > MAX_DOCUMENT_BYTES) errors.document = ['fileTooLarge'];
  if (!errors.startDate && !errors.endDate) {
    if (input.endDate < input.startDate) errors.endDate = ['endBeforeStart'];
    else if (input.startDate.slice(0, 4) !== input.endDate.slice(0, 4)) errors.endDate = ['crossesYear'];
    else if ((parseLocal(input.endDate).getTime() - parseLocal(input.startDate).getTime()) / 86_400_000 + 1 > MAX_SPAN_DAYS) {
      errors.endDate = ['rangeTooLong'];
    }
  }
  if (Object.keys(errors).length) fail(errors);
}

const count = (type: LeaveTypeRow, start: string, end: string) =>
  countLeaveDays(start, end, isWorkingDay, type.excludesPublicHolidays, HOLIDAYS);

const workedOn = (employee: MyProfile, dates: string[], now: number) => dates.some((d) => hasCheckIn(employee, d, now));

/** Every rule of a request; `submit` adds the ones required only on submission (document and balance). */
function checkRequest(employee: MyProfile, input: LeaveRequestInput, submit: boolean, now: number) {
  checkFormat(input);
  const type = leaveType(input.leaveTypeId) ?? fail({ leaveTypeId: ['required'] });
  const errors: Errors = {};
  if (employee.status !== 'active') errors.form = ['inactiveEmployee'];
  if (!eligible(type, employee)) errors.leaveTypeId = ['notEligible'];
  if (input.startDate < employee.hireDate) errors.startDate = ['beforeHire'];
  const counted = count(type, input.startDate, input.endDate);
  if (counted.days === 0) errors.endDate = ['noWorkingDays'];
  if (type.maxConsecutiveDays !== null && counted.days > type.maxConsecutiveDays) errors.endDate = ['tooManyDays'];
  const clash = leaveRows()
    .all()
    .some((r) => r.employeeId === employee.id && (r.status === 'pending' || r.status === 'approved') && overlaps(r, input));
  if (clash) errors.startDate = ['overlap'];
  else if (workedOn(employee, counted.countedDates, now)) errors.startDate = ['attendanceRecorded'];
  if (submit) {
    if (type.requiresDocument && !input.document) errors.document = ['documentRequired'];
    const { allocated, used, pending } = balanceOf(employee, type, Number(input.startDate.slice(0, 4)));
    if (allocated !== null && !errors.leaveTypeId && used + pending + counted.days > allocated) errors.leaveTypeId = ['insufficientBalance'];
  }
  if (Object.keys(errors).length) fail(errors);
  return { type, counted };
}

export function quote(employee: MyProfile, input: LeaveRequestInput, now: number): LeaveQuote {
  const { type, counted } = checkRequest(employee, input, false, now);
  const balance = type.annualAllocation === null ? null : balanceOf(employee, type, Number(input.startDate.slice(0, 4)));
  return {
    days: counted.days,
    excludedHolidays: counted.excludedHolidays,
    balance,
    remainingAfter: balance?.remaining == null ? null : balance.remaining - counted.days,
  };
}

/** May the employee cancel their own request now? */
const ownerMayCancel = (row: LeaveRow, today: string) => row.status === 'pending' || (row.status === 'approved' && row.startDate > today);

export const toRequest = (row: LeaveRow, access: { own: boolean; decider: boolean }, today = todayIso()): LeaveRequest => ({
  ...row,
  reason: access.own || access.decider ? row.reason : null,
  document: access.own || access.decider ? row.document : null,
  can: { cancel: access.own && ownerMayCancel(row, today), decide: access.decider && row.status === 'pending' },
});

export function createRequest(employee: MyProfile, input: LeaveRequestInput, now: number): LeaveRequest {
  const { type, counted } = checkRequest(employee, input, true, now);
  const at = new Date(now).toISOString();
  const name = fullName(employee);
  const approved = !type.requiresApproval;
  const total = leaveRows().all().length;
  const row = leaveRows().create({
    number: `LR-${input.startDate.slice(0, 4)}-${String(total + 1).padStart(4, '0')}`,
    employeeId: employee.id,
    employeeName: name,
    leaveType: typeRef(type.id),
    startDate: input.startDate,
    endDate: input.endDate,
    days: counted.days,
    reason: input.reason.trim(),
    document: input.document,
    status: approved ? 'approved' : 'pending',
    submittedAt: at,
    rejectionReason: null,
    history: [
      { at, action: 'submitted', by: name, note: '' },
      ...(approved ? [{ at, action: 'approved', by: null, note: '' } as const] : []),
    ],
  });
  for (const approver of approved ? [] : approversOf(employee)) {
    notifyEmployee(
      approver,
      {
        type: 'leave',
        title: { en: 'Leave request to review', ar: 'طلب إجازة بانتظار قرارك' },
        body: { en: `${name.en} requested leave.`, ar: `طلب إجازة جديد من ${name.ar}.` },
        target: { kind: 'approval', id: row.id },
      },
      now,
    );
  }
  return toRequest(row, { own: true, decider: false }, todayIso(now));
}

export function cancelRequest(employee: MyProfile, id: string, now: number): LeaveRequest {
  const row = leaveRows().get(id);
  if (row.employeeId !== employee.id) throw new ApiError('NOT_FOUND', 'Unknown request');
  const next = leaveRows().transition(id, (r) => ownerMayCancel(r, todayIso(now)), {
    status: 'cancelled',
    history: [...row.history, { at: new Date(now).toISOString(), action: 'cancelled', by: fullName(employee), note: '' }],
  });
  return toRequest(next, { own: true, decider: false }, todayIso(now));
}
