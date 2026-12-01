import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { ListItem } from '@/components/ListItem';
import { Screen } from '@/components/Screen';
import { EmptyState, LoadingState } from '@/components/states';
import { useAuth } from '@/features/auth/AuthProvider';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Signed-out screen. DataHubHR has no sign-in of its own: it will hand over to the DataHub Workspace. Until then,
 * development builds list fictional accounts and production builds say sign-in is unavailable.
 */
export function SignInScreen() {
  const { t, pick } = useI18n();
  const { state, adapter, signIn } = useAuth();
  const [busy, setBusy] = useState(false);
  const reason = state.status === 'signedOut' ? state.reason : null;

  const choose = async (accountId: string) => {
    setBusy(true);
    await signIn(accountId);
    setBusy(false);
  };

  return (
    <Screen>
      <View style={styles.brand}>
        <IconTile icon="profile" size={72} color="onPrimary" background="primaryDark" />
        <AppText variant="display" accessibilityRole="header">
          {t.auth.appName}
        </AppText>
        <AppText color="textSecondary">{t.auth.subtitle}</AppText>
      </View>

      {reason ? (
        <View accessibilityRole="alert" style={styles.reason}>
          <AppText variant="footnote" color="warning" style={styles.center}>
            {t.auth.reasons[reason]}
          </AppText>
        </View>
      ) : null}

      {adapter && adapter.devAccounts.length > 0 ? (
        <Card>
          <AppText variant="heading">{t.auth.devTitle}</AppText>
          <AppText variant="footnote" color="textSecondary">
            {t.auth.devHint}
          </AppText>
          {busy ? (
            <LoadingState lines={2} />
          ) : (
            adapter.devAccounts.map((account, index) => (
              <ListItem
                key={account.id}
                divider={index > 0}
                leading={<IconTile icon="profile" />}
                title={pick(account.name)}
                subtitle={t.roles[account.role]}
                accessibilityLabel={t.auth.signInAs(pick(account.name))}
                onPress={() => void choose(account.id)}
              />
            ))
          )}
        </Card>
      ) : (
        <Card>
          <EmptyState icon="info" title={t.auth.unavailableTitle} message={t.auth.unavailableMessage} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.xxl },
  reason: { backgroundColor: colors.warningSoft, borderRadius: radius.md, padding: spacing.sm },
  center: { textAlign: 'center' },
});
