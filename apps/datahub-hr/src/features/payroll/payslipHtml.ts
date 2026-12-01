import type { I18n } from '@/i18n/I18nProvider';
import { formatMoney } from '@/features/payroll/money';
import type { LineItem, Payslip } from '@/features/payroll/types';

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The printable payslip handed to the system print dialog. Every value is escaped. */
export function payslipHtml(payslip: Payslip, { t, pick, format, locale }: Pick<I18n, 't' | 'pick' | 'format' | 'locale'>): string {
  const row = (label: string, value: string, strong = false) =>
    `<tr${strong ? ' class="total"' : ''}><td>${escape(label)}</td><td class="value">${escape(value)}</td></tr>`;
  const table = (title: string, items: LineItem[], totalLabel: string, total: number) =>
    `<h2>${escape(title)}</h2><table>${items.map((i) => row(pick(i.name), formatMoney(i.amount, payslip.currency))).join('')}${row(totalLabel, formatMoney(total, payslip.currency), true)}</table>`;
  const p = t.payroll;
  return `<!doctype html><html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
body{font-family:sans-serif;color:#141b26;padding:24px}h1{color:#5b21b6;margin:0 0 4px}h2{font-size:15px;margin:24px 0 8px}
table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #e2e2ec}.value{text-align:end}.total td{font-weight:bold}
.note{margin-top:32px;font-size:12px;color:#667386}</style></head><body>
<h1>${escape(p.payslip)}</h1><div>${escape(pick(payslip.company))}</div>
<h2>${escape(pick(payslip.employeeName))}</h2><table>
${row(t.profile.fields.employeeNumber, payslip.employeeNumber)}${row(p.number, payslip.number)}
${row(p.period, `${format.date(payslip.periodStart)} – ${format.date(payslip.periodEnd)}`)}${row(p.paymentDate, format.date(payslip.paymentDate))}</table>
${table(p.earnings, payslip.earnings, p.gross, payslip.gross)}
${table(p.deductions, payslip.deductionItems, p.totalDeductions, payslip.deductions)}
<table>${row(p.net, formatMoney(payslip.net, payslip.currency), true)}</table>
<div class="note">${escape(p.fictional)}</div></body></html>`;
}
