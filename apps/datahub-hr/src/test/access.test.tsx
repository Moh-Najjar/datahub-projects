import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { getLocales } from 'expo-localization';
import { Alert } from 'react-native';
import { tokenStorage } from '@/services/auth/tokenStorage';
import { MANAGER, storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/*
 * Sign-in, protected routes and the profile, through the real routes. Keep the sign-out test LAST: Expo Router's test
 * renderer carries navigation state into later renders. See also permissions.test.tsx and sessionSwitch.test.tsx.
 */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

const useLanguage = (languageCode: 'en' | 'ar') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

const openApp = (initialUrl = '/') => renderRouter('./src/app', { initialUrl });

beforeEach(() => {
  freezeDate('2026-11-24T10:00:00');
  useLanguage('en');
});
afterEach(() => jest.useRealTimers());

describe('signed out', () => {
  it.each(['/', '/profile', '/attendance'])('shows only the sign-in screen for %s', async (url) => {
    await openApp(url);
    expect(await screen.findByText('Development sign-in')).toBeOnTheScreen();
    expect(screen).toHavePathname('/sign-in');
    expect(screen.queryByText('Sami Odeh')).toBeOnTheScreen();
    expect(screen.queryByText('Leave balances')).not.toBeOnTheScreen();
  });

  it('signs in with a development account and opens Home', async () => {
    await openApp();
    await fireEvent.press(await screen.findByRole('button', { name: 'Sign in as Dana Yousef' }));
    expect(await screen.findByText('Engineering Manager · Engineering')).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
  });

  it('explains why a session ended', async () => {
    await storeSession({ expiresIn: -10 });
    await openApp();
    expect(await screen.findByText('Your session has ended. Please sign in again.')).toBeOnTheScreen();
  });
});

describe('profile', () => {
  it('shows the employee’s record read-only', async () => {
    await storeSession();
    await openApp('/profile');
    expect(await screen.findByText(/EMP-0025/)).toBeOnTheScreen();
    expect(screen.getByLabelText('Manager: Laila Masri')).toBeOnTheScreen();
    expect(screen.getByLabelText('Contract end: —')).toBeOnTheScreen();
    expect(screen.getByLabelText('Nationality: Jordan')).toBeOnTheScreen();
    expect(screen.getByText('To change any of these details, contact HR.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeOnTheScreen();
  });

  it('is translated into Arabic', async () => {
    useLanguage('ar');
    await storeSession({ sub: MANAGER, role: 'department-manager' });
    await openApp('/profile');
    expect(await screen.findByText('المعلومات الوظيفية')).toBeOnTheScreen();
    expect(screen.getByText('مدير القسم')).toBeOnTheScreen();
    expect(screen.getByLabelText('الحالة الاجتماعية: متزوج')).toBeOnTheScreen();
  });

  it('says so, and still offers sign-out, when the account has no employee record', async () => {
    await storeSession({ sub: 'unlinked-user' });
    await openApp('/profile');
    expect(await screen.findByText('This information is no longer available.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeOnTheScreen();
  });
});

describe('signing out', () => {
  it('signs out after confirmation and forgets the session', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await storeSession();
    await openApp('/profile');
    await fireEvent.press(await screen.findByRole('button', { name: 'Sign out' }));
    expect(screen).toHavePathname('/profile');

    const confirm = alert.mock.calls.at(-1)![2]!.find((button) => button.style === 'destructive')!;
    await act(async () => confirm.onPress!());
    expect(await screen.findByText('Development sign-in')).toBeOnTheScreen();
    expect(screen).toHavePathname('/sign-in');
    expect(screen.queryByText(/EMP-0025/)).not.toBeOnTheScreen();
    await waitFor(async () => expect(await tokenStorage.read()).toBeNull());
    alert.mockRestore();
  });
});
