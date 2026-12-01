import type { Compensation, LineItem, Payslip, PayslipSummary } from '@/features/payroll/types';
import { fullName } from '@/features/profile/profileMock';
import type { MyProfile } from '@/features/profile/types';
import { ApiError } from '@/services/api/types';
import { addMonths, parseLocal, toDate, todayIso } from '@/utils/date';

/*
 * SIMULATED, ENTIRELY FICTIONAL payroll. Amounts are invented examples (integer fils), not anyone's salary and not a
 * policy; no payment is ever made. Totals are the sums of the lines (Admin Portal rule).
 */

const line = (code: string, en: string, ar: string, amount: number): LineItem => ({ code, name: { en, ar }, amount });
const sum = (items: LineItem[]) => items.reduce((total, item) => total + item.amount, 0);

/** How many past monthly payslips exist. */
const MONTHS = 6;

function items(employee: MyProfile) {
  // A fictional basic salary that differs per person.
  const basic = 900_000 + Number(employee.id.slice(4)) * 2_000;
  return {
    earnings: [
      line('BASIC', 'Basic salary (example)', 'الراتب الأساسي (مثال)', basic),
      line('HOUSING', 'Housing allowance (example)', 'بدل السكن (مثال)', 150_000),
      line('TRANSPORT', 'Transport allowance (example)', 'بدل المواصلات (مثال)', 60_000),
    ],
    deductionItems: [line('SAVINGS', 'Staff savings plan (example)', 'صندوق ادخار الموظفين (مثال)', 45_500)],
  };
}

export function compensationOf(employee: MyProfile): Compensation {
  const { earnings, deductionItems } = items(employee);
  const gross = sum(earnings);
  const deductions = sum(deductionItems);
  return { currency: 'JOD', effectiveFrom: employee.hireDate, earnings, deductionItems, gross, deductions, net: gross - deductions };
}

/** The payslip of a finished month. */
function payslip(employee: MyProfile, month: string, today: string): Payslip {
  const { currency, earnings, deductionItems, gross, deductions, net } = compensationOf(employee);
  const end = parseLocal(`${addMonths(month, 1)}-01`);
  end.setDate(0);
  const paymentDate = `${month}-28`;
  return {
    id: `ps-${employee.id}-${month}`,
    number: `PS-${month}-${employee.employeeNumber}`,
    employeeId: employee.id,
    employeeName: fullName(employee),
    employeeNumber: employee.employeeNumber,
    company: { en: 'Datahub Analytics (fictional data)', ar: 'داتا هب أناليتكس (بيانات وهمية)' },
    periodStart: `${month}-01`,
    periodEnd: toDate(end.getTime()),
    paymentDate,
    currency,
    gross,
    deductions,
    net,
    paymentStatus: paymentDate <= today ? 'paid' : 'approved',
    earnings,
    deductionItems,
  };
}

/** Newest first; only months after the employee was hired. */
function payslipsOf(employee: MyProfile, now: number): Payslip[] {
  const today = todayIso(now);
  return Array.from({ length: MONTHS }, (_, i) => addMonths(today.slice(0, 7), -(i + 1)))
    .filter((month) => month >= employee.hireDate.slice(0, 7))
    .map((month) => payslip(employee, month, today));
}

export const payslipSummaries = (employee: MyProfile, now: number): PayslipSummary[] =>
  payslipsOf(employee, now).map(({ earnings, deductionItems, company, employeeName, employeeNumber, ...summary }) => summary);

/** Another employee's payslip does not exist for the caller (no existence leak). */
export function payslipOf(employee: MyProfile, id: string, now: number): Payslip {
  const found = payslipsOf(employee, now).find((p) => p.id === id);
  if (!found) throw new ApiError('NOT_FOUND', 'Unknown payslip');
  return found;
}
