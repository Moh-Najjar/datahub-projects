import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent } from '@testing-library/react-native';
import { getLocales } from 'expo-localization';
import { Alert } from 'react-native';
import { storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* The Attendance tab, a day's details and a correction request, through the real routes. */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

const useLanguage = (languageCode: 'en' | 'ar') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

const open = async (url: string, now = '2026-11-24T08:02:00') => {
  freezeDate(now);
  await storeSession();
  await renderRouter('./src/app', { initialUrl: url });
};

beforeEach(() => useLanguage('en'));
afterEach(() => jest.useRealTimers());

it('checks in after confirmation and says it is simulated', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await open('/attendance');
  await fireEvent.press(await screen.findByRole('button', { name: 'Check in' }));
  expect(alert.mock.calls.at(-1)![1]).toMatch(/simulation/);
  expect(screen.queryByText('Check-in recorded (simulated).')).not.toBeOnTheScreen();

  await act(async () => alert.mock.calls.at(-1)![2]![1]!.onPress!());
  expect(await screen.findByText('Check-in recorded (simulated).')).toBeOnTheScreen();
  expect(await screen.findByRole('button', { name: 'Check out' })).toBeOnTheScreen();
  expect(screen.getByText(/Location and biometric verification are not part/)).toBeOnTheScreen();
  alert.mockRestore();
});

it('browses months within the kept window', async () => {
  await open('/attendance');
  expect(await screen.findByText('Check-out is missing')).toBeOnTheScreen();
  expect(screen.getByText('No check-in recorded')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Previous month' }));
  expect(await screen.findByText('October 2026', { exact: false })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Next month' })).toBeEnabled();
});

it('opens a day and submits a correction, showing field errors first', async () => {
  await open('/attendance-day/2026-11-08');
  await fireEvent.press(await screen.findByRole('button', { name: 'Request a correction' }));
  expect(screen).toHavePathname('/attendance-correction');

  await fireEvent.press(await screen.findByRole('button', { name: 'Submit request' }));
  // The times and the reason.
  expect(await screen.findAllByText('This is required.')).toHaveLength(2);

  await fireEvent.changeText(screen.getByLabelText('Correct check-out'), '1610');
  expect(screen.getByLabelText('Correct check-out').props.value).toBe('16:10');
  await fireEvent.changeText(screen.getByLabelText('Reason'), 'Forgot to check out.');
  await fireEvent.press(screen.getByRole('button', { name: 'Submit request' }));
  expect(await screen.findByText('Correction request submitted.')).toBeOnTheScreen();
});

it('is translated into Arabic', async () => {
  useLanguage('ar');
  await open('/attendance');
  expect(await screen.findByRole('button', { name: 'تسجيل الدخول' })).toBeOnTheScreen();
  expect(await screen.findByText('طلبات التصحيح')).toBeOnTheScreen();
});
