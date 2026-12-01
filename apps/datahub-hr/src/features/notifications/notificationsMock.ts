import type { AppNotification } from '@/features/notifications/types';
import { linkedEmployee, userOf } from '@/features/profile/profileMock';
import { createMockStore, type MockStore } from '@/services/api/mock/store';

/*
 * SIMULATED, FICTIONAL in-app notifications, one inbox per user. Nothing is pushed, e-mailed or sent: leave events of
 * this simulation add entries to the inbox of the people concerned.
 */

const HOUR = 3_600_000;

function seed(userId: string, now: number): AppNotification[] {
  const ago = (hours: number) => new Date(now - hours * HOUR).toISOString();
  const announcement: AppNotification = {
    id: 'ntf-0002',
    type: 'announcement',
    title: { en: 'HR announcement (example)', ar: 'إعلان الموارد البشرية (مثال)' },
    body: { en: 'The year-end holiday calendar has been published.', ar: 'تم نشر تقويم عطل نهاية العام.' },
    createdAt: ago(26),
    read: false,
    target: null,
  };
  const employee = linkedEmployee(userId);
  if (!employee) return [announcement];
  return [
    {
      id: 'ntf-0001',
      type: 'leave',
      title: { en: 'Leave request approved', ar: 'تمت الموافقة على طلب الإجازة' },
      body: { en: 'Your one-day annual leave was approved.', ar: 'تمت الموافقة على إجازتك السنوية ليوم واحد.' },
      createdAt: ago(3),
      read: false,
      // The third seeded request of the demo employees is that approved day.
      target: { kind: 'leave', id: `lv-${employee.id}-3` },
    },
    announcement,
    {
      id: 'ntf-0003',
      type: 'document',
      title: { en: 'Document reminder', ar: 'تذكير بمستند' },
      body: { en: 'Your identity card expires soon.', ar: 'ستنتهي صلاحية بطاقة هويتك قريبًا.' },
      createdAt: ago(72),
      read: true,
      target: { kind: 'document', id: `doc-${employee.id}-2` },
    },
    {
      id: 'ntf-0004',
      type: 'attendance',
      title: { en: 'Attendance reminder', ar: 'تذكير بالحضور' },
      body: { en: 'Check your records for missing check-outs.', ar: 'راجع سجلاتك بحثًا عن تسجيلات خروج مفقودة.' },
      createdAt: ago(96),
      read: true,
      target: { kind: 'attendance' },
    },
  ];
}

const inboxes = new Map<string, MockStore<AppNotification>>();

/** A user's own inbox, seeded on first use. */
export function notificationsOf(userId: string): MockStore<AppNotification> {
  let inbox = inboxes.get(userId);
  if (!inbox) inboxes.set(userId, (inbox = createMockStore(seed(userId, Date.now()), 'ntf')));
  return inbox;
}

/** Adds an entry to an employee's inbox; employees without an account get none. */
export function notifyEmployee(employeeId: string, entry: Omit<AppNotification, 'id' | 'read' | 'createdAt'>, now: number): void {
  const userId = userOf(employeeId);
  if (userId) notificationsOf(userId).create({ ...entry, read: false, createdAt: new Date(now).toISOString() });
}

export function markAllRead(userId: string): number {
  const inbox = notificationsOf(userId);
  const unread = inbox.all().filter((n) => !n.read);
  for (const { id } of unread) inbox.update(id, { read: true });
  return unread.length;
}

export function resetNotificationsMock(): void {
  inboxes.clear();
}
