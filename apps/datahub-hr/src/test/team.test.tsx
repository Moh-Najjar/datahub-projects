import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent } from '@testing-library/react-native';
import { getLocales } from 'expo-localization';
import { Alert } from 'react-native';
import { MANAGER, storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* The manager experience through the real routes. */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

const useLanguage = (languageCode: 'en' | 'ar') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

const open = async (url: string) => {
  freezeDate('2026-11-24T10:00:00');
  await storeSession({
    sub: MANAGER,
    role: 'department-manager',
    permission: ['hr.attendance.view.team', 'hr.leave.view.team', 'hr.leave.approve.team'],
  });
  await renderRouter('./src/app', { initialUrl: url });
};

beforeEach(() => useLanguage('en'));
afterEach(() => jest.useRealTimers());

it('leads from Home to the team overview', async () => {
  await open('/');
  await fireEvent.press(await screen.findByText('Team overview'));
  expect(await screen.findAllByText('Laila Masri')).not.toHaveLength(0);
  expect(screen.getByText('On leave today')).toBeOnTheScreen();
});

it('rejects a request only with a reason, after confirmation', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const confirm = () => act(async () => alert.mock.calls.at(-1)![2]![1]!.onPress!());
  await open('/approvals');
  await fireEvent.press(await screen.findByText('Hani Awad'));
  await fireEvent.press(await screen.findByRole('button', { name: 'Reject' }));
  await confirm();
  expect(await screen.findByText('Enter a reason.')).toBeOnTheScreen();

  await fireEvent.changeText(screen.getByLabelText('Comment'), 'Release week');
  await fireEvent.press(screen.getByRole('button', { name: 'Reject' }));
  await confirm();
  expect(await screen.findByText('Request rejected.')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeOnTheScreen();
  alert.mockRestore();
});

it.each(['/team', '/approvals'])('redirects %s for an employee', async (url) => {
  freezeDate('2026-11-24T10:00:00');
  await storeSession();
  await renderRouter('./src/app', { initialUrl: url });
  expect(await screen.findByText('Upcoming holidays')).toBeOnTheScreen();
  expect(screen).toHavePathname('/');
  expect(screen.queryByText('Team overview')).not.toBeOnTheScreen();
});

it('is translated into Arabic', async () => {
  useLanguage('ar');
  await open('/approvals');
  expect(await screen.findByText('هاني عوض')).toBeOnTheScreen();
  expect(screen.getByRole('radio', { name: 'السجل' })).toBeOnTheScreen();
});
