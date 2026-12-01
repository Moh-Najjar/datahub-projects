import * as SecureStore from 'expo-secure-store';

/*
 * Session tokens in the device's secure storage (iOS Keychain / Android Keystore) — never AsyncStorage or any plain
 * storage. Each token has its own entry (some iOS releases refused large values). When secure storage fails, the
 * session simply lasts until the app is closed.
 */

export interface TokenSet {
  accessToken: string;
  refreshToken: string | null;
}

const ACCESS_KEY = 'datahubhr.access-token';
const REFRESH_KEY = 'datahubhr.refresh-token';

/** Readable only while the device is unlocked, and never restored onto another device. */
const options = (): SecureStore.SecureStoreOptions => ({ keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });

export const tokenStorage = {
  async read(): Promise<TokenSet | null> {
    try {
      const accessToken = await SecureStore.getItemAsync(ACCESS_KEY, options());
      if (!accessToken) return null;
      return { accessToken, refreshToken: await SecureStore.getItemAsync(REFRESH_KEY, options()) };
    } catch {
      return null;
    }
  },

  async write({ accessToken, refreshToken }: TokenSet): Promise<void> {
    try {
      await SecureStore.setItemAsync(ACCESS_KEY, accessToken, options());
      if (refreshToken) await SecureStore.setItemAsync(REFRESH_KEY, refreshToken, options());
      else await SecureStore.deleteItemAsync(REFRESH_KEY, options());
    } catch {
      // Never leave half a session behind.
      await tokenStorage.clear();
    }
  },

  async clear(): Promise<void> {
    await Promise.allSettled([
      SecureStore.deleteItemAsync(ACCESS_KEY, options()),
      SecureStore.deleteItemAsync(REFRESH_KEY, options()),
    ]);
  },
};
