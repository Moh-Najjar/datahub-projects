import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { colors, radius } from '@/theme/tokens';

/** Initials avatar — the HR data model has no photo storage yet (`photoUrl` is always null). */
export function Avatar({ first, last, size = 48 }: { first: string; last: string; size?: number }) {
  // Arabic letters join, so initials are kept apart with a space.
  const initials = [first, last].map((part) => Array.from(part.trim())[0] ?? '').join(' ');
  return (
    <View style={[styles.avatar, { width: size, height: size }]}>
      <AppText variant="label" color="primaryDark" maxFontSizeMultiplier={1}>
        {initials.toUpperCase()}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { borderRadius: radius.pill, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
});
