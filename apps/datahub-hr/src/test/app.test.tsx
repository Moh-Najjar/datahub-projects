import { renderRouter, screen } from 'expo-router/testing-library';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { getLocales } from 'expo-localization';
import { failNextRequest } from '@/services/api/mock/mockConfig';
import { storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

const useLanguage = (languageCode: 'en' | 'ar') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

const openApp = (initialUrl = '/') => renderRouter('./src/app', { initialUrl });

beforeEach(async () => {
  freezeDate('2026-11-24T10:00:00');
  useLanguage('en');
  await storeSession();
});
afterEach(() => jest.useRealTimers());

describe('Home', () => {
  it('shows every section with data from the mock services', async () => {
    await openApp();
    expect(await screen.findByText('Sami Odeh')).toBeOnTheScreen();
    expect(screen.getByText('Software Engineer · Software Development')).toBeOnTheScreen();
    expect(await screen.findByText('Morning Shift')).toBeOnTheScreen();
    expect(await screen.findByText('Attended 15 of 17 working days')).toBeOnTheScreen();
    expect(await screen.findByText('Sick Leave')).toBeOnTheScreen();
    expect(await screen.findByText('Company Day (example)')).toBeOnTheScreen();
    expect(await screen.findByText('Leave request approved')).toBeOnTheScreen();
    expect(screen.getByText(/All people and records shown here are fictional/)).toBeOnTheScreen();
  });

  it('labels the notifications button with the unread count', async () => {
    await openApp();
    expect(await screen.findByRole('button', { name: 'Open notifications. Unread: 2' })).toBeOnTheScreen();
  });

  it('shows an error with a retry for the section that failed, and recovers', async () => {
    // The profile is the first request the screen makes.
    failNextRequest('FORBIDDEN');
    await openApp();
    const retry = await screen.findByRole('button', { name: 'Try again' });
    expect(screen.getByText('You do not have access to this information.')).toBeOnTheScreen();
    await fireEvent.press(retry);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeOnTheScreen());
  });

  it('is fully translated into Arabic with Latin digits', async () => {
    useLanguage('ar');
    await openApp();
    expect(await screen.findByText('سامي عودة')).toBeOnTheScreen();
    expect(await screen.findByText('أرصدة الإجازات')).toBeOnTheScreen();
    expect(await screen.findByText('حضرت 15 من أصل 17 من أيام العمل')).toBeOnTheScreen();
  });
});

describe('navigation', () => {
  it('opens a section from a quick action', async () => {
    await openApp();
    await fireEvent.press(await screen.findByTestId('quick-requestLeave'));
    expect(screen).toHavePathname('/leave-new');
    expect(await screen.findByText('Leave type')).toBeOnTheScreen();
  });

  it('offers a way home from an unknown screen', async () => {
    await openApp('/nowhere');
    await fireEvent.press(await screen.findByRole('button', { name: 'Go to Home' }));
    expect(screen).toHavePathname('/');
  });
});
