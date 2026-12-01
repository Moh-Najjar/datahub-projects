import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { AppText } from '@/components/AppText';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, layout, radius, spacing } from '@/theme/tokens';
import { fontFamilies } from '@/theme/typography';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Why the value was refused. */
  error?: string;
  hint?: string;
}

export function TextField({ label, error, hint, multiline, ...props }: TextFieldProps) {
  const { locale, isRtl } = useI18n();
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        {...props}
        style={[
          styles.input,
          { fontFamily: fontFamilies[locale].regular, textAlign: isRtl ? 'right' : 'left' },
          multiline && styles.multiline,
          error ? styles.invalid : null,
        ]}
      />
      {error ? (
        <AppText variant="footnote" color="error" accessibilityRole="alert">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="footnote" color="textMuted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xxs },
  input: {
    minHeight: layout.touchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    fontSize: 15,
    color: colors.text,
  },
  multiline: { minHeight: 96, paddingVertical: spacing.sm, textAlignVertical: 'top' },
  invalid: { borderColor: colors.error },
});
