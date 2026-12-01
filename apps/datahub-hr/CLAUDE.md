# CLAUDE.md — DataHubHR (apps/datahub-hr)

Expo's official guidance for this app (versioned docs, commands, Expo Router, EAS) — follow it:

@AGENTS.md

## Product

- **Employee and manager self-service** mobile app of the DataHubHR platform. HR administration and configuration stay in
  `apps/datahub-hr-admin-portal`, which is the reference for terminology, entity shapes, permission ids and business
  rules. Read its `CLAUDE.md` before building a feature; never invent a rule, permission or workflow it does not have —
  report the gap instead.
- Original **DataHubHR** branding. Commercial HR apps (MenaITech, ZenHR) may inspire *capabilities and UX patterns* only —
  never copy their names, logos, assets, text or screen designs.
- **All eight phases are built** (foundation, authentication and profile, dashboard, attendance, leave, payroll and
  documents, manager approvals, notifications). New scope needs approval.
- **No HR backend and no production sign-in yet.** All data is fictional and simulated (the Admin Portal's demo employee
  Sami Odeh `emp-0025` and manager Dana Yousef `emp-0001`). Never connect to a real or third-party API.

## Stack

Expo SDK 58 · React Native 0.88 · React 19.3.0 · TypeScript 6 · Expo Router (JS tabs from `expo-router/js-tabs`) ·
TanStack Query 5 (same version as the web apps) · `expo-secure-store` · `expo-document-picker` · `expo-print` · `expo-symbols` · `expo-font` + Inter / IBM Plex Sans Arabic ·
Jest 30 (`jest-expo`) + React Native Testing Library 14.

## Project layout

```
src/
├── app/          routes only, thin: _layout.tsx (providers), (tabs)/ (five tabs), +not-found.tsx
├── components/   reusable UI (AppText, Screen, Card, Section, ListItem, StatusChip, states, QueryBoundary…)
├── features/     <feature>/ types.ts, <feature>Api.ts, <feature>Mock.ts (data-only layer: *Store.ts), hooks, screens
│                 attendance, auth, documents, holidays, home, leave, notifications, payroll, profile, requests, team
├── hooks/        app-wide hooks (useRefresh)
├── services/api/ ApiError / ListParams / Paginated, queryClient, mock/ toolkit (mockRequest, store, collection)
├── services/auth/ permissions + features map, accessToken (decode), credentials (current token), tokenStorage
├── i18n/         messages.ts (EN + AR), I18nProvider (useI18n), format.ts, locales.ts
├── theme/        tokens.ts, typography.ts
├── types/ utils/ app-wide shapes and local-date helpers
└── test/         setup.ts, clock.ts, auth.ts (tokens, sessions), route tests
```

Create folders only when their first code is written. Import app code with `@/`. `@datahub/shared-types` only for types
both frontends really consume; everything else is app-owned.

## Data flow — UI → hook → API service → mock

1. Screens and components use feature **hooks**; hooks own server state with TanStack Query (keys
   `['<feature>', <resource>, …]`). Never copy loading/error state into `useState`.
2. `<feature>Api.ts` is the only data entry point: typed, wrapped in `mockRequest`, throws `ApiError`, lists take
   `ListParams` (1-based) and return `Paginated<T>`. It takes no employee id for "my" data — the backend derives it
   from the access token. Pass `requires` (from `FEATURE_PERMISSIONS`) so the mock enforces the permission.
3. `<feature>Mock.ts` holds fictional data and business rules; mocks may import each other (no cycles —
   `import/no-cycle`; attendance reads `leaveStore`, `leaveMock` reads attendance). UI and hooks cannot import `*Mock`
   or `*Store` files (ESLint).
4. A new stateful mock exports a `reset…Mock()` and registers it in `test/setup.ts`. Keep data in memory only.
5. Replacing the backend = rewriting `*Api.ts` bodies. Never invent endpoints.

## UI rules

- Text goes through `AppText`, icons through `Icon` (add a semantic name with both SF and Material symbols). Colours,
  spacing and radii come from `theme/` — no raw hex values. Colours follow the Admin Portal's violet tokens.
- Every data view has loading, empty and error + retry states (`QueryBoundary`, `EmptyState`).
- Touch targets ≥ 48 (`layout.touchTarget`); controls need an accessibility role and label.
- Show only what exists and what the user may use: no dead buttons or fake actions. Never present location,
  biometrics, push notifications, file upload or payment as working.
- Important actions are confirmed (`utils/confirm.ts`); forms show the backend's field reasons
  (`i18n/errorText.ts`, codes translated in `i18n/sections/reasons.ts`). Detail screens use `<Screen detail>`.

## Features and rules (all simulated)

Routes: five tabs; detail screens are root stack screens, each inside `Stack.Protected` for its feature
(`services/auth/features.ts`). Rules come from the Admin Portal; where it has none, the gap is listed here.

- **Home:** one query per section (loads, fails, retries alone); unpermitted sections are not rendered or fetched. A
  holiday is only noted — the shift schedule decides working days. An account without an employee record gets one
  message. Managers get a team section.
- **Attendance:** today has only what the employee punches (simulated, confirmed); past days are generated. Punch window
  4 h before start to 12 h after end, no double punches, none on leave; four months of history. **Gaps:** no self
  check-in permission (`hr.attendance.view.own` stands in); correction requests have no Admin workflow — they stay
  pending and only the employee cancels them.
