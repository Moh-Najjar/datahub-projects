import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, type ColorName } from '@/theme/tokens';

type SymbolName = Exclude<SymbolViewProps['name'], string>;

/** Semantic icon names → SF Symbols (iOS) and Material Symbols (Android, web). */
const ICONS = {
  home: { ios: 'house.fill', android: 'home', web: 'home' },
  requests: { ios: 'doc.text.fill', android: 'description', web: 'description' },
  attendance: { ios: 'clock.fill', android: 'schedule', web: 'schedule' },
  notifications: { ios: 'bell.fill', android: 'notifications', web: 'notifications' },
  profile: { ios: 'person.fill', android: 'person', web: 'person' },
  leave: { ios: 'beach.umbrella.fill', android: 'beach_access', web: 'beach_access' },
  document: { ios: 'folder.fill', android: 'folder', web: 'folder' },
  announcement: { ios: 'megaphone.fill', android: 'campaign', web: 'campaign' },
  holiday: { ios: 'calendar', android: 'event', web: 'event' },
  checkIn: { ios: 'arrow.down.circle.fill', android: 'login', web: 'login' },
  checkOut: { ios: 'arrow.up.circle.fill', android: 'logout', web: 'logout' },
  empty: { ios: 'tray.fill', android: 'inbox', web: 'inbox' },
  error: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
  info: { ios: 'info.circle.fill', android: 'info', web: 'info' },
  upcoming: { ios: 'hourglass', android: 'hourglass_empty', web: 'hourglass_empty' },
  calendarAdd: { ios: 'calendar.badge.plus', android: 'edit_calendar', web: 'edit_calendar' },
  payroll: { ios: 'banknote.fill', android: 'payments', web: 'payments' },
  team: { ios: 'person.3.fill', android: 'groups', web: 'groups' },
  approvals: { ios: 'checkmark.seal.fill', android: 'task_alt', web: 'task_alt' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
} as const satisfies Record<string, SymbolName>;

export type IconName = Exclude<keyof typeof ICONS, 'chevronLeft' | 'chevronRight'> | 'forward' | 'back';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: ColorName;
  /** A raw colour from a navigator (tab bar tint). */
  tintColor?: SymbolViewProps['tintColor'];
}

/** Decorative icon (hidden from screen readers: the control around it carries the label). */
export function Icon({ name, size = 24, color = 'text', tintColor }: IconProps) {
  const { isRtl } = useI18n();
  // "forward" points along the reading direction, "back" against it.
  const key =
    name === 'forward' ? (isRtl ? 'chevronLeft' : 'chevronRight') : name === 'back' ? (isRtl ? 'chevronRight' : 'chevronLeft') : name;
  return (
    <SymbolView
      name={ICONS[key]}
      size={size}
      tintColor={tintColor ?? colors[color]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
