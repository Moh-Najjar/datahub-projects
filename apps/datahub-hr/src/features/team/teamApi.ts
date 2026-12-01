import type { LeaveRequest } from '@/features/leave/types';
import { approvalDetails, approvalRows, decide, teamAttendance, teamLeave } from '@/features/team/teamMock';
import type { ApprovalDetails, ApprovalView, Decision, TeamAttendance, TeamLeave } from '@/features/team/types';
import { queryCollection } from '@/services/api/mock/collection';
import { mockRequest, type RequestOptions } from '@/services/api/mock/mockRequest';
import type { ListParams, Paginated } from '@/services/api/types';
import { FEATURE_PERMISSIONS } from '@/services/auth/features';

const approve = FEATURE_PERMISSIONS.approvals;

export const teamApi = {
  getAttendance: (options?: RequestOptions): Promise<TeamAttendance> =>
    mockRequest((c) => teamAttendance(c, Date.now()), { ...options, requires: FEATURE_PERMISSIONS.teamAttendance }),

  getLeave: (options?: RequestOptions): Promise<TeamLeave> =>
    mockRequest((c) => teamLeave(c, Date.now()), { ...options, requires: FEATURE_PERMISSIONS.teamLeave }),

  getApprovals: (view: ApprovalView, params: ListParams, options?: RequestOptions): Promise<Paginated<LeaveRequest>> =>
    mockRequest((c) => queryCollection(approvalRows(c, view), params), { ...options, requires: approve }),

  getApproval: (id: string, options?: RequestOptions): Promise<ApprovalDetails> =>
    mockRequest((c) => approvalDetails(c, id), { ...options, requires: approve }),

  decide: (id: string, decision: Decision, comment: string): Promise<LeaveRequest> =>
    mockRequest((c) => decide(c, id, decision, comment, Date.now()), { requires: approve }),
};
