import { getLocales } from 'expo-localization';
import type { Locale } from '@datahub/shared-types';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'ar'];
export const DEFAULT_LOCALE: Locale = 'en';

/** BCP 47 tags for dates and numbers (as in the Admin Portal): Arabic keeps Latin digits, English is day/month/year. */
export const FORMAT_LOCALE: Record<Locale, string> = {
  en: 'en-GB',
  ar: 'ar-JO-u-nu-latn',
};

/**
 * The device's preferred supported language (Arabic or English).
 *
 * Layout direction follows the device automatically: the `expo-localization` config plugin (`supportsRTL`) lets React
 * Native mirror the UI when the device language is RTL. An in-app language switch (when it is built) must call
 * `I18nManager.forceRTL(isRtl)` and then reload the app — RN applies direction changes only on restart.
 */
export function getDeviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode;
  return SUPPORTED_LOCALES.find((l) => l === code) ?? DEFAULT_LOCALE;
}
