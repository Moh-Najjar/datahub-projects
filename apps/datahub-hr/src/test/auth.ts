import * as SecureStore from 'expo-secure-store';
import { setAccessToken } from '@/services/auth/credentials';

/** Fictional development accounts. */
export const EMPLOYEE = 'usr-0005';
export const MANAGER = 'usr-0004';

export interface TestClaims {
  sub?: string;
  role?: string | string[];
  permission?: string[];
  /** Seconds from now (negative = already expired). */
  expiresIn?: number;
}

const encode = (value: object) => btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** An unsigned test token. Defaults to the demo employee with self-service permissions. */
export function testToken({ sub = EMPLOYEE, role = 'employee', permission, expiresIn = 900 }: TestClaims = {}): string {
  return `${encode({ alg: 'none' })}.${encode({
    sub,
    email: 'someone@demo.datahubhr.test',
    role,
    permission: permission ?? ['hr.attendance.view.own', 'hr.leave.view.own', 'hr.leave.request'],
    exp: Math.floor(Date.now() / 1000) + expiresIn,
  })}.`;
}

/** Sends API requests as this user (API tests). Call after fixing the clock. */
export const requestAs = (claims?: TestClaims) => setAccessToken(testToken(claims));

/** A session left in secure storage by an earlier launch (screen tests). */
export async function storeSession(claims?: TestClaims, refreshToken: string | null = null): Promise<void> {
  await SecureStore.setItemAsync('datahubhr.access-token', testToken(claims));
  if (refreshToken) await SecureStore.setItemAsync('datahubhr.refresh-token', refreshToken);
}
