import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/states';
import type { LeaveBalance } from '@/features/leave/types';
import { useMyLeaveBalances } from '@/features/leave/useLeave';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing } from '@/theme/tokens';

function BalanceCard({ balance }: { balance: LeaveBalance }) {
  const { t, pick, format } = useI18n();
  const { leaveType, allocated, used, pending, remaining } = balance;
  return (
    <Card accessible style={styles.card}>
      <AppText variant="label" numberOfLines={2}>
        {pick(leaveType.name)}
      </AppText>
      <View style={styles.figure}>
        <AppText variant="display" color="primary">
          {remaining === null ? '∞' : format.number(remaining)}
        </AppText>
        <AppText variant="footnote" color="textSecondary">
          {remaining === null ? t.leave.noLimit : t.leave.remaining}
        </AppText>
      </View>
      {allocated ? <ProgressBar value={(allocated - used - pending) / allocated} /> : null}
      <AppText variant="caption" color="textSecondary">
        {allocated === null ? '' : t.leave.usedOf(format.number(used), format.number(allocated))}
      </AppText>
      <AppText variant="caption" color={pending > 0 ? 'warning' : 'textMuted'}>
        {t.leave.pendingAmount(format.number(pending))}
      </AppText>
    </Card>
  );
}

export function LeaveBalances() {
  const { t } = useI18n();
  const balances = useMyLeaveBalances(new Date().getFullYear());
  return (
    <Section title={t.leave.balances}>
      <QueryBoundary query={balances}>
        {(items) =>
          items.length === 0 ? (
            <Card>
              <EmptyState icon="leave" message={t.leave.noBalances} />
            </Card>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
              {items.map((balance) => (
                <BalanceCard key={balance.leaveType.id} balance={balance} />
              ))}
            </ScrollView>
          )
        }
      </QueryBoundary>
    </Section>
  );
}

const styles = StyleSheet.create({
  // Room for the card shadow inside the scroll view.
  list: { gap: spacing.sm, paddingVertical: 2 },
  card: { width: 164, gap: spacing.xxs },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xxs },
});
