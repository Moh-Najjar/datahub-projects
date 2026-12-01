import { createFormatters, toLatinDigits } from '@/i18n/format';
import { MESSAGES } from '@/i18n/messages';

/** Every message path, so a key present in one language only is caught at run time as well as by TypeScript. */
const paths = (value: object, prefix = ''): string[] =>
  Object.entries(value).flatMap(([key, v]) => (typeof v === 'object' ? paths(v as object, `${prefix}${key}.`) : [`${prefix}${key}`]));

describe('translations', () => {
  it('have the same keys in English and Arabic', () => {
    expect(paths(MESSAGES.ar)).toEqual(paths(MESSAGES.en));
  });

  it('use the right plural forms for days', () => {
    expect(MESSAGES.en.leave.days(1, '1')).toBe('1 day');
    expect(MESSAGES.en.leave.days(3, '3')).toBe('3 days');
    expect([1, 2, 3, 11, 100].map((n) => MESSAGES.ar.leave.days(n, String(n)))).toEqual([
      'يوم واحد',
      'يومان',
      '3 أيام',
      '11 يومًا',
      '100 يوم',
    ]);
  });
});

describe('formatting', () => {
  it('keeps Latin digits in Arabic', () => {
    const ar = createFormatters('ar');
    expect(ar.number(14)).toBe('14');
    expect(ar.date('2026-11-24')).toMatch(/24.*2026/);
    expect(toLatinDigits('٠١٢٩')).toBe('0129');
  });

  it('formats local times and durations', () => {
    const en = createFormatters('en');
    expect(en.time('2026-11-24T08:04')).toBe('08:04');
    expect(en.duration(425)).toBe('7:05');
  });
});
