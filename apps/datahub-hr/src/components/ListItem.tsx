import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { colors, layout, spacing } from '@/theme/tokens';

export interface ListItemProps {
  title: string;
  subtitle?: string;
  /** Third, muted line. */
  meta?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Makes the row pressable and shows a direction-aware chevron. */
  onPress?: () => void;
  accessibilityLabel?: string;
  divider?: boolean;
}

export function ListItem({ title, subtitle, meta, leading, trailing, onPress, accessibilityLabel, divider }: ListItemProps) {
  const content = (
    <>
      {leading}
      <View style={styles.text}>
        <AppText variant="label">{title}</AppText>
        {subtitle ? (
          <AppText variant="footnote" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
        {meta ? (
          <AppText variant="caption" color="textMuted">
            {meta}
          </AppText>
        ) : null}
      </View>
      {trailing}
      {onPress ? <Icon name="forward" size={18} color="textMuted" /> : null}
    </>
  );
  const style = [styles.row, divider && styles.divider];
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={accessibilityLabel} style={style}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: layout.touchTarget, paddingVertical: spacing.sm },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  text: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
});
