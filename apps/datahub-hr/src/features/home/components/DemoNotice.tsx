import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme/tokens';

/** Says plainly that the HR data is simulated. */
export function DemoNotice() {
  const { t } = useI18n();
  return (
    <View accessible style={styles.notice}>
      <Icon name="info" size={20} color="primaryDark" />
      <AppText variant="caption" color="primaryDark" style={styles.text}>
        {t.common.demoData} · {t.common.demoDataHint}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  text: { flex: 1 },
});
