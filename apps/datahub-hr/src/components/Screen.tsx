import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, layout, spacing } from '@/theme/tokens';

export interface ScreenProps {
  /** Page heading (omit when the screen draws its own header). */
  title?: string;
  /** A screen opened on top of the tabs: shows a back button and keeps clear of the bottom edge. */
  detail?: boolean;
  /** Enables pull-to-refresh. */
  refresh?: { refreshing: boolean; onRefresh: () => void };
  children: ReactNode;
}

function BackButton() {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.common.back}
      // A deep link may open a detail screen with nothing behind it.
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={styles.back}>
      <Icon name="back" color="primary" />
    </Pressable>
  );
}

/** Page layout: safe area, scrolling, keyboard avoidance, centred on tablets. */
export function Screen({ title, detail, refresh, children }: ScreenProps) {
  return (
    <SafeAreaView style={styles.screen} edges={detail ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            refresh ? (
              <RefreshControl {...refresh} tintColor={colors.primary} colors={[colors.primary]} />
            ) : undefined
          }>
          <View style={styles.column}>
            {title || detail ? (
              <View style={styles.header}>
                {detail ? <BackButton /> : null}
                {title ? (
                  <AppText variant="title" accessibilityRole="header" style={styles.title}>
                    {title}
                  </AppText>
                ) : null}
              </View>
            ) : null}
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: spacing.md, paddingBottom: spacing.xxl },
  column: { width: '100%', maxWidth: layout.contentMaxWidth, alignSelf: 'center', gap: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  back: { width: layout.touchTarget, height: layout.touchTarget, marginStart: -spacing.sm, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
});
