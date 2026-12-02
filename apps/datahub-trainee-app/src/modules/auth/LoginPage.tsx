import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useLocation } from 'react-router-dom';
import { rememberReturnTo } from '@/core/auth/returnTo';
import { workspaceCheckLooping } from '@/core/auth/workspaceEnded';
import { workspaceLoginUrl, workspaceOpenUrl } from '@/core/config/workspace';
import { useLocale } from '@/i18n/LocaleContext';
import { useT } from '@/i18n/useT';
import type { HandoffFailedState } from '@/modules/auth/SsoPage';

/**
 * `/login` — this app has NO sign-in page and no sign-in form: signing in happens only in the DataHub Workspace. This
 * route only forwards the browser (RequireAuth sends every signed-out visitor here):
 * - normally to the Workspace's `/workspace/open/academy-admin/`: the Workspace renews its own session silently when it
 *   can (refresh token), or shows its sign-in, and comes back through `/sso` to the page that was asked for;
 * - after a failed handoff, or when the session check keeps ending sessions (loop guard), straight to the Workspace
 *   sign-in `/workspace/login/` — never back through `open`, which would repeat the failure or the loop.
 * Only a build without a Workspace URL has nowhere to go and says so.
 */
export default function LoginPage() {
  const t = useT();
  const { locale } = useLocale();
  const state = useLocation().state as (Partial<HandoffFailedState> & { from?: unknown }) | null;
  const from = state?.from;
  const [looping] = useState(() => workspaceCheckLooping());
  const toLogin = state?.handoffFailed === true || looping;
  const target = (toLogin ? workspaceLoginUrl : workspaceOpenUrl)(locale);

  useEffect(() => {
    if (!target) return;
    // Come back to the page that was asked for after signing in.
    if (!toLogin) rememberReturnTo(from);
    window.location.replace(target);
  }, [target, toLogin, from]);

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default', px: 2 }}>
      {target ? (
        <Stack role="status" direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <CircularProgress size={22} />
          <Typography>{t.auth.login.redirecting}</Typography>
        </Stack>
      ) : (
        <Alert severity="info" role="alert" sx={{ maxWidth: 460 }}>
          {t.auth.login.notConfigured}
        </Alert>
      )}
    </Box>
  );
}
