import type { Localized } from '@datahub/shared-types';

/* The employee's own payroll, in the Admin Portal's shapes (drafts of the future HR backend). */

export type Currency = 'JOD' | 'USD' | 'SAR' | 'AED';

/** An amount as an INTEGER in the currency's minor unit (JOD: fils). Never a floating-point amount. */
export type Minor = number;

export interface LineItem {
  code: string;
  name: Localized<string>;
  amount: Minor;
}

export interface PayslipSummary {
  id: string;
  /** e.g. PS-2026-10-EMP-0025 */
  number: string;
  employeeId: string;
  periodStart: string;
  periodEnd: string;
  paymentDate: string;
  currency: Currency;
  gross: Minor;
  deductions: Minor;
  net: Minor;
  /** Only approved and paid runs produce payslips; payment is recorded, not performed. */
  paymentStatus: 'approved' | 'paid';
}

export interface Payslip extends PayslipSummary {
  employeeName: Localized<string>;
  employeeNumber: string;
  company: Localized<string>;
  earnings: LineItem[];
  deductionItems: LineItem[];
}

/** The salary in force: basic pay and recurring items. */
export interface Compensation {
  currency: Currency;
  effectiveFrom: string;
  earnings: LineItem[];
  deductionItems: LineItem[];
  gross: Minor;
  deductions: Minor;
  net: Minor;
}
