import { useRouter } from 'expo-router';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { InfoSection } from '@/components/InfoSection';
import { ListItem } from '@/components/ListItem';
import { Notice } from '@/components/Notice';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { formatMoney } from '@/features/payroll/money';
import { useMyCompensation, useMyPayslips } from '@/features/payroll/usePayroll';
import { useRefresh } from '@/hooks/useRefresh';
import { useI18n } from '@/i18n/I18nProvider';

const PARAMS = { page: 1, pageSize: 12, sortBy: 'periodStart', sortDirection: 'desc' } as const;

/** The salary in force and the payment history. */
export function PayslipsScreen() {
  const router = useRouter();
  const { t, pick, format } = useI18n();
  const compensation = useMyCompensation();
  const payslips = useMyPayslips(PARAMS);
  const refresh = useRefresh();
  return (
    <Screen detail title={t.payroll.title} refresh={refresh}>
      <Notice message={t.payroll.fictional} />
      <QueryBoundary query={compensation} loadingLines={5}>
        {(c) => (
          <InfoSection
            title={t.payroll.salary}
            rows={[
              ...[...c.earnings, ...c.deductionItems].map((item) => ({
                label: pick(item.name),
                value: formatMoney(c.deductionItems.includes(item) ? -item.amount : item.amount, c.currency),
              })),
              { label: t.payroll.net, value: formatMoney(c.net, c.currency) },
            ]}
          />
        )}
      </QueryBoundary>
      <Section title={t.payroll.history}>
        <Card list>
          <QueryBoundary query={payslips} loadingLines={5}>
            {({ items }) =>
              items.length === 0 ? (
                <EmptyState icon="payroll" message={t.payroll.empty} />
              ) : (
                items.map((p, index) => (
                  <ListItem
                    key={p.id}
                    divider={index > 0}
                    leading={<IconTile icon="payroll" />}
                    title={format.date(p.periodStart, { month: 'long', year: 'numeric' })}
                    subtitle={formatMoney(p.net, p.currency)}
                    trailing={<StatusChip label={t.payroll.status[p.paymentStatus]} tone={p.paymentStatus === 'paid' ? 'success' : 'info'} />}
                    onPress={() => router.push({ pathname: '/payslips/[id]', params: { id: p.id } })}
                  />
                ))
              )
            }
          </QueryBoundary>
        </Card>
      </Section>
    </Screen>
  );
}
