import type { Locale } from '@datahub/shared-types';
import { FORMAT_LOCALE } from '@/i18n/locales';
import { parseLocal } from '@/utils/date';

/** Some JavaScript engines ignore `-u-nu-latn`; the product always shows Latin digits (0–9). */
export const toLatinDigits = (text: string) =>
  text.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/٫/g, '.');

export interface Formatters {
  number: (value: number) => string;
  /** `date` is a local `YYYY-MM-DD` or date-time, or an ISO timestamp. */
  date: (date: string, options?: Intl.DateTimeFormatOptions) => string;
  time: (dateTime: string) => string;
  /** Worked time as `h:mm`. */
  duration: (minutes: number) => string;
}

export function createFormatters(locale: Locale): Formatters {
  const tag = FORMAT_LOCALE[locale];
  const date: Formatters['date'] = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
    toLatinDigits(new Intl.DateTimeFormat(tag, options).format(parseLocal(value)));
  return {
    number: (value) => toLatinDigits(new Intl.NumberFormat(tag, { maximumFractionDigits: 1 }).format(value)),
    date,
    time: (value) => date(value, { hour: '2-digit', minute: '2-digit' }),
    duration: (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`,
  };
}
