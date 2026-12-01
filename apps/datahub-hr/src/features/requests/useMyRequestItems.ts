import type { Localized } from '@datahub/shared-types';
import { useMyCorrections } from '@/features/attendance/useAttendance';
import { useAccess } from '@/features/auth/access';
import type { LeaveStatus } from '@/features/leave/types';
import { useMyLeaveRequests } from '@/features/leave/useLeave';

export type RequestKind = 'leave' | 'attendance';

export interface RequestItem {
  id: string;
  kind: RequestKind;
  /** Leave requests only. */
  leaveType: Localized<string> | null;
  startDate: string;
  endDate: string;
  days: number | null;
  status: LeaveStatus;
  submittedAt: string;
}

const PARAMS = { page: 1, pageSize: 100, sortBy: 'submittedAt', sortDirection: 'desc' } as const;

/**
 * The employee's requests of every kind in one list. The Admin Portal has no document or other service request
 * workflow, so there are two kinds: leave and attendance corrections.
 */
export function useMyRequestItems() {
  const { canUse } = useAccess();
  const withAttendance = canUse('attendance');
  const leave = useMyLeaveRequests(PARAMS);
  const corrections = useMyCorrections(PARAMS, withAttendance);

  const items: RequestItem[] = [
    ...(leave.data?.items ?? []).map((r): RequestItem => ({ ...r, kind: 'leave', leaveType: r.leaveType.name })),
    ...(corrections.data?.items ?? []).map(
      (c): RequestItem => ({ ...c, kind: 'attendance', leaveType: null, startDate: c.date, endDate: c.date, days: null }),
    ),
  ].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  return {
    items,
    isPending: leave.isPending || (withAttendance && corrections.isPending),
    error: items.length === 0 ? (leave.error ?? corrections.error) : null,
    retry: () => {
      void leave.refetch();
      if (withAttendance) void corrections.refetch();
    },
  };
}
