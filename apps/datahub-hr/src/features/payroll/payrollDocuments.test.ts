import { documentsApi } from '@/features/documents/documentsApi';
import { formatMoney } from '@/features/payroll/money';
import { payrollApi } from '@/features/payroll/payrollApi';
import { payslipHtml } from '@/features/payroll/payslipHtml';
import { createFormatters } from '@/i18n/format';
import { getMessages } from '@/i18n/messages';
import { MANAGER, requestAs } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* Payslips and documents of the signed-in employee only, on Tuesday 24 November 2026. */
const own = { permission: ['hr.payroll.view.own', 'hr.documents.view.own'] };
const params = { page: 1, pageSize: 50 };

beforeEach(() => {
  freezeDate('2026-11-24T10:00:00');
  requestAs(own);
});
afterEach(() => jest.useRealTimers());

describe('payroll', () => {
  it('formats integer minor units exactly', () => {
    expect(formatMoney(1_250_500, 'JOD').replace(/[⁦⁩]/g, '')).toBe('JOD 1,250.500');
    expect(formatMoney(5, 'JOD')).toContain('JOD 0.005');
    expect(formatMoney(-199, 'USD')).toContain('-USD 1.99');
  });

  it('lists finished months, with totals that equal their lines', async () => {
    const { items } = await payrollApi.getMyPayslips(params);
    expect(items).toHaveLength(6);
    expect(items[0]).toMatchObject({ periodStart: '2026-10-01', periodEnd: '2026-10-31', paymentStatus: 'paid' });
    const slip = await payrollApi.getMyPayslip(items[0]!.id);
    const sum = (lines: { amount: number }[]) => lines.reduce((s, l) => s + l.amount, 0);
    expect(slip.gross).toBe(sum(slip.earnings));
    expect(slip.net).toBe(slip.gross - sum(slip.deductionItems));
  });

  it('never returns someone else’s payslip, and needs the permission', async () => {
    const { items } = await payrollApi.getMyPayslips(params);
    requestAs({ ...own, sub: MANAGER, role: 'department-manager' });
    await expect(payrollApi.getMyPayslip(items[0]!.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    requestAs({ permission: [] });
    await expect(payrollApi.getMyCompensation()).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('prints an escaped payslip in the reading direction', async () => {
    const { items } = await payrollApi.getMyPayslips(params);
    const slip = await payrollApi.getMyPayslip(items[0]!.id);
    const html = payslipHtml(
      { ...slip, employeeName: { en: '<b>x</b>', ar: 'x' } },
      { t: getMessages('en'), pick: (v) => v.en, format: createFormatters('en'), locale: 'en' },
    );
    expect(html).toContain('dir="ltr"');
    expect(html).not.toContain('<b>x</b>');
    expect(html).toContain('&#60;b&#62;');
  });
});

describe('documents', () => {
  it('derives expiry from the date', async () => {
    const { items } = await documentsApi.getMyDocuments(params);
    expect(items.map((d) => d.expiryStatus)).toEqual(['no-expiry', 'expiring-soon', 'valid', 'no-expiry', 'expired']);
    expect(items.at(-1)!.status).toBe('expired');
    expect(items.every((d) => d.files.every((f) => !f.downloadAvailable))).toBe(true);
  });

  it('never returns someone else’s document', async () => {
    const { items } = await documentsApi.getMyDocuments(params);
    requestAs({ ...own, sub: MANAGER, role: 'department-manager' });
    await expect(documentsApi.getMyDocument(items[0]!.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});
