import type { PublicHoliday } from '@/features/holidays/types';

/*
 * SIMULATED holiday calendar — the demo calendar of the Admin Portal's System Settings (examples, not an official
 * calendar). The future HR backend owns it.
 */
export const HOLIDAYS: readonly PublicHoliday[] = [
  { date: '2026-01-01', name: { en: "New Year's Day", ar: 'رأس السنة الميلادية' } },
  { date: '2026-05-01', name: { en: 'Labour Day', ar: 'عيد العمال' } },
  { date: '2026-11-26', name: { en: 'Company Day (example)', ar: 'يوم الشركة (مثال)' } },
  { date: '2026-12-31', name: { en: 'Year-End Closure (example)', ar: 'إغلاق نهاية العام (مثال)' } },
  { date: '2027-01-01', name: { en: "New Year's Day", ar: 'رأس السنة الميلادية' } },
];

export const upcomingHolidays = (today: string, limit: number): PublicHoliday[] =>
  HOLIDAYS.filter((h) => h.date >= today).slice(0, limit);
