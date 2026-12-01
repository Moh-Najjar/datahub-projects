import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* Signing out and in again within one app run (its own file: a fresh test renderer). */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

beforeEach(() => freezeDate('2026-11-24T10:00:00'));
afterEach(() => jest.useRealTimers());

it('shows only the data of the next user, every time', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await storeSession();
  await renderRouter('./src/app', { initialUrl: '/profile' });
  expect(await screen.findByText(/EMP-0025/)).toBeOnTheScreen();

  const signOut = async () => {
    await fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));
    const confirm = alert.mock.calls.at(-1)![2]!.find((button) => button.style === 'destructive')!;
    await act(async () => confirm.onPress!());
    expect(await screen.findByText('Development sign-in')).toBeOnTheScreen();
  };
  const signInAs = async (name: string, job: string) => {
    await fireEvent.press(screen.getByRole('button', { name: `Sign in as ${name}` }));
    expect(await screen.findByText(job)).toBeOnTheScreen();
    expect(screen).toHavePathname('/');
  };

  await signOut();
  // A protected screen cannot be reached while signed out.
  await act(async () => router.navigate('/attendance'));
  expect(screen).toHavePathname('/sign-in');

  await signInAs('Dana Yousef', 'Engineering Manager · Engineering');
  expect(screen.queryByText(/Sami|EMP-0025/)).not.toBeOnTheScreen();

  await act(async () => router.navigate('/profile'));
  expect(await screen.findByText(/EMP-0001/)).toBeOnTheScreen();
  await signOut();
  await signInAs('Sami Odeh', 'Software Engineer · Software Development');
  expect(screen.queryByText(/Dana|EMP-0001/)).not.toBeOnTheScreen();
  alert.mockRestore();
});
