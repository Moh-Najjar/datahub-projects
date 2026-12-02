import { useEffect } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useTranslation } from 'react-i18next';
import { workspaceLoginUrl, workspaceOpenUrl } from '@/core/config/workspace';
import { useLanguage } from '@/i18n/useLanguage';

/**
 * This portal has NO sign-in page. Without a session the browser goes to the DataHub Workspace:
 * - `to="open"` (signed out, expired or ended session, old `/login` bookmark): `/workspace/open/hr-admin/` — the
 *   Workspace renews its own session silently when it can (refresh token) and hands a fresh token back through `/sso`;
 *   when it cannot, it shows its sign-in and then comes back here;
 * - `to="login"` (a failed handoff): straight to the Workspace sign-in `/workspace/login/` (never back through `open`,
 *   which would repeat the failure).
 * Only a build without a Workspace URL (`VITE_WORKSPACE_URL`) has nowhere to go and says so.
 */
export default function ToWorkspaceLogin({ to }: { to: 'open' | 'login' }) {
  const { t } = useTranslation('auth');
  const { language } = useLanguage();
  const target = (to === 'login' ? workspaceLoginUrl : workspaceOpenUrl)(language);

  useEffect(() => {
    if (target) window.location.replace(target);
  }, [target]);

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default', px: 2 }}>
      {target ? (
        <CircularProgress size={24} aria-label={t('login.redirecting')} role="status" />
      ) : (
        <Alert severity="info" role="alert" sx={{ maxWidth: 460 }}>
          {t('login.notConfigured')}
        </Alert>
      )}
    </Box>
  );
}
