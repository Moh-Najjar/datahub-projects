import { resetAttendanceMock } from '@/features/attendance/attendanceMock';
import { resetLeaveMock } from '@/features/leave/leaveStore';
import { resetNotificationsMock } from '@/features/notifications/notificationsMock';
import { resetMockConfig, setMockConfig } from '@/services/api/mock/mockConfig';
import { setAccessToken } from '@/services/auth/credentials';

// Symbols are native views; tests only care about the controls around them.
jest.mock('expo-symbols', () => ({ SymbolView: () => null }));

// Secure storage is native: an in-memory stand-in, emptied before each test.
const mockSecureItems = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1,
  getItemAsync: jest.fn(async (key: string) => mockSecureItems.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => void mockSecureItems.set(key, value)),
  deleteItemAsync: jest.fn(async (key: string) => void mockSecureItems.delete(key)),
}));

beforeEach(() => {
  mockSecureItems.clear();
  setMockConfig({ delayMs: { min: 0, max: 0 } });
});

afterEach(() => {
  setAccessToken(null);
  resetMockConfig();
  resetAttendanceMock();
  resetLeaveMock();
  resetNotificationsMock();
});
