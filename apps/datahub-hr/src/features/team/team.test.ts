import { attendanceApi } from '@/features/attendance/attendanceApi';
import { leaveApi } from '@/features/leave/leaveApi';
import { leaveRows } from '@/features/leave/leaveStore';
import { teamApi } from '@/features/team/teamApi';
import { EMPLOYEE, MANAGER, requestAs } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* Manager scope and approval workflow on Tuesday 24 November 2026. */
const MANAGER_PERMISSIONS = ['hr.attendance.view.team', 'hr.leave.view.team', 'hr.leave.approve.team'];
const asManager = () => requestAs({ sub: MANAGER, role: 'department-manager', permission: MANAGER_PERMISSIONS });
const params = { page: 1, pageSize: 50, sortBy: 'startDate' };

beforeEach(() => {
  freezeDate('2026-11-24T10:00:00');
  asManager();
});
afterEach(() => jest.useRealTimers());

const pendingOf = (employeeId: string) =>
  leaveRows()
    .all()
    .find((r) => r.employeeId === employeeId && r.status === 'pending')!;

describe('team scope', () => {
  it('shows the managed departments, never the manager, and no personal details', async () => {
    const { members, today } = await teamApi.getAttendance();
    expect(members.map((m) => m.id).sort()).toEqual(['emp-0013', 'emp-0014', 'emp-0025']);
    expect(members[0]).not.toHaveProperty('personal');
    expect(today['on-leave']).toBe(1);
    const leave = await teamApi.getLeave();
    expect(leave.onLeaveToday.map((a) => a.name.en)).toEqual(['Laila Masri']);
    expect(leave.pendingRequests).toBe((await teamApi.getApprovals('pending', params)).total);
  });

  it('is closed to employees', async () => {
    requestAs();
    await expect(teamApi.getAttendance()).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(teamApi.getApprovals('pending', params)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('is empty for a team permission without a team', async () => {
    requestAs({ sub: EMPLOYEE, permission: MANAGER_PERMISSIONS });
    expect((await teamApi.getApprovals('pending', params)).total).toBe(0);
    await expect(teamApi.getApproval(pendingOf('emp-0014').id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('widens to the organisation with organisation permissions, still without own requests', async () => {
    requestAs({ sub: MANAGER, role: 'hr-manager', permission: ['hr.leave.approve'] });
    const { items } = await teamApi.getApprovals('pending', params);
    expect(items.some((r) => r.employeeId === 'emp-0001')).toBe(false);
    await expect(teamApi.decide(pendingOf('emp-0001').id, 'approve', '')).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });
});

describe('decisions', () => {
  it('approves with a comment, once, and the employee sees it', async () => {
    const request = pendingOf('emp-0025');
    const approved = await teamApi.decide(request.id, 'approve', 'Enjoy');
    expect(approved).toMatchObject({ status: 'approved', can: { decide: false } });
    expect(approved.history.at(-1)).toMatchObject({ action: 'approved', note: 'Enjoy', by: { en: 'Dana Yousef' } });
    await expect(teamApi.decide(request.id, 'reject', 'Changed my mind')).rejects.toMatchObject({ code: 'CONFLICT' });

    requestAs({ permission: ['hr.leave.view.own', 'hr.attendance.view.own'] });
    expect((await leaveApi.getMyRequest(request.id)).status).toBe('approved');
    freezeDate(`${request.startDate}T10:00:00`);
    requestAs({ permission: ['hr.attendance.view.own'] });
    expect((await attendanceApi.getMyToday()).record!.status).toBe('on-leave');
  });

  it('needs a reason to reject', async () => {
    const { id } = pendingOf('emp-0014');
    await expect(teamApi.decide(id, 'reject', ' ')).rejects.toMatchObject({ fieldErrors: { comment: ['reasonRequired'] } });
    await expect(teamApi.decide(id, 'reject', 'no')).rejects.toMatchObject({ fieldErrors: { comment: ['reasonTooShort'] } });
    expect(await teamApi.decide(id, 'reject', 'Release week')).toMatchObject({
      status: 'rejected',
      rejectionReason: 'Release week',
    });
    expect((await teamApi.getApprovals('history', params)).items.some((r) => r.id === id)).toBe(true);
  });

  it('refuses to approve leave over a day already worked', async () => {
    const { id } = pendingOf('emp-0014');
    leaveRows().update(id, { startDate: '2026-11-23', endDate: '2026-11-23' });
    await expect(teamApi.decide(id, 'approve', '')).rejects.toMatchObject({ fieldErrors: { form: ['attendanceRecorded'] } });
  });
});
