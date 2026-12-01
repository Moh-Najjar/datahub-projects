import type { Shift } from '@/features/attendance/types';
import { weekday } from '@/utils/date';

/** SIMULATED shift of the demo employee — the Admin Portal's "Morning Shift", worked Sunday to Thursday. */
export const MY_SHIFT: Shift = {
  id: 'shf-01',
  code: 'SHF-MOR',
  name: { en: 'Morning Shift', ar: 'الوردية الصباحية' },
  startTime: '08:00',
  endTime: '16:00',
  breakMinutes: 60,
  graceMinutes: 10,
  workDays: [0, 1, 2, 3, 4],
};

export const isWorkingDay = (date: string) => MY_SHIFT.workDays.includes(weekday(date));
