import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { IconButton } from '@/components/IconButton';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme/tokens';
import { addDays, addMonths, todayIso, weekday } from '@/utils/date';

export interface DateRange {
  start: string | null;
  end: string | null;
}

export interface DateRangePickerProps {
  value: DateRange;
  onChange: (value: DateRange) => void;
  previousLabel: string;
  nextLabel: string;
}

/** A month grid: the first tap picks the first day, the second the last. Mirrors itself in right-to-left. */
export function DateRangePicker({ value, onChange, previousLabel, nextLabel }: DateRangePickerProps) {
  const { format } = useI18n();
  const [month, setMonth] = useState(() => (value.start ?? todayIso()).slice(0, 7));
  const first = `${month}-01`;
  // Weeks start on Sunday (the first working day).
  const cells: (string | null)[] = Array.from({ length: weekday(first) }, () => null);
  for (let date = first; date.startsWith(month); date = addDays(date, 1)) cells.push(date);
  while (cells.length % 7) cells.push(null);

  const pick = (date: string) => {
    if (!value.start || value.end || date < value.start) onChange({ start: date, end: null });
    else onChange({ start: value.start, end: date });
  };

  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        <IconButton icon="back" label={previousLabel} onPress={() => setMonth(addMonths(month, -1))} />
        <AppText variant="label" style={styles.month}>
          {format.date(first, { month: 'long', year: 'numeric' })}
        </AppText>
        <IconButton icon="forward" label={nextLabel} onPress={() => setMonth(addMonths(month, 1))} />
      </View>
      <View style={styles.week}>
        {/* 4 January 2026 is a Sunday. */}
        {Array.from({ length: 7 }, (_, i) => (
          <AppText key={i} variant="caption" color="textMuted" style={styles.cell} numberOfLines={1}>
            {format.date(addDays('2026-01-04', i), { weekday: 'narrow' })}
          </AppText>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, week) => (
        <View key={week} style={styles.week}>
          {cells.slice(week * 7, week * 7 + 7).map((date, i) => {
            if (!date) return <View key={i} style={styles.cell} />;
            const edge = date === value.start || date === value.end;
            const inside = !!value.start && !!value.end && date > value.start && date < value.end;
            return (
              <Pressable
                key={date}
                testID={`day-${date}`}
                accessibilityRole="button"
                accessibilityLabel={format.date(date, { weekday: 'long', day: 'numeric', month: 'long' })}
                accessibilityState={{ selected: edge || inside }}
                onPress={() => pick(date)}
                style={[styles.cell, styles.day, inside && styles.inside, edge && styles.edge]}>
                <AppText variant="label" color={edge ? 'onPrimary' : date === todayIso() ? 'primary' : 'text'}>
                  {format.number(Number(date.slice(8)))}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: { gap: spacing.xxs },
  header: { flexDirection: 'row', alignItems: 'center' },
  month: { flex: 1, textAlign: 'center' },
  week: { flexDirection: 'row' },
  cell: { flex: 1, textAlign: 'center' },
  day: { height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  inside: { backgroundColor: colors.primarySoft },
  edge: { backgroundColor: colors.primary },
});
