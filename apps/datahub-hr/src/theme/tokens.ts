/*
 * DataHubHR mobile design tokens (light only). Colours are the DataHub violet design language of the Admin Portal
 * (`core/theme/tokens.ts`); sizes, radii and touch targets are tuned for phones. Components never use raw hex values.
 */

export const colors = {
  /** Violet accent — 5.70:1 with white. */
  primary: '#7c3aed',
  primaryDark: '#5b21b6',
  primarySoft: '#f1ebfe',
  onPrimary: '#ffffff',
  /** Secondary text on violet surfaces (≥ 4.5:1 on `primaryDark`). */
  onPrimaryMuted: '#ddd0fb',
  onPrimarySoft: 'rgba(255, 255, 255, 0.14)',

  background: '#f6f6fa',
  surface: '#ffffff',
  surfaceMuted: '#ececf3',
  border: '#e2e2ec',

  text: '#141b26',
  textSecondary: '#4d596b',
  textMuted: '#667386',

  success: '#047857',
  successSoft: '#e3f6ee',
  warning: '#c2410c',
  warningSoft: '#fff1e6',
  error: '#c62828',
  errorSoft: '#fdecec',
  info: '#1d4ed8',
  infoSoft: '#e8f0fe',
} as const;

export type ColorName = keyof typeof colors;

/** 4-point spacing scale. */
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  card: 16,
  lg: 24,
  pill: 999,
} as const;

/** Resting cards: a hairline border does most of the work. */
export const shadows = {
  card: { boxShadow: '0px 1px 3px rgba(30, 20, 60, 0.06)' },
} as const;

export const layout = {
  /** Smallest comfortable touch target (Android 48dp, iOS 44pt). */
  touchTarget: 48,
  /** Content stays readable on tablets. */
  contentMaxWidth: 640,
} as const;
