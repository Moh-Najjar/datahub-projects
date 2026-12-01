import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { QueryBoundary } from '@/components/QueryBoundary';
import { useUnreadNotificationCount } from '@/features/notifications/useNotifications';
import { useMyProfile } from '@/features/profile/useMyProfile';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, layout, radius, spacing } from '@/theme/tokens';

/** Greeting, identity and the notifications bell. */
export function HomeHeader() {
  const router = useRouter();
  const { t, pick, format } = useI18n();
  const profile = useMyProfile();
  const unread = useUnreadNotificationCount().data ?? 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t.home.goodMorning : hour < 18 ? t.home.goodAfternoon : t.home.goodEvening;

  return (
    <QueryBoundary query={profile}>
      {({ name, position, department }) => (
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.home.openProfile}
            onPress={() => router.navigate('/profile')}>
            <Avatar first={pick(name.first)} last={pick(name.last)} size={52} />
          </Pressable>
          <View style={styles.identity}>
            <AppText variant="footnote" color="textSecondary">
              {greeting}
            </AppText>
            <AppText variant="title" accessibilityRole="header">
              {pick(name.first)} {pick(name.last)}
            </AppText>
            <AppText variant="footnote" color="textMuted">
              {pick(position.name)} · {pick(department.name)}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              unread > 0 ? `${t.home.openNotifications}. ${t.home.unread(format.number(unread))}` : t.home.openNotifications
            }
            onPress={() => router.navigate('/notifications')}
            style={styles.bell}>
            <Icon name="notifications" />
            {unread > 0 ? (
              <View style={styles.badge}>
                <AppText variant="caption" color="onPrimary" maxFontSizeMultiplier={1}>
                  {format.number(unread)}
                </AppText>
              </View>
            ) : null}
          </Pressable>
        </View>
      )}
    </QueryBoundary>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  identity: { flex: 1 },
  bell: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 2,
    end: 2,
    minWidth: 18,
    height: 18,
    borderRadius: radius.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxs,
  },
});
