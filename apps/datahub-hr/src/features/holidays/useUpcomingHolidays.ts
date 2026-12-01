import { useQuery } from '@tanstack/react-query';
import { holidaysApi } from '@/features/holidays/holidaysApi';

export const useUpcomingHolidays = (limit = 3) =>
  useQuery({ queryKey: ['holidays', 'upcoming', limit], queryFn: ({ signal }) => holidaysApi.getUpcoming(limit, { signal }) });
