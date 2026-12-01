import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { leaveApi } from '@/features/leave/leaveApi';
import type { LeaveRequestFilters, LeaveRequestInput } from '@/features/leave/types';
import type { ListParams } from '@/services/api/types';

export const useMyLeaveBalances = (year: number) =>
  useQuery({ queryKey: ['leave', 'balances', year], queryFn: ({ signal }) => leaveApi.getMyBalances(year, { signal }) });

export const useMyLeaveTypes = () =>
  useQuery({ queryKey: ['leave', 'types'], queryFn: ({ signal }) => leaveApi.getMyTypes({ signal }) });

export const useMyLeaveRequests = (params: ListParams<LeaveRequestFilters>, enabled = true) =>
  useQuery({ queryKey: ['leave', 'requests', params], queryFn: ({ signal }) => leaveApi.getMyRequests(params, { signal }), enabled });

export const useMyLeaveRequest = (id: string) =>
  useQuery({ queryKey: ['leave', 'request', id], queryFn: ({ signal }) => leaveApi.getMyRequest(id, { signal }) });

/** The live preview of a request; refused input comes back as a validation error. */
export const useLeaveQuote = (input: LeaveRequestInput, enabled: boolean) =>
  useQuery({ queryKey: ['leave', 'quote', input], queryFn: ({ signal }) => leaveApi.getQuote(input, { signal }), enabled });

/** Leave writes also change attendance (approved leave shows there). */
function useLeaveMutation<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(['leave', 'attendance'].map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  });
}

export const useCreateLeaveRequest = () => useLeaveMutation((input: LeaveRequestInput) => leaveApi.createRequest(input));

export const useCancelLeaveRequest = () => useLeaveMutation((id: string) => leaveApi.cancelRequest(id));
