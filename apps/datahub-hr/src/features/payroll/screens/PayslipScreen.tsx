import { useMutation } from '@tanstack/react-query';
import * as Print from 'expo-print';
import { useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { InfoSection } from '@/components/InfoSection';
import { Notice } from '@/components/Notice';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { formatMoney } from '@/features/payroll/money';
import { payslipHtml } from '@/features/payroll/payslipHtml';
import type { LineItem, Payslip } from '@/features/payroll/types';
import { useMyPayslip } from '@/features/payroll/usePayroll';
import { useI18n } from '@/i18n/I18nProvider';

function Details({ payslip }: { payslip: Payslip }) {
  const i18n = useI18n();
  const { t, pick, format } = i18n;
  const money = (amount: number) => formatMoney(amount, payslip.currency);
  const rows = (items: LineItem[]) => items.map((item) => ({ label: pick(item.name), value: money(item.amount) }));
  // The system dialog prints or saves a PDF; the app writes no file of its own. Closing it is not an error to report.
  const print = useMutation({ mutationFn: () => Print.printAsync({ html: payslipHtml(payslip, i18n) }) });

  return (
    <>
      <InfoSection
        title={format.date(payslip.periodStart, { month: 'long', year: 'numeric' })}
        rows={[
          { label: t.payroll.net, value: money(payslip.net) },
          { label: t.payroll.number, value: payslip.number, ltr: true },
          { label: t.payroll.period, value: `${format.date(payslip.periodStart)} – ${format.date(payslip.periodEnd)}` },
          { label: t.payroll.paymentDate, value: format.date(payslip.paymentDate) },
          { label: t.payroll.paymentStatus, value: t.payroll.status[payslip.paymentStatus] },
        ]}
      />
      <InfoSection title={t.payroll.earnings} rows={[...rows(payslip.earnings), { label: t.payroll.gross, value: money(payslip.gross) }]} />
      <InfoSection
        title={t.payroll.deductions}
        rows={[...rows(payslip.deductionItems), { label: t.payroll.totalDeductions, value: money(payslip.deductions) }]}
      />
      <Button label={t.payroll.print} disabled={print.isPending} onPress={() => print.mutate()} />
      {print.isError ? <Notice tone="error" message={t.payroll.printFailed} /> : null}
      <Notice message={t.payroll.fictional} />
    </>
  );
}

export function PayslipScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const payslip = useMyPayslip(id);
  return (
    <Screen detail title={t.payroll.payslip}>
      <QueryBoundary query={payslip} loadingLines={6}>
        {(data) => <Details payslip={data} />}
      </QueryBoundary>
    </Screen>
  );
}
