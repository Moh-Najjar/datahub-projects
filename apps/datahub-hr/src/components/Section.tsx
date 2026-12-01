import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { StatusChip } from '@/components/StatusChip';
import { layout, spacing } from '@/theme/tokens';

export interface SectionProps {
  title: string;
  /** Total number of items, shown beside the heading. */
  count?: string;
  /** Optional link at the end of the heading. */
  action?: { label: string; onPress: () => void };
  children: ReactNode;
}

export function Section({ title, count, action, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.title}>
          <AppText variant="heading" accessibilityRole="header" style={styles.shrink}>
            {title}
          </AppText>
          {count ? <StatusChip label={count} tone="neutral" /> : null}
        </View>
        {action ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${action.label}: ${title}`}
            onPress={action.onPress}
            style={styles.action}>
            <AppText variant="label" color="primary">
              {action.label}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 32, gap: spacing.sm },
  title: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  shrink: { flexShrink: 1 },
  // A 48-point target without pushing the heading apart.
  action: { minHeight: layout.touchTarget, minWidth: layout.touchTarget, marginVertical: -spacing.xs, justifyContent: 'center', alignItems: 'flex-end' },
});
