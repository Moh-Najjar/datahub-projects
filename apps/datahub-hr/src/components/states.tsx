import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import type { IconName } from '@/components/Icon';
import { IconTile } from '@/components/IconTile';
import { useI18n } from '@/i18n/I18nProvider';
import { isApiError } from '@/services/api/types';
import { colors, radius, spacing } from '@/theme/tokens';

/** Skeleton lines shown while a section loads. */
export function LoadingState({ lines = 3 }: { lines?: number }) {
  const { t } = useI18n();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t.common.loading} style={styles.skeleton}>
      {Array.from({ length: lines }, (_, i) => (
        <View key={i} style={[styles.line, i === lines - 1 && styles.shortLine]} />
      ))}
    </View>
  );
}

export function EmptyState({ title, message, icon = 'empty' }: { title?: string; message: string; icon?: IconName }) {
  return (
    <View style={styles.state}>
      <IconTile icon={icon} color="textMuted" background="surfaceMuted" />
      {title ? (
        <AppText variant="heading" style={styles.center}>
          {title}
        </AppText>
      ) : null}
      <AppText variant="footnote" color="textSecondary" style={styles.center}>
        {message}
      </AppText>
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useI18n();
  const code = isApiError(error) ? error.code : null;
  const message =
    code === 'NETWORK' ? t.errors.network
    : code === 'FORBIDDEN' ? t.errors.forbidden
    : code === 'NOT_FOUND' ? t.errors.notFound
    : t.errors.generic;
  return (
    <View accessibilityRole="alert" style={styles.state}>
      <IconTile icon="error" color="error" background="errorSoft" />
      <AppText variant="heading" style={styles.center}>
        {t.errors.title}
      </AppText>
      <AppText variant="footnote" color="textSecondary" style={styles.center}>
        {message}
      </AppText>
      <Button label={t.common.retry} variant="secondary" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: { gap: spacing.sm, paddingVertical: spacing.xs },
  line: { height: 14, borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
  shortLine: { width: '60%' },
  state: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.md },
  center: { textAlign: 'center' },
});
