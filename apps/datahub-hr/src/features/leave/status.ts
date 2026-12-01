import type { Tone } from '@/components/StatusChip';
import type { LeaveStatus } from '@/features/leave/types';

export const LEAVE_TONE: Record<LeaveStatus, Tone> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
  cancelled: 'neutral',
};
