import type { AllocationRule } from '@/features/leave/rules';
import type { LeaveTypeOption } from '@/features/leave/types';
import type { Gender } from '@/features/profile/types';

/*
 * The Admin Portal's EXAMPLE leave configuration (`modules/leave/mock/seed.ts`) — configurable examples for the demo,
 * not an official policy.
 */

export interface LeaveTypeRow extends LeaveTypeOption, AllocationRule {
  eligibility: 'all' | Gender;
  excludesPublicHolidays: boolean;
}

type Row = [
  id: string, code: string, en: string, ar: string, paid: boolean, allocation: number | null, maxDays: number,
  approval: boolean, document: boolean, excludesHolidays: boolean, eligibility?: Gender,
];

const ROWS: Row[] = [
  ['lt-01', 'ANNUAL', 'Annual Leave', 'الإجازة السنوية', true, 14, 21, true, false, true],
  ['lt-02', 'SICK', 'Sick Leave', 'الإجازة المرضية', true, 14, 14, true, true, true],
  ['lt-03', 'UNPAID', 'Unpaid Leave', 'إجازة بدون راتب', false, null, 30, true, false, false],
  ['lt-04', 'MATERN', 'Maternity Leave', 'إجازة الأمومة', true, 70, 70, true, true, false, 'female'],
  ['lt-05', 'PATERN', 'Paternity Leave', 'إجازة الأبوة', true, 3, 3, true, false, false, 'male'],
  ['lt-06', 'BEREAV', 'Bereavement Leave', 'إجازة الوفاة', true, 3, 3, false, false, false],
  ['lt-07', 'EMERG', 'Emergency Leave', 'إجازة طارئة', true, 3, 2, true, false, true],
  ['lt-08', 'OTHER', 'Other Leave', 'إجازة أخرى', false, null, 10, true, true, false],
];

export const LEAVE_TYPES: readonly LeaveTypeRow[] = ROWS.map(
  ([id, code, en, ar, paid, annualAllocation, maxConsecutiveDays, requiresApproval, requiresDocument, excludesPublicHolidays, eligibility]) => ({
    id,
    code,
    name: { en, ar },
    paid,
    annualAllocation,
    maxConsecutiveDays,
    requiresApproval,
    requiresDocument,
    excludesPublicHolidays,
    eligibility: eligibility ?? 'all',
    // Only annual leave has a seniority bonus and first-year pro-rating.
    seniorityYears: code === 'ANNUAL' ? 5 : 0,
    seniorityExtraDays: code === 'ANNUAL' ? 7 : 0,
    prorateFirstYear: code === 'ANNUAL',
  }),
);

export const leaveType = (id: string) => LEAVE_TYPES.find((t) => t.id === id);
