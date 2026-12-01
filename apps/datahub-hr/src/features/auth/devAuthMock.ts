import type { AuthAdapter, DevAccount } from '@/features/auth/types';
import type { Permission } from '@/services/auth/permissions';

/*
 * DEVELOPMENT ONLY. A stand-in for the DataHub Workspace sign-in: no password, no server, two FICTIONAL accounts of the
 * Admin Portal's simulated directory. It issues UNSIGNED tokens that no real backend would accept. `authAdapter.ts`
 * includes this file only when `__DEV__` is true, so production builds do not contain it.
 */

const ACCESS_LIFETIME_MS = 15 * 60_000;
const SESSION_LIFETIME_MS = 8 * 60 * 60_000;

interface Account extends DevAccount {
  email: string;
  permissions: readonly Permission[];
}

/** The Admin Portal's reference definition: every role keeps these self-service permissions. */
const SELF_SERVICE: readonly Permission[] = [
  'hr.profile.view',
  'hr.attendance.view.own',
  'hr.leave.view.own',
  'hr.leave.request',
  'hr.performance.view.own',
  'hr.payroll.view.own',
  'hr.documents.view.own',
];

const ACCOUNTS: readonly Account[] = [
  {
    id: 'usr-0005',
    name: { en: 'Sami Odeh', ar: 'سامي عودة' },
    email: 'employee@demo.datahubhr.test',
    role: 'employee',
    permissions: SELF_SERVICE,
  },
  {
    id: 'usr-0004',
    name: { en: 'Dana Yousef', ar: 'دانا يوسف' },
    email: 'department.manager@demo.datahubhr.test',
    role: 'department-manager',
    // The Admin Portal's reference definition of the Department Manager role.
    permissions: [
      ...SELF_SERVICE,
      'hr.dashboard.view',
      'hr.employees.view.team',
      'hr.attendance.view.team',
      'hr.leave.view.team',
      'hr.leave.approve.team',
      'hr.recruitment.view.team',
      'hr.performance.view.team',
      'hr.performance.review.team',
      'hr.documents.view.team',
      'hr.reports.view.team',
    ],
  },
];

const base64Url = (value: object) => btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function issue(account: Account, sessionEnds: number) {
  const claims = {
    sub: account.id,
    email: account.email,
    display_name: account.name.en,
    role: account.role,
    permission: account.permissions,
    exp: Math.floor(Math.min(Date.now() + ACCESS_LIFETIME_MS, sessionEnds) / 1000),
  };
  return {
    accessToken: `${base64Url({ alg: 'none', iss: 'datahub-hr-dev-only' })}.${base64Url(claims)}.`,
    refreshToken: `dev:${account.id}:${sessionEnds}`,
  };
}

const find = (id: string | undefined) => {
  const account = ACCOUNTS.find((a) => a.id === id);
  if (!account) throw new Error('Unknown development account');
  return account;
};

export const devAuthAdapter: AuthAdapter = {
  devAccounts: ACCOUNTS.map(({ id, name, role }) => ({ id, name, role })),
  signIn: async (accountId) => issue(find(accountId), Date.now() + SESSION_LIFETIME_MS),
  refresh: async (refreshToken) => {
    const [, id, ends] = refreshToken.split(':');
    if (!(Number(ends) > Date.now())) throw new Error('The development session has ended');
    return issue(find(id), Number(ends));
  },
  signOut: async () => {},
};
