import { attendanceApi } from '@/features/attendance/attendanceApi';
import { leaveApi } from '@/features/leave/leaveApi';
import { leaveRows } from '@/features/leave/leaveStore';
import type { LeaveRequestInput } from '@/features/leave/types';
import { requestAs } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* The simulated leave backend on Tuesday 24 November 2026. */
beforeEach(() => {
  freezeDate('2026-11-24T10:00:00');
  requestAs({ permission: ['hr.attendance.view.own', 'hr.leave.view.own', 'hr.leave.request'] });
});
afterEach(() => jest.useRealTimers());

const input = (patch: Partial<LeaveRequestInput> = {}): LeaveRequestInput => ({
  leaveTypeId: 'lt-01',
  // Sunday to Tuesday, free of other requests.
  startDate: '2026-12-20',
  endDate: '2026-12-22',
  reason: 'Family visit',
  document: null,
  ...patch,
});

const annual = async () => (await leaveApi.getMyBalances(2026))[0]!;
const refused = (field: string, reason: string) => ({ code: 'VALIDATION', fieldErrors: { [field]: [reason] } });

describe('types and quote', () => {
  it('offers only the types the employee may take', async () => {
    const codes = (await leaveApi.getMyTypes()).map((t) => t.code);
    expect(codes).toContain('PATERN');
    expect(codes).not.toContain('MATERN');
  });

  it('counts working days without excluded holidays and shows the resulting balance', async () => {
    // Wednesday 30 and Thursday 31 December; the 31st is a holiday.
    const quote = await leaveApi.getQuote(input({ startDate: '2026-12-30', endDate: '2026-12-31' }));
    expect(quote).toMatchObject({ days: 1, remainingAfter: 5 });
    expect(quote.excludedHolidays.map((h) => h.date)).toEqual(['2026-12-31']);
  });
});

describe('creating a request', () => {
  it('reserves the days while pending and releases them when cancelled', async () => {
    const before = await annual();
    const created = await leaveApi.createRequest(input());
    expect(created).toMatchObject({ status: 'pending', days: 3, can: { cancel: true, decide: false } });
    expect(await annual()).toMatchObject({ pending: before.pending + 3, remaining: before.remaining! - 3 });

    const cancelled = await leaveApi.cancelRequest(created.id);
    expect(cancelled.status).toBe('cancelled');
    expect(cancelled.history.map((h) => h.action)).toEqual(['submitted', 'cancelled']);
    expect(await annual()).toEqual(before);
    await expect(leaveApi.cancelRequest(created.id)).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('approves a type that needs no approval, and attendance shows the leave', async () => {
    const created = await leaveApi.createRequest(input({ leaveTypeId: 'lt-06', startDate: '2026-11-24', endDate: '2026-11-24' }));
    expect(created.status).toBe('approved');
    expect((await attendanceApi.getMyToday()).record!.status).toBe('on-leave');
    // It has started: the employee can no longer cancel it.
    expect(created.can.cancel).toBe(false);
  });

  it.each<[Partial<LeaveRequestInput>, string, string]>([
    [{ leaveTypeId: '' }, 'leaveTypeId', 'required'],
    [{ endDate: '2026-12-19' }, 'endDate', 'endBeforeStart'],
    [{ endDate: '2027-01-03' }, 'endDate', 'crossesYear'],
    [{ startDate: '2026-12-25', endDate: '2026-12-26' }, 'endDate', 'noWorkingDays'],
    [{ leaveTypeId: 'lt-07' }, 'endDate', 'tooManyDays'],
    [{ startDate: '2026-12-10', endDate: '2026-12-10' }, 'startDate', 'overlap'],
    [{ startDate: '2026-11-23', endDate: '2026-11-23' }, 'startDate', 'attendanceRecorded'],
    [{ leaveTypeId: 'lt-02' }, 'document', 'documentRequired'],
    [{ endDate: '2026-12-29' }, 'leaveTypeId', 'insufficientBalance'],
    [{ leaveTypeId: 'lt-04' }, 'leaveTypeId', 'notEligible'],
    [{ document: { fileName: 'a.pdf', sizeBytes: 11 * 1024 * 1024 } }, 'document', 'fileTooLarge'],
    [{ reason: 'x'.repeat(501) }, 'reason', 'tooLong'],
  ])('refuses %j', async (patch, field, reason) => {
    await expect(leaveApi.createRequest(input(patch))).rejects.toMatchObject(refused(field, reason));
  });

  it('needs the request permission', async () => {
    requestAs({ permission: ['hr.leave.view.own'] });
    await expect(leaveApi.createRequest(input())).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });
});

describe('ownership', () => {
  it('never shows or cancels the request of someone else', async () => {
    const other = leaveRows()
      .all()
      .find((r) => r.employeeId === 'emp-0014' && r.status === 'pending')!;
    await expect(leaveApi.getMyRequest(other.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(leaveApi.cancelRequest(other.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('does not cancel approved leave that has started', async () => {
    const past = leaveRows()
      .all()
      .find((r) => r.employeeId === 'emp-0025' && r.status === 'approved')!;
    await expect(leaveApi.cancelRequest(past.id)).rejects.toMatchObject({ code: 'CONFLICT' });
  });
});
