import { renderRouter, screen } from 'expo-router/testing-library';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { getLocales } from 'expo-localization';
import * as Print from 'expo-print';
import { storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* Payslips and documents through the real routes. */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.mock('expo-print', () => ({ printAsync: jest.fn(async () => {}) }));

const useLanguage = (languageCode: 'en' | 'ar') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

const open = async (url: string) => {
  freezeDate('2026-11-24T10:00:00');
  await storeSession({ permission: ['hr.payroll.view.own', 'hr.documents.view.own'] });
  await renderRouter('./src/app', { initialUrl: url });
};

beforeEach(() => useLanguage('en'));
afterEach(() => jest.useRealTimers());

it('opens a payslip from the history and prints it', async () => {
  await open('/payslips');
  await fireEvent.press(await screen.findByText('October 2026'));
  expect(await screen.findByLabelText(/^Payslip number: .*PS-2026-10-EMP-0025/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Print or save as PDF' }));
  await waitFor(() => expect(Print.printAsync).toHaveBeenCalledWith({ html: expect.stringContaining('PS-2026-10-EMP-0025') }));
});

it('shows document expiry and says files cannot be downloaded', async () => {
  await open('/documents');
  await fireEvent.press(await screen.findByText('Identity card (example)'));
  expect(await screen.findByText(/files are simulated/)).toBeOnTheScreen();
  expect(screen.getByLabelText(/^Expiry: Expires .*days left: 20/)).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /download/i })).not.toBeOnTheScreen();
});

it.each(['/payslips', '/documents'])('redirects %s without the permission', async (url) => {
  freezeDate('2026-11-24T10:00:00');
  await storeSession({ permission: [] });
  await renderRouter('./src/app', { initialUrl: url });
  expect(await screen.findByText('Upcoming holidays')).toBeOnTheScreen();
  expect(screen).toHavePathname('/');
});

it('is translated into Arabic', async () => {
  useLanguage('ar');
  await open('/documents');
  expect(await screen.findByText('بطاقة الهوية (مثال)')).toBeOnTheScreen();
  expect(screen.getByText('مستنداتي')).toBeOnTheScreen();
});
