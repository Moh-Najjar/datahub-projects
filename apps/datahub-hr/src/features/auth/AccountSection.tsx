import { Button } from '@/components/Button';
import { useAuth } from '@/features/auth/AuthProvider';
import { InfoSection } from '@/components/InfoSection';
import { useI18n } from '@/i18n/I18nProvider';
import { confirmAction } from '@/utils/confirm';

/** The signed-in account and sign-out (confirmed). */
export function AccountSection() {
  const { t } = useI18n();
  const { state, signOut } = useAuth();
  if (state.status !== 'signedIn') return null;

  const confirm = () =>
    confirmAction(
      { title: t.auth.signOutTitle, message: t.auth.signOutMessage, confirm: t.auth.signOut, cancel: t.auth.cancel, destructive: true },
      signOut,
    );

  return (
    <>
      <InfoSection
        title={t.profile.sections.account}
        rows={[
          { label: t.profile.fields.signedInAs, value: state.session.email, ltr: true },
          { label: t.profile.fields.role, value: t.roles[state.session.role] },
        ]}
      />
      <Button label={t.auth.signOut} variant="secondary" onPress={confirm} />
    </>
  );
}
