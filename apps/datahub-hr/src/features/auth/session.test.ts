import { devAuthAdapter } from '@/features/auth/devAuthMock';
import { sessionFromToken } from '@/features/auth/session';
import { isAllowed } from '@/services/auth/features';
import { tokenStorage } from '@/services/auth/tokenStorage';
import { EMPLOYEE, MANAGER, testToken } from '@/test/auth';
import { freezeDate } from '@/test/clock';
import * as SecureStore from 'expo-secure-store';

afterEach(() => jest.useRealTimers());

describe('sessionFromToken', () => {
  it('reads the user, role, permissions and expiry from the token', () => {
    const result = sessionFromToken(testToken({ role: ['blogs-admin', 'employee'], permission: ['hr.leave.view.own', 'cms.blogs.publish'] }));
    expect(result).toMatchObject({ ok: true, session: { userId: EMPLOYEE, role: 'employee' } });
    // Unknown ids are dropped; `hr.profile.view` is the interim "everyone" permission.
    expect(result.ok && result.session.permissions).toEqual(['hr.profile.view', 'hr.leave.view.own']);
  });

  it('rejects expired, role-less and malformed tokens', () => {
    expect(sessionFromToken(testToken({ expiresIn: -1 }))).toEqual({ ok: false, reason: 'expired' });
    expect(sessionFromToken(testToken({ role: 'blogs-admin' }))).toEqual({ ok: false, reason: 'no-access' });
    expect(sessionFromToken('not-a-token')).toEqual({ ok: false, reason: 'invalid' });
  });

  it('opens features by permission, never by role name', () => {
    expect(isAllowed('attendance', ['hr.attendance.view.own'])).toBe(true);
    expect(isAllowed('attendance', ['hr.attendance.view'])).toBe(false);
    expect(isAllowed('notifications', [])).toBe(true);
  });
});

describe('development adapter', () => {
  it('issues short-lived tokens it can renew until the session ends', async () => {
    freezeDate('2026-11-24T08:00:00');
    const tokens = await devAuthAdapter.signIn(MANAGER);
    const first = sessionFromToken(tokens.accessToken);
    expect(first).toMatchObject({ ok: true, session: { role: 'department-manager' } });
    expect(first.ok && first.session.permissions).toContain('hr.leave.approve.team');
    expect(first.ok && first.session.expiresAt - Date.now()).toBe(15 * 60_000);

    freezeDate('2026-11-24T09:00:00');
    expect(sessionFromToken((await devAuthAdapter.refresh(tokens.refreshToken!)).accessToken).ok).toBe(true);
    freezeDate('2026-11-24T16:00:01');
    await expect(devAuthAdapter.refresh(tokens.refreshToken!)).rejects.toThrow();
  });

  it('refuses unknown accounts', async () => {
    await expect(devAuthAdapter.signIn('usr-0001')).rejects.toThrow();
  });
});

describe('tokenStorage', () => {
  it('writes, reads and clears both tokens in secure storage', async () => {
    await tokenStorage.write({ accessToken: 'a', refreshToken: 'r' });
    expect(await tokenStorage.read()).toEqual({ accessToken: 'a', refreshToken: 'r' });
    await tokenStorage.write({ accessToken: 'b', refreshToken: null });
    expect(await tokenStorage.read()).toEqual({ accessToken: 'b', refreshToken: null });
    await tokenStorage.clear();
    expect(await tokenStorage.read()).toBeNull();
  });

  it('keeps nothing when secure storage fails', async () => {
    jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('too large'));
    await tokenStorage.write({ accessToken: 'a', refreshToken: 'r' });
    expect(await tokenStorage.read()).toBeNull();
  });
});
