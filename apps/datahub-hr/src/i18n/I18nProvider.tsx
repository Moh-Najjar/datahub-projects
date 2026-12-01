import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { I18nManager } from 'react-native';
import type { Locale, Localized } from '@datahub/shared-types';
import { createFormatters, type Formatters } from '@/i18n/format';
import { getDeviceLocale } from '@/i18n/locales';
import { getMessages, type Messages } from '@/i18n/messages';

export interface I18n {
  locale: Locale;
  /** The native layout direction (set by React Native from the device language). */
  isRtl: boolean;
  t: Messages;
  format: Formatters;
  /** The current language's version of a localized value. */
  pick: <T>(value: Localized<T>) => T;
}

const I18nContext = createContext<I18n | null>(null);

/** Provides the app language. `locale` overrides the device language (tests). */
export function I18nProvider({ locale: forced, children }: { locale?: Locale; children: ReactNode }) {
  const [deviceLocale] = useState(getDeviceLocale);
  const locale = forced ?? deviceLocale;
  const value = useMemo<I18n>(
    () => ({
      locale,
      isRtl: I18nManager.isRTL,
      t: getMessages(locale),
      format: createFormatters(locale),
      pick: (localized) => localized[locale],
    }),
    [locale],
  );
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const context = use(I18nContext);
  if (!context) throw new Error('useI18n must be used inside <I18nProvider>.');
  return context;
}
