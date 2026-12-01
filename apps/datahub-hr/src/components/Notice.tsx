import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { colors, radius, spacing, type ColorName } from '@/theme/tokens';

export type NoticeTone = 'info' | 'success' | 'error';

const TONES: Record<NoticeTone, { background: ColorName; text: ColorName }> = {
  info: { background: 'primarySoft', text: 'primaryDark' },
  success: { background: 'successSoft', text: 'success' },
  error: { background: 'errorSoft', text: 'error' },
};

/** A short message in place: an explanation, or the result of an action (announced to screen readers). */
export function Notice({ message, tone = 'info' }: { message: string; tone?: NoticeTone }) {
  const { background, text } = TONES[tone];
  return (
    <View
      accessible
      accessibilityRole={tone === 'info' ? undefined : 'alert'}
      style={[styles.notice, { backgroundColor: colors[background] }]}>
      <Icon name={tone === 'error' ? 'error' : 'info'} size={20} color={text} />
      <AppText variant="footnote" color={text} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.sm, borderRadius: radius.md },
  text: { flex: 1 },
});
