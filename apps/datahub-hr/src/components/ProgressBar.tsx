import { StyleSheet, View } from 'react-native';
import { colors, radius, type ColorName } from '@/theme/tokens';

/** Decorative bar; always shown beside the figures it illustrates. `value` is 0–1. */
export function ProgressBar({ value, color = 'primary' }: { value: number; color?: ColorName }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View style={styles.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.fill, { width: `${percent}%`, backgroundColor: colors[color] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
