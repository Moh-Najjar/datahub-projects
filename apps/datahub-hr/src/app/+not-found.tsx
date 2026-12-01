import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/states';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, spacing } from '@/theme/tokens';

export default function NotFoundRoute() {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <SafeAreaView style={styles.screen}>
      <EmptyState icon="error" title={t.notFound.title} message={t.notFound.message} />
      <Button label={t.notFound.home} onPress={() => router.replace('/')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.sm, padding: spacing.xl, backgroundColor: colors.background },
});
