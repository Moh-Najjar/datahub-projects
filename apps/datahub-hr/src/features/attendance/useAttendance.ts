import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { attendanceApi } from '@/features/attendance/attendanceApi';
import type { CorrectionInput } from '@/features/attendance/types';
import type { ListParams } from '@/services/api/types';

/** Today's status changes with the clock, so it is asked again every minute while the app is in the foreground. */
const TODAY_REFRESH_MS = 60_000;

export const useMyTodayAttendance = () =>
  useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: ({ signal }) => attendanceApi.getMyToday({ signal }),
    refetchInterval: TODAY_REFRESH_MS,
  });

export const useMyMonthSummary = () =>
  useQuery({ queryKey: ['attendance', 'month'], queryFn: ({ signal }) => attendanceApi.getMyMonthSummary({ signal }) });

export const useMyAttendanceHistory = (month: string) =>
  useQuery({ queryKey: ['attendance', 'history', month], queryFn: ({ signal }) => attendanceApi.getMyHistory(month, { signal }) });

export const useMyAttendanceRecord = (date: string) =>
  useQuery({ queryKey: ['attendance', 'record', date], queryFn: ({ signal }) => attendanceApi.getMyRecord(date, { signal }) });

export const useMyCorrections = (params: ListParams, enabled = true) =>
  useQuery({
    queryKey: ['attendance', 'corrections', params],
    queryFn: ({ signal }) => attendanceApi.getMyCorrections(params, { signal }),
    enabled,
  });

/** Every attendance write refreshes everything about attendance. */
function useAttendanceMutation<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['attendance'] }) });
}

export const usePunch = () =>
  useAttendanceMutation((kind: 'in' | 'out') => (kind === 'in' ? attendanceApi.checkIn() : attendanceApi.checkOut()));

export const useCreateCorrection = () => useAttendanceMutation((input: CorrectionInput) => attendanceApi.createCorrection(input));

export const useCancelCorrection = () => useAttendanceMutation((id: string) => attendanceApi.cancelCorrection(id));
