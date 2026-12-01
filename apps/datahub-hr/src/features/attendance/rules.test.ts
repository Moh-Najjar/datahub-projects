import { evaluateRecord, monthTotals } from '@/features/attendance/rules';

const base = {
  scheduledStart: '2026-11-24T08:00',
  scheduledEnd: '2026-11-24T16:00',
  checkIn: null,
  checkOut: null,
  onLeave: false,
  shift: { breakMinutes: 60, graceMinutes: 10 },
};
const at = (time: string) => new Date(`2026-11-24T${time}`).getTime();

describe('evaluateRecord', () => {
  it('is "not started" until the shift ends, then absent', () => {
    expect(evaluateRecord(base, at('09:00')).status).toBe('scheduled');
    expect(evaluateRecord(base, at('16:00')).status).toBe('absent');
  });

  it('counts lateness from the shift start once the grace period has passed', () => {
    expect(evaluateRecord({ ...base, checkIn: '2026-11-24T08:10' }, at('09:00'))).toMatchObject({ status: 'present', lateMinutes: 0 });
    expect(evaluateRecord({ ...base, checkIn: '2026-11-24T08:19' }, at('09:00'))).toMatchObject({ status: 'late', lateMinutes: 19 });
  });

  it('deducts the break and detects half days and missing check-outs', () => {
    const full = { ...base, checkIn: '2026-11-24T08:00', checkOut: '2026-11-24T16:00' };
    expect(evaluateRecord(full, at('17:00')).workedMinutes).toBe(420);
    expect(evaluateRecord({ ...full, checkOut: '2026-11-24T11:00' }, at('17:00')).status).toBe('half-day');
    expect(evaluateRecord({ ...base, checkIn: '2026-11-24T08:00' }, at('20:00')).status).toBe('incomplete');
  });

  it('shows approved leave as on leave', () => {
    expect(evaluateRecord({ ...base, onLeave: true }, at('17:00')).status).toBe('on-leave');
  });
});

describe('monthTotals', () => {
  it('excludes days not started and counts late days as attended', () => {
    const totals = monthTotals([
      { status: 'present', workedMinutes: 420 },
      { status: 'late', workedMinutes: 400 },
      { status: 'absent', workedMinutes: null },
      { status: 'on-leave', workedMinutes: null },
      { status: 'scheduled', workedMinutes: null },
    ]);
    expect(totals).toMatchObject({ workingDays: 4, present: 2, late: 1, absent: 1, onLeave: 1, averageMinutes: 410 });
  });
});
