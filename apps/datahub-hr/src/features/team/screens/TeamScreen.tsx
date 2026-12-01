import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { ListItem } from '@/components/ListItem';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { EmptyState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { ATTENDANCE_TONE } from '@/features/attendance/status';
import { useAccess } from '@/features/auth/access';
import type { TeamAbsence } from '@/features/team/types';
import { useTeamAttendance, useTeamLeave } from '@/features/team/useTeam';
import { useRefresh } from '@/hooks/useRefresh';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing, type ColorName } from '@/theme/tokens';

function Figure({ label, value, color }: { label: string; value: string; color: ColorName }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.figure}>
      <AppText variant="title" color={color}>
        {value}
      </AppText>
      <AppText variant="caption" color="textSecondary" style={styles.center}>
        {label}
      </AppText>
    </View>
  );
}

function Absences({ items, empty }: { items: TeamAbsence[]; empty: string }) {
  const { pick, format } = useI18n();
  if (items.length === 0) {
    return (
      <AppText variant="footnote" color="textMuted" style={styles.none}>
        {empty}
      </AppText>
    );
  }
  const day = (date: string) => format.date(date, { day: 'numeric', month: 'short' });
  return items.map((a, index) => (
    <ListItem
      key={a.requestId}
      divider={index > 0}
      title={pick(a.name)}
      subtitle={pick(a.leaveType)}
      meta={a.startDate === a.endDate ? day(a.startDate) : `${day(a.startDate)} – ${day(a.endDate)}`}
    />
  ));
}

function Attendance() {
  const { t, pick, format } = useI18n();
  const attendance = useTeamAttendance(true);
  return (
    <Section title={t.team.attendance}>
      <QueryBoundary query={attendance} loadingLines={5}>
        {({ today, members }) =>
          members.length === 0 ? (
            <Card>
              <EmptyState icon="team" message={t.team.noMembers} />
            </Card>
          ) : (
            <View style={styles.stack}>
              <Card style={styles.figures}>
                <Figure label={t.attendance.status.present} value={format.number(today.present)} color="success" />
                <Figure label={t.attendance.status.late} value={format.number(today.late)} color="warning" />
                <Figure label={t.attendance.status.scheduled} value={format.number(today.scheduled)} color="textSecondary" />
                <Figure label={t.attendance.status['on-leave']} value={format.number(today['on-leave'])} color="info" />
              </Card>
              <Card list>
                {members.map((m, index) => (
                  <ListItem
                    key={m.id}
                    divider={index > 0}
                    leading={<Avatar first={pick(m.name.first)} last={pick(m.name.last)} size={44} />}
                    title={`${pick(m.name.first)} ${pick(m.name.last)}`}
                    subtitle={pick(m.position.name)}
                    meta={t.team.month(format.number(m.month.present), format.number(m.month.late), format.number(m.month.absent))}
                    trailing={
                      m.today ? (
                        <StatusChip label={t.attendance.status[m.today]} tone={ATTENDANCE_TONE[m.today]} />
                      ) : (
                        <StatusChip label={t.team.dayOff} tone="neutral" />
                      )
                    }
                  />
                ))}
              </Card>
            </View>
          )
        }
      </QueryBoundary>
    </Section>
  );
}

function Leave() {
  const { t, format } = useI18n();
  const leave = useTeamLeave(true);
  return (
    <Section title={t.team.leave}>
      <QueryBoundary query={leave}>
        {(data) => (
          <View style={styles.stack}>
            <Card list>
              <ListItem title={t.team.pending} trailing={<StatusChip label={format.number(data.pendingRequests)} tone="warning" />} />
            </Card>
            <Card list>
              <AppText variant="label" style={styles.subheading}>
                {t.team.onLeaveToday}
              </AppText>
              <Absences items={data.onLeaveToday} empty={t.team.nobody} />
            </Card>
            <Card list>
              <AppText variant="label" style={styles.subheading}>
                {t.team.upcoming}
              </AppText>
              <Absences items={data.upcoming} empty={t.team.nobody} />
            </Card>
          </View>
        )}
      </QueryBoundary>
    </Section>
  );
}

/** The team's attendance and leave, each shown only with its permission. */
export function TeamScreen() {
  const { t } = useI18n();
  const { canUse } = useAccess();
  const refresh = useRefresh();
  return (
    <Screen detail title={t.team.title} refresh={refresh}>
      {canUse('teamAttendance') ? <Attendance /> : null}
      {canUse('teamLeave') ? <Leave /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xs },
  figures: { flexDirection: 'row' },
  figure: { flex: 1, alignItems: 'center' },
  center: { textAlign: 'center' },
  subheading: { paddingTop: spacing.sm },
  none: { paddingVertical: spacing.sm },
});
