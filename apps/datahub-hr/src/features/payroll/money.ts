import type { Currency, Minor } from '@/features/payroll/types';

/** Minor-unit digits per currency (ISO 4217): JOD has 3 (fils), the others 2. */
const DIGITS: Record<Currency, number> = { JOD: 3, USD: 2, SAR: 2, AED: 2 };

/** `JOD 1,250.500` from integer minor units, without any floating-point step. Latin digits in both languages. */
export function formatMoney(amount: Minor, currency: Currency): string {
  const digits = DIGITS[currency];
  const text = String(Math.abs(amount)).padStart(digits + 1, '0');
  const whole = text.slice(0, -digits).replace(/\B(?=(\d{3})+$)/g, ',');
  // The isolates keep the amount left-to-right inside right-to-left text.
  return `⁦${amount < 0 ? '-' : ''}${currency} ${whole}.${text.slice(-digits)}⁩`;
}
