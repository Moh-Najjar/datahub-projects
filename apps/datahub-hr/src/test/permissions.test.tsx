import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { act } from '@testing-library/react-native';
import { storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/*
 * Permission-based navigation through the real routes, for a user without attendance and leave permissions. Kept apart
 * from tests that sign out: Expo Router's test renderer carries navigation state between renders, and a deep link
 * rendered after a sign-out test comes up blank (inside one app run the same steps work — see sessionSwitch.test.tsx).
 */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

const openApp = (initialUrl = '/') => renderRouter('./src/app', { initialUrl });

beforeEach(async () => {
  freezeDate('2026-11-24T10:00:00');
  await storeSession({ permission: [] });
});
afterEach(() => jest.useRealTimers());

it('hides what the user may not use, without requesting it', async () => {
  await openApp();
  expect(await screen.findByText('Upcoming holidays')).toBeOnTheScreen();
  for (const hidden of ['Leave balances', 'Pending requests', 'This month', 'Attendance', 'My requests']) {
    expect(screen.queryByText(hidden)).not.toBeOnTheScreen();
  }
  expect(screen.queryByText('You do not have access to this information.')).not.toBeOnTheScreen();
  expect(screen.queryByText('Quick actions')).not.toBeOnTheScreen();
});

it.each(['/attendance', '/requests'] as const)('redirects the deep link %s to Home', async (url) => {
  await openApp(url);
  expect(await screen.findByText('Upcoming holidays')).toBeOnTheScreen();
  expect(screen).toHavePathname('/');
});

it('stays on Home when the app navigates to a protected tab', async () => {
  await openApp();
  await screen.findByText('Upcoming holidays');
  await act(async () => router.navigate('/attendance'));
  expect(screen).toHavePathname('/');
});