- **Leave:** Admin's types, allocation, day counting, validation and balance (remaining = allocated − used − pending).
  The employee cancels pending leave, and approved leave before it starts. Attachments record name and size only.
  Drafts and editing are not offered.
- **Payroll:** own payslips of approved / paid months; integer minor units (`money.ts`); "Print or save as PDF" uses the
  system dialog with escaped HTML, so the app writes no salary file.
- **Documents:** own documents and expiry (30 days = expiring soon). Files are simulated: no preview or download;
  upload needs HR permission and is not offered.
- **Team and approvals:** team permission = managed departments, organisation permission = everyone; never one's own
  request; only pending ones; rejection needs a reason (5–300). Work data only. **Gap:** the approval comment is a
  mobile requirement the Admin Portal lacks; approvers cancelling approved leave is not offered.
- **Notifications:** per-user inbox; creating and deciding leave adds entries. No Admin feed and no push service yet.
- **Requests:** leave and attendance corrections; the Admin Portal has no document or other service requests.

## Internationalisation (EN/AR, LTR/RTL)

- Every UI string lives in `src/i18n/messages.ts` or a feature file in `src/i18n/sections/`, for both languages; counted nouns are functions (Hermes has no
  `Intl.PluralRules`). Localized data uses `pick()`, numbers/dates `format.*` (Arabic keeps Latin digits).
- The language follows the device. The `expo-localization` plugin (`supportsRTL`, `supportedLocales`) lets React Native
  mirror the layout. An in-app switch (not built) must persist the choice, call `I18nManager.forceRTL` and reload; Expo
  Go does not keep that override.
- Direction-agnostic styles only: `start`/`end`, `marginStart`, `paddingEnd`. Directional icons use `Icon name="forward"`.
- Check Arabic on a device: tests cannot see clipped or mirrored layout (a status pill once lost its second word on
  Android; hence `numberOfLines={1}` in `StatusChip`).

## Authentication (`features/auth`, `services/auth`)

The DataHub Workspace is the only sign-in; this app has no password form and no sign-in backend.

- **Adapter** (`AuthAdapter`: signIn / refresh / signOut → tokens). `authAdapter.ts` is `devAuthMock` under `__DEV__` and
  `null` otherwise: production builds contain no development sign-in and say sign-in is unavailable. Keep the `require`
  inside the `__DEV__` test; after changing it, export a production bundle and search it for `datahub-hr-dev-only`.
- **Next:** a Workspace adapter (Authorization Code + PKCE, native redirect on the `datahubhr` scheme). The Workspace does
  not offer it yet; its refresh token is a browser-only cookie. Never invent endpoints.
- **Session** = user, first known role, permissions and expiry read from the access token (decoded only; the backend
  verifies it). A user without an HR role is refused. Only tokens are stored, only in `expo-secure-store`
  (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`); a storage failure leaves an in-memory session.
- `AuthProvider` restores, renews 60 s before expiry (also on return to the foreground and after `UNAUTHORIZED`), ends at
  expiry, and on every sign-out removes tokens and clears the query cache. Sign-out is confirmed.
- **Access:** `services/auth/permissions.ts` copies the Admin Portal's ids and interim fallbacks (keep in step);
  `services/auth/features.ts` is the only feature → permission map. UI asks `useAccess().canUse(feature)`, never a role
  name. Protected tabs use `Tabs.Protected`; signed-in / signed-out screens use `Stack.Protected`. UI only — the backend
  must enforce the same.
- **Profile** is read-only (only `organization.employees.manage` edits employees). The owner sees their own personal
  details — to be confirmed by the backend; the Admin Portal only rules on reading others'.

## Rules

- **Dependencies:** add packages with `npx expo install <pkg>` from this folder. Never add `react-dom`, MUI,
  Emotion, React Router or web UI kits — ESLint blocks them (`no-restricted-imports`).
- Never import another app's code.
- Keep `metro.config.js` watching only the root `node_modules` and `packages/shared-types`.
- Work on HR stays inside this folder.
- Tests live next to the code (never inside `src/app/`); screen tests use `renderRouter` (awaited), `freezeDate` and
  `storeSession` / `requestAs` (`test/auth.ts`). Expo Router's test renderer carries navigation state between renders:
  after a sign-out test a later render can come up blank, so keep such a test last or in its own file. Use
  `Alert.alert`'s latest call (`mock.calls.at(-1)`). Test tokens live 15 minutes: moving the clock further ends the
  session. The refresh control is mocked — call its handler through the scroll view (`dashboard.test.tsx`).
- Before finishing: `npm run typecheck --workspace=apps/datahub-hr`, `npm run lint:hr`,
  `npm test --workspace=apps/datahub-hr`, `npm run config:hr` and `npm run doctor:hr` (must pass 20/20).
- If typecheck rejects a route that exists, `.expo/types` is stale: start the dev server once to regenerate it.

## Before the first native/store build (needs product-owner input)

`app.json` currently has no `android.package` / `ios.bundleIdentifier`, there is no `eas.json` / EAS project,
and `assets/` holds Expo's template icons (`splash-icon.png` is not referenced; no splash config). Development
with Expo Go is unaffected. Needed: reverse-domain identifiers, an Expo account for `eas init`, and DataHubHR
icon/adaptive-icon/splash artwork with brand colours.
