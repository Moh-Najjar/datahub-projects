import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SESSION_STORAGE_KEY } from '@/core/context/authContext';
import i18n from '@/i18n';
import { demoAccount, renderApp, storeSessionFor } from '@/test/renderApp';

/** jsdom cannot leave the page: record cross-origin navigations instead. */
function stubLocation() {
  const assign = vi.fn();
  const replace = vi.fn();
  vi.stubGlobal('location', { ...window.location, assign, replace });
  return { assign, replace };
}

afterEach(() => vi.unstubAllGlobals());

describe('no sign-in page here (the DataHub Workspace sign-in is the only one)', () => {
  it('the old /login address goes to the Workspace sign-in — no form, no demo accounts', async () => {
    const { replace } = stubLocation();
    renderApp('/login');
    await waitFor(() => expect(replace).toHaveBeenCalledWith('http://localhost:3000/workspace/open/hr-admin/'));
    expect(document.querySelector('input, form')).toBeNull();
    expect(screen.queryByText(/Demo accounts/)).toBeNull();
  });

  it('sends Arabic users to the Arabic Workspace sign-in', async () => {
    await i18n.changeLanguage('ar');
    const { replace } = stubLocation();
    renderApp('/login');
    await waitFor(() => expect(replace).toHaveBeenCalledWith('http://localhost:3000/ar/workspace/open/hr-admin/'));
  });
});

describe('protected routes and sign-out', () => {
  it('sends signed-out users to the Workspace', async () => {
    const { replace } = stubLocation();
    renderApp('/profile');
    await waitFor(() => expect(replace).toHaveBeenCalledWith('http://localhost:3000/workspace/open/hr-admin/'));
  });

  it('ignores an expired stored session', async () => {
    const { replace } = stubLocation();
    storeSessionFor('system-admin', -1000);
    renderApp('/dashboard');
    await waitFor(() => expect(replace).toHaveBeenCalledWith('http://localhost:3000/workspace/open/hr-admin/'));
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('signs out through the Workspace: clears this session and ends the central one', async () => {
    const { user, router } = renderApp('/dashboard', { as: 'hr-admin' });
    const { assign, replace } = stubLocation();
    await user.click(await screen.findByRole('button', { name: `Account menu for ${demoAccount('hr-admin').name.en}` }));
    await user.click(within(await screen.findByRole('menu')).getByRole('menuitem', { name: 'Sign out' }));
    expect(assign).toHaveBeenCalledWith('http://localhost:3000/workspace/logout/');
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    // Regression: sending the signed-out page to the Workspace sign-in here would replace the logout navigation.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(replace).not.toHaveBeenCalled();
    expect(router.state.location.pathname).toBe('/dashboard');
  });

  it('the top bar links back to the DataHub Workspace (in the user language)', async () => {
    const { user } = renderApp('/dashboard', { as: 'hr-admin' });
    const link = await screen.findByRole('link', { name: 'DataHub Portals' });
    expect(link.getAttribute('href')).toBe('http://localhost:3000/workspace/');
    await user.click(screen.getByRole('button', { name: 'Switch to العربية' }));
    expect((await screen.findByRole('link', { name: 'بوابات داتا هب' })).getAttribute('href')).toBe('http://localhost:3000/ar/workspace/');
  });

  it('redirects signed-in users away from /login', async () => {
    const { router } = renderApp('/login', { as: 'employee' });
    await waitFor(() => expect(router.state.location.pathname).toBe('/profile'));
  });
});
