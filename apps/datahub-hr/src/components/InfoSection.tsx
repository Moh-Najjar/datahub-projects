import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Section } from '@/components/Section';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, spacing } from '@/theme/tokens';

export interface InfoRow {
  label: string;
  /** Empty or missing values show a dash. */
  value: string | null;
  /** E-mails and phone numbers read left to right in both languages. */
  ltr?: boolean;
}

/** A titled card of label / value pairs. */
export function InfoSection({ title, rows }: { title: string; rows: readonly InfoRow[] }) {
  const { t } = useI18n();
  return (
    <Section title={title}>
      <Card list>
        {rows.map(({ label, value, ltr }, index) => {
          const shown = value || t.profile.none;
          return (
            <View key={label} accessible accessibilityLabel={`${label}: ${shown}`} style={[styles.row, index > 0 && styles.divider]}>
              <AppText variant="footnote" color="textMuted">
                {label}
              </AppText>
              {/* U+2066…U+2069 isolate left-to-right text inside a right-to-left line. */}
              <AppText variant="label" selectable>
                {ltr && value ? `⁦${value}⁩` : shown}
              </AppText>
            </View>
          );
        })}
      </Card>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { gap: 2, paddingVertical: spacing.sm },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
