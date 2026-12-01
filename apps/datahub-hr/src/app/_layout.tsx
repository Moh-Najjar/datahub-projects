import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAccess } from '@/features/auth/access';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { I18nProvider } from '@/i18n/I18nProvider';
import { createQueryClient, useRefreshOnForeground } from '@/services/api/queryClient';
import { colors } from '@/theme/tokens';
import { fontAssets } from '@/theme/typography';

/** A blank branded background for the moment fonts load and the session is restored. */
const Splash = () => <View testID="splash" style={styles.splash} />;

/** Signed-in screens and the sign-in screen are never reachable together. */
function RootNavigator() {
  const { state } = useAuth();
  const { canUse } = useAccess();
  if (state.status === 'restoring') return <Splash />;
  const signedIn = state.status === 'signedIn';
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="notification/[id]" />
        {/* Detail screens on top of the tabs, each behind its permission. */}
        <Stack.Protected guard={canUse('attendance')}>
          <Stack.Screen name="attendance-day/[date]" />
          <Stack.Screen name="attendance-correction" />
        </Stack.Protected>
        <Stack.Protected guard={canUse('leave')}>
          <Stack.Screen name="leave-request/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={canUse('requestLeave')}>
          <Stack.Screen name="leave-new" />
        </Stack.Protected>
        <Stack.Protected guard={canUse('payroll')}>
          <Stack.Screen name="payslips/index" />
          <Stack.Screen name="payslips/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={canUse('documents')}>
          <Stack.Screen name="documents/index" />
          <Stack.Screen name="documents/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={canUse('team')}>
          <Stack.Screen name="team" />
        </Stack.Protected>
        <Stack.Protected guard={canUse('approvals')}>
          <Stack.Screen name="approvals/index" />
          <Stack.Screen name="approvals/[id]" />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}

/** Root navigator and app-wide providers. */
export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  useRefreshOnForeground();

  // If the fonts fail to load, the system font is used.
  if (!fontsLoaded && !fontError) return <Splash />;

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <AuthProvider>
          <RootNavigator />
          <StatusBar style="dark" />
        </AuthProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: colors.background },
});
