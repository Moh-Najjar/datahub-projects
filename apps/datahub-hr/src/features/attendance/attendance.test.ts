import { attendanceApi } from '@/features/attendance/attendanceApi';
import { requestAs } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* The simulated attendance backend (Tuesday 24 November 2026 unless stated). */
const at = (time: string) => {
  freezeDate(time);
  requestAs();
};

beforeEach(() => at('2026-11-24T08:02:00'));
afterEach(() => jest.useRealTimers());

const refusal = (reason: string, field = 'time') => ({ code: 'VALIDATION', fieldErrors: { [field]: [reason] } });

describe('punches (simulated)', () => {
  it('records one check-in and one check-out with the backend time', async () => {
    await expect(attendanceApi.checkOut()).rejects.toMatchObject(refusal('notCheckedIn'));
    expect(await attendanceApi.checkIn()).toMatchObject({ checkIn: '2026-11-24T08:02', status: 'present' });
    await expect(attendanceApi.checkIn()).rejects.toMatchObject(refusal('alreadyCheckedIn'));
    at('2026-11-24T16:05:00');
    expect(await attendanceApi.checkOut()).toMatchObject({ checkOut: '2026-11-24T16:05', workedMinutes: 423 });
    await expect(attendanceApi.checkOut()).rejects.toMatchObject(refusal('alreadyCheckedOut'));
    expect((await attendanceApi.getMyToday()).record!.status).toBe('present');
  });

  it('marks a late check-in', async () => {
    at('2026-11-24T08:30:00');
    expect(await attendanceApi.checkIn()).toMatchObject({ status: 'late', lateMinutes: 30 });
  });

  it('refuses a check-out in the same minute as the check-in', async () => {
    await attendanceApi.checkIn();
    await expect(attendanceApi.checkOut()).rejects.toMatchObject(refusal('beforeCheckIn'));
  });

  it('refuses punches far from the shift and on days off', async () => {
    at('2026-11-24T02:00:00');
    await expect(attendanceApi.checkIn()).rejects.toMatchObject(refusal('outsideShift'));
    at('2026-11-27T09:00:00');
    await expect(attendanceApi.checkIn()).rejects.toMatchObject(refusal('noShift'));
  });

  it('needs the own-attendance permission', async () => {
    requestAs({ permission: [] });
    await expect(attendanceApi.checkIn()).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });
});

describe('history', () => {
  it('lists a month newest first, with missing punches', async () => {
    const { records, totals, firstMonth } = await attendanceApi.getMyHistory('2026-11');
    expect(firstMonth).toBe('2026-08');
    expect(records[0]!.date).toBe('2026-11-24');
    expect(records.find((r) => r.date === '2026-11-04')!.status).toBe('absent');
    expect(records.find((r) => r.date === '2026-11-08')!.status).toBe('incomplete');
    expect(totals.workingDays).toBe(records.length - 1);
  });

  it('keeps four months only', async () => {
    await expect(attendanceApi.getMyHistory('2026-07')).rejects.toMatchObject(refusal('outsideWindow', 'month'));
    await expect(attendanceApi.getMyHistory('2026-12')).rejects.toMatchObject(refusal('outsideWindow', 'month'));
    await expect(attendanceApi.getMyRecord('2026-11-27')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('correction requests', () => {
  const input = { date: '2026-11-08', checkIn: '', checkOut: '16:10', reason: 'Forgot to check out.' };
  const params = { page: 1, pageSize: 10 };

  it('creates a pending request that only its owner can cancel, once', async () => {
    const created = await attendanceApi.createCorrection(input);
    expect(created).toMatchObject({ status: 'pending', checkIn: null, checkOut: '2026-11-08T16:10' });
    // The record itself does not change: nobody can approve yet.
    expect((await attendanceApi.getMyRecord('2026-11-08')).checkOut).toBeNull();
    await expect(attendanceApi.createCorrection(input)).rejects.toMatchObject(refusal('duplicateRequest', 'date'));

    requestAs({ sub: 'usr-0004', role: 'department-manager', permission: ['hr.attendance.view.own'] });
    await expect(attendanceApi.cancelCorrection(created.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect((await attendanceApi.getMyCorrections(params)).total).toBe(0);

    requestAs();
    expect((await attendanceApi.cancelCorrection(created.id)).status).toBe('cancelled');
    await expect(attendanceApi.cancelCorrection(created.id)).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it.each([
    [{ checkOut: '' }, 'checkIn', 'required'],
    [{ checkOut: '25:00' }, 'checkOut', 'invalidTime'],
    [{ checkOut: '07:00' }, 'checkOut', 'beforeCheckIn'],
    [{ reason: '  ' }, 'reason', 'required'],
    [{ date: '2026-11-15' }, 'date', 'onLeave'],
    [{ date: '2026-11-27' }, 'date', 'noShift'],
    [{ date: '2026-11-24', checkOut: '16:00' }, 'checkOut', 'futureTime'],
  ])('refuses %j', async (change, field, reason) => {
    await expect(attendanceApi.createCorrection({ ...input, ...change })).rejects.toMatchObject(refusal(reason, field));
  });
});
