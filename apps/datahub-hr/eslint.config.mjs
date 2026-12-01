// https://docs.expo.dev/guides/using-eslint/
import expoConfig from 'eslint-config-expo/flat.js';
import { defineConfig } from 'eslint/config';

const APP_BOUNDARIES = [
  {
    group: ['@mui/*', '@emotion/*', 'react-dom', 'react-dom/*', 'react-router', 'react-router-dom', 'stylis', 'stylis-*'],
    message: 'DataHubHR is a React Native app: web UI libraries belong to apps/datahub-website.',
  },
  {
    group: ['**/datahub-website', '**/datahub-website/**', '**/datahub-hr-admin-portal/**', '**/datahub-trainee-app/**'],
    message: 'Apps must not import each other. Share types through @datahub/shared-types.',
  },
];

/** Data flows UI → hook → API service → mock. Only API services, mocks and tests may see mock code. */
const MOCK_BOUNDARY = {
  group: ['**/*Mock', '**/*Store', '**/api/mock/*'],
  // Otherwise `*Store` would also match `expo-secure-store`.
  caseSensitive: true,
  message: 'UI and hooks must not import mock code: go through the feature API service.',
};

export default defineConfig([
  expoConfig,
  {
    name: 'datahub-hr/code-quality',
    rules: {
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'error',
      'import/no-cycle': 'error',
    },
  },
  {
    name: 'datahub-hr/boundaries',
    rules: {
      'no-restricted-imports': ['error', { patterns: [...APP_BOUNDARIES, MOCK_BOUNDARY] }],
    },
  },
  {
    name: 'datahub-hr/mock-consumers',
    files: ['src/**/*Api.ts', 'src/**/*Mock.ts', 'src/**/*Store.ts', 'src/services/api/mock/*.ts', 'src/features/auth/authAdapter.ts', 'src/test/**', 'src/**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: APP_BOUNDARIES }],
    },
  },
  { ignores: ['dist/*', '.expo/*'] },
]);
