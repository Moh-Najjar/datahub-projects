import { Tabs } from 'expo-router/js-tabs';
import { Icon, type IconName } from '@/components/Icon';
import { useAccess } from '@/features/auth/access';
import { useUnreadNotificationCount } from '@/features/notifications/useNotifications';
import { useI18n } from '@/i18n/I18nProvider';
import { colors } from '@/theme/tokens';
import { fontFamilies } from '@/theme/typography';

const tabIcon = (name: IconName) =>
  function TabIcon({ color }: { color: React.ComponentProps<typeof Icon>['tintColor'] }) {
    return <Icon name={name} tintColor={color} />;
  };

/** Bottom tabs. A tab the user may not use is hidden and its route redirects to Home. */
export default function TabsLayout() {
  const { t, locale, format } = useI18n();
  const unread = useUnreadNotificationCount().data ?? 0;
  const { canUse } = useAccess();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fontFamilies[locale].medium, fontSize: 11 },
      }}>
      <Tabs.Screen name="index" options={{ title: t.tabs.home, tabBarIcon: tabIcon('home') }} />
      <Tabs.Protected guard={canUse('requests')}>
        <Tabs.Screen name="requests" options={{ title: t.tabs.requests, tabBarIcon: tabIcon('requests') }} />
      </Tabs.Protected>
      <Tabs.Protected guard={canUse('attendance')}>
        <Tabs.Screen name="attendance" options={{ title: t.tabs.attendance, tabBarIcon: tabIcon('attendance') }} />
      </Tabs.Protected>
      <Tabs.Screen
        name="notifications"
        options={{
          title: t.tabs.notifications,
          tabBarIcon: tabIcon('notifications'),
          tabBarBadge: unread > 0 ? format.number(unread) : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.error },
        }}
      />
      <Tabs.Protected guard={canUse('profile')}>
        <Tabs.Screen name="profile" options={{ title: t.tabs.profile, tabBarIcon: tabIcon('profile') }} />
      </Tabs.Protected>
    </Tabs>
  );
}
