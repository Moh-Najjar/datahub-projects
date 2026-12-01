import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { StatusChip } from '@/components/StatusChip';
import { AccountSection } from '@/features/auth/AccountSection';
import { InfoSection } from '@/components/InfoSection';
import type { MyProfile } from '@/features/profile/types';
import { useMyProfile } from '@/features/profile/useMyProfile';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing } from '@/theme/tokens';

function ProfileDetails({ profile }: { profile: MyProfile }) {
  const { t, pick, format } = useI18n();
  const { fields, sections } = t.profile;
  const { personal } = profile;
  const date = (value: string | null) => (value ? format.date(value) : null);
  const country = (code: string) => t.profile.countries[code] ?? code;
  const name = `${pick(profile.name.first)} ${pick(profile.name.last)}`;

  return (
    <>
      <Card style={styles.identity}>
        <Avatar first={pick(profile.name.first)} last={pick(profile.name.last)} size={88} />
        <AppText variant="title" style={styles.center}>
          {name}
        </AppText>
        <AppText variant="footnote" color="textSecondary" style={styles.center}>
          {pick(profile.position.name)} · {pick(profile.department.name)}
        </AppText>
        <View style={styles.chip}>
          <StatusChip label={t.profile.statuses[profile.status]} tone={profile.status === 'active' ? 'success' : 'neutral'} />
        </View>
      </Card>

      <InfoSection
        title={sections.job}
        rows={[
          { label: fields.employeeNumber, value: profile.employeeNumber, ltr: true },
          { label: fields.position, value: pick(profile.position.name) },
          { label: fields.department, value: pick(profile.department.name) },
          { label: fields.location, value: pick(profile.location.name) },
          { label: fields.manager, value: profile.manager ? pick(profile.manager.name) : null },
        ]}
      />
      <InfoSection
        title={sections.employment}
        rows={[
          { label: fields.employmentType, value: t.profile.employmentTypes[profile.employmentType] },
          { label: fields.hireDate, value: date(profile.hireDate) },
          { label: fields.contractStart, value: date(profile.contractStartDate) },
          { label: fields.contractEnd, value: date(profile.contractEndDate) },
          { label: fields.probationEnd, value: date(profile.probationEndDate) },
        ]}
      />
      <InfoSection
        title={sections.contact}
        rows={[
          { label: fields.workEmail, value: profile.workEmail, ltr: true },
          { label: fields.personalEmail, value: personal.personalEmail, ltr: true },
          { label: fields.phone, value: personal.phone, ltr: true },
          { label: fields.alternativePhone, value: personal.alternativePhone, ltr: true },
          { label: fields.address, value: personal.address },
          { label: fields.city, value: personal.city },
          { label: fields.country, value: country(personal.country) },
        ]}
      />
      <InfoSection
        title={sections.personal}
        rows={[
          { label: fields.dateOfBirth, value: date(personal.dateOfBirth) },
          { label: fields.gender, value: t.profile.genders[personal.gender] },
          { label: fields.nationality, value: country(personal.nationality) },
          { label: fields.maritalStatus, value: t.profile.maritalStatuses[personal.maritalStatus] },
        ]}
      />
      <InfoSection
        title={sections.emergency}
        rows={[
          { label: fields.name, value: personal.emergencyContact.name },
          { label: fields.relationship, value: t.profile.relationships[personal.emergencyContact.relationship] },
          { label: fields.phone, value: personal.emergencyContact.phone, ltr: true },
          { label: fields.alternativePhone, value: personal.emergencyContact.alternativePhone, ltr: true },
        ]}
      />
      <AppText variant="footnote" color="textMuted" style={styles.center}>
        {t.profile.readOnly}
      </AppText>
    </>
  );
}

/** The employee's own record, read-only (only HR may edit employees). Signing out stays available if it fails to load. */
export function ProfileScreen() {
  const { t } = useI18n();
  const profile = useMyProfile();
  return (
    <Screen title={t.tabs.profile} refresh={{ refreshing: profile.isRefetching, onRefresh: () => void profile.refetch() }}>
      <QueryBoundary query={profile} loadingLines={6}>
        {(data) => <ProfileDetails profile={data} />}
      </QueryBoundary>
      <AccountSection />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { alignItems: 'center', gap: spacing.xxs },
  chip: { alignItems: 'center', marginTop: spacing.xs },
  center: { textAlign: 'center' },
});
