import { Pressable, StyleSheet } from 'react-native';
import { AppText } from '@/components/AppText';
import { colors, layout, radius, spacing, type ColorName } from '@/theme/tokens';

type Variant = 'primary' | 'secondary' | 'danger';

const TEXT: Record<Variant, ColorName> = { primary: 'onPrimary', secondary: 'primaryDark', danger: 'error' };

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  /** While an action runs: visible but not pressable. */
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', disabled = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles[variant], (pressed || disabled) && styles.dimmed]}>
      <AppText variant="label" color={TEXT[variant]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.touchTarget,
    minWidth: layout.touchTarget,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primarySoft },
  danger: { backgroundColor: colors.errorSoft },
  dimmed: { opacity: 0.6 },
});
