import { renderRouter, screen } from 'expo-router/testing-library';
import { act, waitFor } from '@testing-library/react-native';
import { getLocales } from 'expo-localization';
import { attendanceApi } from '@/features/attendance/attendanceApi';
import { leaveRows } from '@/features/leave/leaveStore';
import { notificationsOf } from '@/features/notifications/notificationsMock';
import { failNextRequest } from '@/services/api/mock/mockConfig';
import { EMPLOYEE, storeSession } from '@/test/auth';
import { freezeDate } from '@/test/clock';

/* The employee dashboard through the real routes: its figures, days off, empty and error states, refreshing. */

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => [{ languageCode: 'en' }]) }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

const useLanguage = (languageCode: 'en' | 'ar') =>
  jest.mocked(getLocales).mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

/** Fixes the clock, signs in and opens Home. */
async function openHome(now = '2026-11-24T10:00:00', claims?: Parameters<typeof storeSession>[0]) {
  freezeDate(now);
  await storeSession(claims);
  await renderRouter('./src/app', { initialUrl: '/' });
}

/** The native refresh control is mocked, so its handler is called through the scroll view that holds it. */
const pullToRefresh = () =>
  act(async () => {
    const [scroll] = screen.container.queryAll((node) => !!node.props.refreshControl);
    (scroll!.props.refreshControl as { props: { onRefresh: () => void } }).props.onRefresh();
  });

beforeEach(() => useLanguage('en'));
afterEach(() => jest.useRealTimers());

describe('today', () => {
  it('notes a public holiday on a scheduled working day', async () => {
    await openHome('2026-11-26T10:00:00');
    expect(await screen.findByText('Public holiday: Company Day (example)')).toBeOnTheScreen();
    expect(screen.getByText('Morning Shift')).toBeOnTheScreen();
  });

  it('shows the next shift on a day off', async () => {
    // Friday: the shift runs Sunday to Thursday.
    await openHome('2026-11-27T10:00:00');
    expect(await screen.findByText('No shift today')).toBeOnTheScreen();
    expect(screen.getByText('Next shift')).toBeOnTheScreen();
    expect(screen.getByText(/Sunday.*29 November/)).toBeOnTheScreen();
  });

  it('shows a check-in made since the screen loaded', async () => {
    await openHome('2026-11-24T08:02:00');
    expect(await screen.findByText('Not started')).toBeOnTheScreen();
    await attendanceApi.checkIn();
    await pullToRefresh();
    expect(await screen.findByText('Present')).toBeOnTheScreen();
  });
});

describe('figures', () => {
  it('shows the month’s worked hours and the number of pending requests', async () => {
    await openHome();
    expect(await screen.findByLabelText(/^Total worked: \d+:\d{2}$/)).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Daily average: \d+:\d{2}$/)).toBeOnTheScreen();
    await waitFor(() => expect(screen.getByText('Pending requests')).toBeOnTheScreen());
    expect(await screen.findAllByText('Pending')).toHaveLength(2);
    // The unread badge, the tab badge and the pending count.
    expect(screen.getAllByText('2').length).toBeGreaterThanOrEqual(3);
  });

  it('is translated into Arabic', async () => {
    useLanguage('ar');
    await openHome('2026-11-27T10:00:00');
    expect(await screen.findByText('الوردية القادمة')).toBeOnTheScreen();
    expect(await screen.findByText('إجمالي العمل')).toBeOnTheScreen();
  });
});

describe('states', () => {
  it('explains empty requests and notifications', async () => {
    freezeDate('2026-11-24T10:00:00');
    for (const { id } of [...leaveRows().all()]) leaveRows().remove(id);
    for (const { id } of [...notificationsOf(EMPLOYEE).all()]) notificationsOf(EMPLOYEE).remove(id);
    await openHome();
    expect(await screen.findByText('You have no requests waiting for approval.')).toBeOnTheScreen();
    expect(await screen.findByText('You have no notifications.')).toBeOnTheScreen();
  });

  it('keeps the data on screen when a refresh fails, and picks up changes on the next one', async () => {
    await openHome();
    expect(await screen.findByText('Leave request approved')).toBeOnTheScreen();

    failNextRequest('FORBIDDEN');
    await pullToRefresh();
    expect(screen.getByText('Leave request approved')).toBeOnTheScreen();
    expect(screen.queryByText('Something went wrong')).not.toBeOnTheScreen();

    notificationsOf(EMPLOYEE).update('ntf-0001', { title: { en: 'Updated title', ar: 'عنوان' } });
    await pullToRefresh();
    expect(await screen.findByText('Updated title')).toBeOnTheScreen();
  });

  it('shows one message when the account has no employee record', async () => {
    await openHome(undefined, { sub: 'unlinked-user' });
    expect(await screen.findByText('No employee record')).toBeOnTheScreen();
    expect(screen.queryByText('Something went wrong')).not.toBeOnTheScreen();
    expect(screen.queryByText('Leave balances')).not.toBeOnTheScreen();
    // What does not depend on an employee record is still there.
    expect(await screen.findByText('Company Day (example)')).toBeOnTheScreen();
    expect(await screen.findByText('HR announcement (example)')).toBeOnTheScreen();
  });
});
