import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { teamApi } from '@/features/team/teamApi';
import type { ApprovalView, Decision } from '@/features/team/types';
import type { ListParams } from '@/services/api/types';

export const useTeamAttendance = (enabled: boolean) =>
  useQuery({ queryKey: ['team', 'attendance'], queryFn: ({ signal }) => teamApi.getAttendance({ signal }), enabled });

export const useTeamLeave = (enabled: boolean) =>
  useQuery({ queryKey: ['team', 'leave'], queryFn: ({ signal }) => teamApi.getLeave({ signal }), enabled });

export const useApprovals = (view: ApprovalView, params: ListParams) =>
  useQuery({
    queryKey: ['team', 'approvals', view, params],
    queryFn: ({ signal }) => teamApi.getApprovals(view, params, { signal }),
  });

export const useApproval = (id: string) =>
  useQuery({ queryKey: ['team', 'approval', id], queryFn: ({ signal }) => teamApi.getApproval(id, { signal }) });

/** A decision changes the team's figures, the requester's leave and attendance, and notifications. */
export function useDecision(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ decision, comment }: { decision: Decision; comment: string }) => teamApi.decide(id, decision, comment),
    onSuccess: () =>
      Promise.all(
        ['team', 'leave', 'attendance', 'notifications'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      ),
  });
}
