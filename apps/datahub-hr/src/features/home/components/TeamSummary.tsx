import { useRouter } from 'expo-router';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { ListItem } from '@/components/ListItem';
import { Section } from '@/components/Section';
import { StatusChip } from '@/components/StatusChip';
import { useAccess } from '@/features/auth/access';
import { useApprovals } from '@/features/team/useTeam';
import { useI18n } from '@/i18n/I18nProvider';

const COUNT = { page: 1, pageSize: 1 } as const;

function ApprovalsRow({ divider }: { divider: boolean }) {
  const router = useRouter();
  const { t, format } = useI18n();
  const total = useApprovals('pending', COUNT).data?.total;
  return (
    <ListItem
      divider={divider}
      leading={<IconTile icon="approvals" color="warning" background="warningSoft" />}
      title={t.team.approvals}
      subtitle={total === 0 ? t.team.nothingWaiting : t.team.waiting}
      trailing={total ? <StatusChip label={format.number(total)} tone="warning" /> : null}
      onPress={() => router.push('/approvals')}
    />
  );
}

/** Entry to the manager features, for users who have any of them. */
export function TeamSummary() {
  const router = useRouter();
  const { t } = useI18n();
  const { canUse } = useAccess();
  const team = canUse('team');
  const approvals = canUse('approvals');
  if (!team && !approvals) return null;
  return (
    <Section title={t.team.title}>
      <Card list>
        {team ? (
          <ListItem
            leading={<IconTile icon="team" />}
            title={t.team.overview}
            subtitle={t.team.overviewHint}
            onPress={() => router.push('/team')}
          />
        ) : null}
        {approvals ? <ApprovalsRow divider={team} /> : null}
      </Card>
    </Section>
  );
}
