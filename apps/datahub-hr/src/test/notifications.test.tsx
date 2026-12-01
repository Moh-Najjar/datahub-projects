import { renderRouter, screen } from 'expo-router/testing-library';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { getLocales } from 'expo-localization';
import { storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* The notification inbox through the real routes. */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

const useLanguage = (languageCode: 'en' | 'ar') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

const open = async (url: string, permission = ['hr.leave.view.own']) => {
  freezeDate('2026-11-24T10:00:00');
  await storeSession({ permission });
  await renderRouter('./src/app', { initialUrl: url });
};

beforeEach(() => useLanguage('en'));
afterEach(() => jest.useRealTimers());

it('marks everything as read', async () => {
  await open('/notifications');
  expect(await screen.findByText('Leave request approved')).toBeOnTheScreen();
  expect(screen.getAllByText('Unread')).toHaveLength(3); // the filter and two entries
  await fireEvent.press(screen.getByRole('button', { name: 'Mark all as read' }));
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Mark all as read' })).not.toBeOnTheScreen());
  await fireEvent.press(screen.getByRole('radio', { name: 'Unread' }));
  expect(await screen.findByText('You have read everything.')).toBeOnTheScreen();
  expect(screen.getByText(/Push notifications are not available/)).toBeOnTheScreen();
});

it('opens a notification, reads it and leads to what it is about', async () => {
  await open('/notifications');
  await fireEvent.press(await screen.findByText('Leave request approved'));
  await fireEvent.press(await screen.findByRole('button', { name: 'Open' }));
  expect(screen).toHavePathname('/leave-request/lv-emp-0025-3');
  expect(await screen.findByText('Reason')).toBeOnTheScreen();
});

it('offers no link the user may not follow', async () => {
  await open('/notification/ntf-0003');
  expect(await screen.findByText('Document reminder')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Open' })).not.toBeOnTheScreen();
});

it('is translated into Arabic', async () => {
  useLanguage('ar');
  await open('/notifications');
  expect(await screen.findByRole('button', { name: 'تعليم الكل كمقروء' })).toBeOnTheScreen();
});
