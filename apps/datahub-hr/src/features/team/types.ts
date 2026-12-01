import type { Localized } from '@datahub/shared-types';
import type { AttendanceStatus, MonthTotals } from '@/features/attendance/types';
import type { LeaveBalance, LeaveRequest } from '@/features/leave/types';
import type { NamedRef, PersonName } from '@/types/common';

/*
 * What a manager (team scope) or HR (organisation scope) sees. Work data only: never personal details. The backend
 * decides the scope from the token's permissions.
 */

export interface TeamMember {
  id: string;
  name: PersonName;
  position: NamedRef;
  department: NamedRef;
}

export interface MemberAttendance extends TeamMember {
  /** `null` = not a working day. */
  today: AttendanceStatus | null;
  month: MonthTotals;
}

export interface TeamAttendance {
  /** Members per status today (working members only). */
  today: Record<AttendanceStatus, number>;
  members: MemberAttendance[];
}

export interface TeamAbsence {
  requestId: string;
  name: Localized<string>;
  leaveType: Localized<string>;
  startDate: string;
  endDate: string;
}

export interface TeamLeave {
  pendingRequests: number;
  onLeaveToday: TeamAbsence[];
  /** Approved leave starting in the next 30 days, soonest first. */
  upcoming: TeamAbsence[];
}

export type ApprovalView = 'pending' | 'history';

export interface ApprovalDetails {
  request: LeaveRequest;
  /** The requester's balance of that leave type (`null` = the type has no limit). */
  balance: LeaveBalance | null;
}

export type Decision = 'approve' | 'reject';
