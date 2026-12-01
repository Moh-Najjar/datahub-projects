import { balancesFor, cancelRequest, createRequest, quote, toRequest, typeOptions } from '@/features/leave/leaveMock';
import { leaveRows } from '@/features/leave/leaveStore';
import type {
  LeaveBalance,
  LeaveQuote,
  LeaveRequest,
  LeaveRequestFilters,
  LeaveRequestInput,
  LeaveTypeOption,
} from '@/features/leave/types';
import { employeeOf } from '@/features/profile/profileMock';
import { queryCollection } from '@/services/api/mock/collection';
import { mockRequest, type Caller, type RequestOptions } from '@/services/api/mock/mockRequest';
import { ApiError, type ListParams, type Paginated } from '@/services/api/types';
import { FEATURE_PERMISSIONS } from '@/services/auth/features';

const requires = FEATURE_PERMISSIONS.leave;
const submit = FEATURE_PERMISSIONS.requestLeave;
const me = (caller: Caller) => employeeOf(caller.userId);

function ownRequests(caller: Caller) {
  const { id } = me(caller);
  return leaveRows()
    .all()
    .filter((r) => r.employeeId === id)
    .map((r) => toRequest(r, { own: true, decider: false }));
}

export const leaveApi = {
  getMyBalances: (year: number, options?: RequestOptions): Promise<LeaveBalance[]> =>
    mockRequest((c) => balancesFor(me(c), year), { ...options, requires }),

  getMyTypes: (options?: RequestOptions): Promise<LeaveTypeOption[]> =>
    mockRequest((c) => typeOptions(me(c)), { ...options, requires }),

  getMyRequests: (params: ListParams<LeaveRequestFilters>, options?: RequestOptions): Promise<Paginated<LeaveRequest>> =>
    mockRequest((c) => queryCollection(ownRequests(c), params), { ...options, requires }),

  getMyRequest: (id: string, options?: RequestOptions): Promise<LeaveRequest> =>
    mockRequest(
      (c) => {
        const request = ownRequests(c).find((r) => r.id === id);
        if (!request) throw new ApiError('NOT_FOUND', 'Unknown request');
        return request;
      },
      { ...options, requires },
    ),

  getQuote: (input: LeaveRequestInput, options?: RequestOptions): Promise<LeaveQuote> =>
    mockRequest((c) => quote(me(c), input, Date.now()), { ...options, requires: submit }),

  createRequest: (input: LeaveRequestInput): Promise<LeaveRequest> =>
    mockRequest((c) => createRequest(me(c), input, Date.now()), { requires: submit }),

  cancelRequest: (id: string): Promise<LeaveRequest> => mockRequest((c) => cancelRequest(me(c), id, Date.now()), { requires }),
};
