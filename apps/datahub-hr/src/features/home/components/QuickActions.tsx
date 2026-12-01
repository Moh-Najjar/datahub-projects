import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import type { IconName } from '@/components/Icon';
import { IconTile } from '@/components/IconTile';
import { Section } from '@/components/Section';
import { useAccess } from '@/features/auth/access';
import { useI18n } from '@/i18n/I18nProvider';
import type { Feature } from '@/services/auth/features';
import { layout, spacing } from '@/theme/tokens';

/* Only destinations that exist, filtered by permission. */
const ACTIONS = [
  { key: 'attendance', feature: 'attendance', icon: 'attendance', href: '/attendance' },
  { key: 'requestLeave', feature: 'requestLeave', icon: 'leave', href: '/leave-new' },
  { key: 'payslips', feature: 'payroll', icon: 'payroll', href: '/payslips' },
  { key: 'documents', feature: 'documents', icon: 'document', href: '/documents' },
] as const satisfies readonly { key: string; feature: Feature; icon: IconName; href: Href }[];

export function QuickActions() {
  const router = useRouter();
  const { t } = useI18n();
  const { canUse } = useAccess();
  const actions = ACTIONS.filter(({ feature }) => canUse(feature));
  if (actions.length === 0) return null;
  return (
    <Section title={t.home.quickActions}>
      <View style={styles.row}>
        {actions.map(({ key, icon, href }) => (
          <Pressable
            key={key}
            testID={`quick-${key}`}
            accessibilityRole="button"
            accessibilityLabel={t.quick[key]}
            onPress={() => router.push(href)}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
            <IconTile icon={icon} size={52} />
            <AppText variant="caption" color="textSecondary" style={styles.label} numberOfLines={2}>
              {t.quick[key]}
            </AppText>
          </Pressable>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm },
  action: { width: '25%', paddingHorizontal: spacing.xxs, minHeight: layout.touchTarget, alignItems: 'center', gap: spacing.xs },
  label: { textAlign: 'center' },
  pressed: { opacity: 0.7 },
});
