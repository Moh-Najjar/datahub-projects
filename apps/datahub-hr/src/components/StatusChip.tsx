import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { colors, radius, spacing, type ColorName } from '@/theme/tokens';

export type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONES: Record<Tone, { background: ColorName; text: ColorName }> = {
  success: { background: 'successSoft', text: 'success' },
  warning: { background: 'warningSoft', text: 'warning' },
  error: { background: 'errorSoft', text: 'error' },
  info: { background: 'infoSoft', text: 'info' },
  neutral: { background: 'surfaceMuted', text: 'textSecondary' },
};

/** Tonal pill. The label carries the meaning; colour only reinforces it. */
export function StatusChip({ label, tone }: { label: string; tone: Tone }) {
  return (
    <View style={[styles.chip, { backgroundColor: colors[TONES[tone].background] }]}>
      {/* One line: Android otherwise wrapped the second Arabic word out of sight. */}
      <AppText variant="caption" color={TONES[tone].text} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xxs },
});
