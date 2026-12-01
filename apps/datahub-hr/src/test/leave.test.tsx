import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent } from '@testing-library/react-native';
import * as DocumentPicker from 'expo-document-picker';
import { getLocales } from 'expo-localization';
import { Alert } from 'react-native';
import { storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* My Requests, requesting leave and cancelling it, through the real routes. */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));

const useLanguage = (languageCode: 'en' | 'ar') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

const open = async (url: string) => {
  freezeDate('2026-11-24T10:00:00');
  await storeSession({ permission: ['hr.attendance.view.own', 'hr.leave.view.own', 'hr.leave.request'] });
  await renderRouter('./src/app', { initialUrl: url });
};

beforeEach(() => useLanguage('en'));
afterEach(() => jest.useRealTimers());

it('lists requests and filters them by status', async () => {
  await open('/requests');
  expect(await screen.findAllByText('Emergency Leave')).not.toHaveLength(0);
  await fireEvent.press(screen.getByRole('radio', { name: 'Rejected' }));
  expect(await screen.findByText('No requests match.')).toBeOnTheScreen();
});

it('requests leave with a preview, an attachment and a confirmation, then cancels it', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const confirm = () => act(async () => alert.mock.calls.at(-1)![2]![1]!.onPress!());
  jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValue({
    canceled: false,
    assets: [{ name: 'note.pdf', size: 1200, uri: 'file:///note.pdf', lastModified: 0 }],
  });
  await open('/leave-new');

  await fireEvent.press(await screen.findByRole('radio', { name: 'Sick Leave' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Next month' }));
  await fireEvent.press(screen.getByTestId('day-2026-12-20'));
  await fireEvent.press(screen.getByTestId('day-2026-12-21'));
  expect(await screen.findByLabelText('Leave days: 2 days')).toBeOnTheScreen();
  expect(screen.getByText('Required for this leave type.')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Choose a file' }));
  expect(await screen.findByText('note.pdf')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.queryByText('Your request was submitted.')).not.toBeOnTheScreen();
  await confirm();
  await fireEvent.press(await screen.findByRole('button', { name: 'View request' }));

  expect(await screen.findByLabelText('Supporting document: note.pdf')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel request' }));
  await confirm();
  expect(await screen.findByText('The request was cancelled.')).toBeOnTheScreen();
  alert.mockRestore();
});

it('shows why the backend refuses a request', async () => {
  await open('/leave-new');
  await fireEvent.press(await screen.findByRole('button', { name: 'Submit request' }));
  expect(await screen.findByText('This is required.')).toBeOnTheScreen();
});

it('is translated into Arabic', async () => {
  useLanguage('ar');
  await open('/leave-new');
  expect(await screen.findByRole('radio', { name: 'الإجازة السنوية' })).toBeOnTheScreen();
  expect(screen.getByText('المستند الداعم')).toBeOnTheScreen();
});
