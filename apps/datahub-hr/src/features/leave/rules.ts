import type { PublicHoliday } from '@/features/holidays/types';
import { addDays } from '@/utils/date';

/* Pure leave rules, the same as the Admin Portal's (`modules/leave/utils/rules.ts`). Used by the simulated backend. */

export interface AllocationRule {
  /** `null` = no annual allocation. */
  annualAllocation: number | null;
  seniorityYears: number;
  seniorityExtraDays: number;
  prorateFirstYear: boolean;
}

/**
 * Annual allocation for an employee in `year`: base days + seniority bonus (years of service reached during the year),
 * pro-rated by remaining months for employees hired during the year; 0 when hired later; `null` = no limit.
 */
export function allocationFor(rule: AllocationRule, hireDate: string, year: number): number | null {
  if (rule.annualAllocation === null) return null;
  const hireYear = Number(hireDate.slice(0, 4));
  if (hireYear > year) return 0;
  const senior = rule.seniorityYears > 0 && year - hireYear >= rule.seniorityYears;
  const days = rule.annualAllocation + (senior ? rule.seniorityExtraDays : 0);
  if (!rule.prorateFirstYear || hireYear !== year) return days;
  const monthsLeft = 13 - Number(hireDate.slice(5, 7)); // hired in January → 12 months
  return Math.round(((days * monthsLeft) / 12) * 2) / 2; // to the half day
}

/** Leave days: WORKING days in the range, minus public holidays when the leave type excludes them. */
export function countLeaveDays(
  start: string,
  end: string,
  isWorkingDay: (date: string) => boolean,
  excludesPublicHolidays: boolean,
  holidays: readonly PublicHoliday[],
) {
  const countedDates: string[] = [];
  const excludedHolidays: PublicHoliday[] = [];
  for (let date = start; date <= end; date = addDays(date, 1)) {
    if (!isWorkingDay(date)) continue;
    const holiday = holidays.find((h) => h.date === date);
    if (holiday && excludesPublicHolidays) excludedHolidays.push(holiday);
    else countedDates.push(date);
  }
  return { days: countedDates.length, countedDates, excludedHolidays };
}

/** Two date ranges share at least one day. */
export const overlaps = (a: { startDate: string; endDate: string }, b: { startDate: string; endDate: string }) =>
  a.startDate <= b.endDate && b.startDate <= a.endDate;
