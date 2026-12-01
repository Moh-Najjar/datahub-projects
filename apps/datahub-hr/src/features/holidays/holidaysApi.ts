import { upcomingHolidays } from '@/features/holidays/holidaysMock';
import type { PublicHoliday } from '@/features/holidays/types';
import { mockRequest, type RequestOptions } from '@/services/api/mock/mockRequest';
import { todayIso } from '@/utils/date';

export const holidaysApi = {
  /** Holidays from today onwards, soonest first. */
  getUpcoming: (limit: number, options?: RequestOptions): Promise<PublicHoliday[]> =>
    mockRequest(() => upcomingHolidays(todayIso(), limit), options),
};
