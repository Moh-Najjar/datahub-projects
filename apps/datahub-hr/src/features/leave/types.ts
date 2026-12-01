import type { Localized } from '@datahub/shared-types';
import type { NamedRef } from '@/types/common';

/* The employee's and approver's view of the Admin Portal's leave contracts (drafts of the future HR backend). */

export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export type LeaveTypeRef = NamedRef & { code: string; paid: boolean };

/** A leave type the employee may request, with the rules the form needs to show. */
export interface LeaveTypeOption extends LeaveTypeRef {
  requiresDocument: boolean;
  requiresApproval: boolean;
  /** `null` = no limit on one request. */
  maxConsecutiveDays: number | null;
}

/** File metadata only — the file itself is NOT uploaded or stored anywhere. */
export interface LeaveDocument {
  fileName: string;
  sizeBytes: number;
}

export type LeaveAction = 'submitted' | 'approved' | 'rejected' | 'cancelled';

export interface LeaveHistoryEntry {
  at: string;
  action: LeaveAction;
  /** `null` = the system (leave types that need no approval). */
  by: Localized<string> | null;
  note: string;
}

export interface LeaveRequest {
  id: string;
  /** e.g. LR-2026-0042 */
  number: string;
  employeeId: string;
  employeeName: Localized<string>;
  leaveType: LeaveTypeRef;
  startDate: string;
  endDate: string;
  /** Working days of the employee's schedule, minus excluded public holidays. Counted by the backend. */
  days: number;
  /** Returned only to the requester and to whoever may decide the request. */
  reason: string | null;
  document: LeaveDocument | null;
  status: LeaveStatus;
  submittedAt: string;
  rejectionReason: string | null;
  history: LeaveHistoryEntry[];
  /** What the caller may do with it now (computed by the backend). */
  can: { cancel: boolean; decide: boolean };
}

export interface LeaveBalance {
  employeeId: string;
  leaveType: LeaveTypeRef;
  year: number;
  /** `null` = no annual allocation (no limit). */
  allocated: number | null;
  used: number;
  /** Reserved by pending requests. */
  pending: number;
  /** allocated − used − pending (`null` when there is no allocation). Computed by the backend. */
  remaining: number | null;
}

export interface LeaveRequestFilters {
  status: LeaveStatus;
}

export interface LeaveRequestInput {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  reason: string;
  document: LeaveDocument | null;
}

/** Preview before submitting: the days that would be counted and the resulting balance. */
export interface LeaveQuote {
  days: number;
  excludedHolidays: { date: string; name: Localized<string> }[];
  balance: LeaveBalance | null;
  /** Remaining after this request (`null` = no limit). */
  remainingAfter: number | null;
}
