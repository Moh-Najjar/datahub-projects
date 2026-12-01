import { leaveApi } from '@/features/leave/leaveApi';
import { notificationsApi } from '@/features/notifications/notificationsApi';
import { teamApi } from '@/features/team/teamApi';
import { MANAGER, requestAs } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* Inboxes and the events that fill them, on Tuesday 24 November 2026. */
const asEmployee = () => requestAs({ permission: ['hr.leave.view.own', 'hr.leave.request'] });
const asManager = () => requestAs({ sub: MANAGER, role: 'department-manager', permission: ['hr.leave.approve.team'] });
const newest = { page: 1, pageSize: 10, sortBy: 'createdAt', sortDirection: 'desc' } as const;

beforeEach(() => {
  freezeDate('2026-11-24T10:00:00');
  asEmployee();
});
afterEach(() => jest.useRealTimers());

it('marks one, then all, as read', async () => {
  await notificationsApi.markRead('ntf-0001');
  expect(await notificationsApi.getUnreadCount()).toBe(1);
  expect((await notificationsApi.list({ ...newest, filters: { read: false } })).items.map((n) => n.id)).toEqual(['ntf-0002']);
  expect(await notificationsApi.markAllRead()).toBe(1);
  expect(await notificationsApi.getUnreadCount()).toBe(0);
});

it('keeps each inbox to its owner', async () => {
  requestAs({ sub: 'unlinked-user' });
  expect((await notificationsApi.list(newest)).items.map((n) => n.type)).toEqual(['announcement']);
  await expect(notificationsApi.get('ntf-0001')).rejects.toMatchObject({ code: 'NOT_FOUND' });
});

it('tells the manager about a new request and the employee about the decision', async () => {
  const request = await leaveApi.createRequest({
    leaveTypeId: 'lt-01',
    startDate: '2026-12-20',
    endDate: '2026-12-21',
    reason: '',
    document: null,
  });
  asManager();
  const [forManager] = (await notificationsApi.list(newest)).items;
  expect(forManager).toMatchObject({ read: false, target: { kind: 'approval', id: request.id } });

  await teamApi.decide(request.id, 'reject', 'Release week');
  asEmployee();
  const [forEmployee] = (await notificationsApi.list(newest)).items;
  expect(forEmployee).toMatchObject({
    title: { en: 'Leave request rejected' },
    target: { kind: 'leave', id: request.id },
  });
  expect(forEmployee!.body.en).toContain('Release week');
});
