import type { Tone } from '@/components/StatusChip';
import type { AttendanceStatus, CorrectionStatus } from '@/features/attendance/types';

export const ATTENDANCE_TONE: Record<AttendanceStatus, Tone> = {
  present: 'success',
  late: 'warning',
  absent: 'error',
  'on-leave': 'info',
  'half-day': 'warning',
  incomplete: 'warning',
  scheduled: 'neutral',
};

export const CORRECTION_TONE: Record<CorrectionStatus, Tone> = { pending: 'warning', cancelled: 'neutral' };
