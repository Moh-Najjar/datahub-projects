import { useEffect, useRef } from 'react';
import type { WorkspaceSessionRequest, WorkspaceSessionStatus } from '@datahub/shared-types';
import { WORKSPACE_ORIGIN, WORKSPACE_SESSION_CHECK_URL } from '@/core/config/workspace';

const REQUEST: WorkspaceSessionRequest = { type: 'datahub-workspace:session-request' };

interface WorkspaceSessionCheckProps {
  /** Email of this portal's signed-in user. */
  email: string;
  /** The session's access token and its expiry (ISO) — renewed ones come from the Workspace. */
  accessToken: string;
  expiresAt: string;
  /** Called when the central session no longer exists or belongs to someone else. */
  onEnded: () => void;
  /** Called with the Workspace's renewed access token (the same user, a later expiry). */
  onToken: (accessToken: string) => void;
}

/**
 * Keeps this portal's session tied to the central Workspace session (PROTOTYPE).
 *
 * Browser storage is per origin, so the portal cannot read the website's session. It embeds the website's hidden
 * `/workspace-session.html`, which reports the central session with `postMessage` on load, on request (window focus)
 * and whenever it changes — e.g. Sign out in a Workspace or Blogs Admin tab. Only messages from the Workspace origin
 * are trusted. When the report says "signed out" or names another account, `onEnded` ends this session.
 * No answer (website unreachable) changes nothing. A backend session check replaces this with real SSO.
 *
 * "Signed out" counts only after the frame has once reported THIS user: on different sites (e.g. two
 * `*.azurewebsites.net` hosts — a public suffix) browsers give the embedded page its own partitioned storage, so it can
 * never see the central session and would always say "signed out". Until confirmed, only "another user" ends the
 * session; the token's expiry still does (AuthProvider).
 */
export function WorkspaceSessionCheck({ email, accessToken, expiresAt, onEnded, onToken }: WorkspaceSessionCheckProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const ended = useRef(onEnded);
  const current = useRef({ onToken, accessToken, expiresAt });
  useEffect(() => {
    ended.current = onEnded;
    current.current = { onToken, accessToken, expiresAt };
  });

  useEffect(() => {
    if (!WORKSPACE_ORIGIN) return;
    const origin = WORKSPACE_ORIGIN;
    let confirmed = false;
    const onMessage = (event: MessageEvent<unknown>) => {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow) return;
      const status = event.data as Partial<WorkspaceSessionStatus> | null;
      if (status?.type !== 'datahub-workspace:session') return;
      const central = status.session;
      if (!central) {
        if (confirmed) ended.current();
      } else if (central.email.toLowerCase() === email.toLowerCase()) {
        confirmed = true;
        // The Workspace renewed its token (refresh): take it instead of ending this session at expiry.
        const mine = current.current;
        if (central.accessToken && central.accessToken !== mine.accessToken && Date.parse(central.expiresAt) > Date.parse(mine.expiresAt)) mine.onToken(central.accessToken);
      } else {
        ended.current();
      }
    };
    const ask = () => frame.current?.contentWindow?.postMessage(REQUEST, origin);
    const onVisible = () => document.visibilityState === 'visible' && ask();
    window.addEventListener('message', onMessage);
    window.addEventListener('focus', ask);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('focus', ask);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [email]);

  // Shortly before the token expires, ask the Workspace for its (renewed) token — once per expiry.
  useEffect(() => {
    if (!WORKSPACE_ORIGIN) return;
    const origin = WORKSPACE_ORIGIN;
    const timer = setTimeout(() => frame.current?.contentWindow?.postMessage(REQUEST, origin), Math.max(0, Date.parse(expiresAt) - Date.now() - 90_000));
    return () => clearTimeout(timer);
  }, [expiresAt]);

  if (!WORKSPACE_SESSION_CHECK_URL) return null;
  return (
    <iframe
      ref={frame}
      src={WORKSPACE_SESSION_CHECK_URL}
      title="DataHub Portals session check"
      aria-hidden="true"
      tabIndex={-1}
      style={{ position: 'absolute', width: 0, height: 0, border: 0, visibility: 'hidden' }}
    />
  );
}
