import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius, shadows, spacing } from '@/theme/tokens';

export interface CardProps extends ViewProps {
  /** For cards holding list rows, which bring their own vertical padding. */
  list?: boolean;
}

export function Card({ list, style, ...props }: CardProps) {
  return <View {...props} style={[styles.card, list && styles.list, style]} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.card,
  },
  list: { paddingVertical: spacing.xxs },
});
