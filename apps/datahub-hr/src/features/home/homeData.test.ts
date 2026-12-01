import { attendanceApi } from '@/features/attendance/attendanceApi';
import { holidaysApi } from '@/features/holidays/holidaysApi';
import { leaveApi } from '@/features/leave/leaveApi';
import { notificationsApi } from '@/features/notifications/notificationsApi';
import { profileApi } from '@/features/profile/profileApi';
import { failNextRequest } from '@/services/api/mock/mockConfig';
import { MANAGER, requestAs } from '@/test/auth';
import { freezeDate } from '@/test/clock';
import { addDays, weekday } from '@/utils/date';

/* The simulated backend behind the Home screen, on a fixed clock (Tuesday 24 November 2026). */
/** Test tokens expire by the frozen clock, so signing in follows setting it. */
const at = (time: string) => {
  freezeDate(time);
  requestAs();
};

beforeEach(() => at('2026-11-24T10:00:00'));
afterEach(() => jest.useRealTimers());

describe('leave', () => {
  it('keeps remaining = allocated − used − pending', async () => {
    const balances = await leaveApi.getMyBalances(2026);
    expect(balances.map((b) => b.leaveType.code)).toEqual(['ANNUAL', 'SICK', 'PATERN', 'BEREAV', 'EMERG']);
    for (const b of balances) expect(b.remaining).toBe(b.allocated! - b.used - b.pending);
    expect(balances[0]).toMatchObject({ allocated: 14, used: 5, pending: 3, remaining: 6 });
  });

  it('filters, sorts and pages the employee’s requests, never counting weekends or holidays', async () => {
    const page = await leaveApi.getMyRequests({ page: 1, pageSize: 10, sortBy: 'startDate', filters: { status: 'pending' } });
    expect(page.total).toBe(2);
    expect(page.items[0]!.startDate <= page.items[1]!.startDate).toBe(true);
    for (const request of page.items) {
      let counted = 0;
      for (let d = request.startDate; d <= request.endDate; d = addDays(d, 1)) {
        if (weekday(d) <= 4 && d !== '2026-11-26') counted++;
      }
      expect(counted).toBe(request.days);
    }
  });

  it('keeps a request inside one calendar year', async () => {
    at('2026-12-17T10:00:00');
    const { items } = await leaveApi.getMyRequests({ page: 1, pageSize: 10 });
    for (const r of items) expect(r.startDate.slice(0, 4)).toBe(r.endDate.slice(0, 4));
  });
});

describe('access', () => {
  it('returns each user their own records', async () => {
    requestAs({ sub: MANAGER, role: 'department-manager' });
    const [annual] = await leaveApi.getMyBalances(2026);
    // Dana joined in 2019: five years of service add 7 days (Admin Portal rule).
    expect(annual).toMatchObject({ employeeId: 'emp-0001', allocated: 21 });
    expect((await profileApi.getMyProfile()).employeeNumber).toBe('EMP-0001');
  });

  it('refuses attendance and leave without their permissions', async () => {
    requestAs({ permission: [] });
    await expect(attendanceApi.getMyToday()).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(leaveApi.getMyBalances(2026)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('finds no record for an account that is not linked to an employee', async () => {
    requestAs({ sub: 'unlinked-user' });
    await expect(profileApi.getMyProfile()).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('attendance', () => {
  it('waits for the employee to check in today', async () => {
    const { record } = await attendanceApi.getMyToday();
    expect(record).toMatchObject({ date: '2026-11-24', status: 'scheduled', checkIn: null, checkOut: null });
  });

  it('has no record on a non-working day', async () => {
    at('2026-11-27T10:00:00');
    expect((await attendanceApi.getMyToday()).record).toBeNull();
  });

  it('summarises this month consistently, including approved leave', async () => {
    const { month, totals } = await attendanceApi.getMyMonthSummary();
    expect(month).toBe('2026-11');
    expect(totals).toMatchObject({ workingDays: 17, onLeave: 1, absent: 1, present: 15 });
  });
});

describe('holidays and notifications', () => {
  it('lists holidays from today onwards', async () => {
    const holidays = await holidaysApi.getUpcoming(2);
    expect(holidays.map((h) => h.date)).toEqual(['2026-11-26', '2026-12-31']);
  });

  it('counts unread notifications and returns the newest first', async () => {
    expect(await notificationsApi.getUnreadCount()).toBe(2);
    const { items } = await notificationsApi.list({ page: 1, pageSize: 2, sortBy: 'createdAt', sortDirection: 'desc' });
    expect(items.map((n) => n.id)).toEqual(['ntf-0001', 'ntf-0002']);
  });

  it('reports simulated failures as API errors', async () => {
    failNextRequest('NETWORK');
    await expect(notificationsApi.getUnreadCount()).rejects.toMatchObject({ code: 'NETWORK' });
  });
});
