import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { ListItem } from '@/components/ListItem';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { useUpcomingHolidays } from '@/features/holidays/useUpcomingHolidays';
import { useI18n } from '@/i18n/I18nProvider';
import { todayIso } from '@/utils/date';

export function UpcomingHolidays() {
  const { t, pick, format } = useI18n();
  const holidays = useUpcomingHolidays();
  const today = todayIso();
  return (
    <Section title={t.holidays.title}>
      <Card list>
        <QueryBoundary query={holidays}>
          {(items) =>
            items.length === 0 ? (
              <EmptyState icon="holiday" message={t.holidays.empty} />
            ) : (
              items.map((holiday, index) => (
                <ListItem
                  key={holiday.date}
                  divider={index > 0}
                  leading={<IconTile icon="holiday" color="info" background="infoSoft" />}
                  title={pick(holiday.name)}
                  subtitle={format.date(holiday.date, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
                  trailing={holiday.date === today ? <StatusChip label={t.common.today} tone="info" /> : null}
                />
              ))
            )
          }
        </QueryBoundary>
      </Card>
    </Section>
  );
}
