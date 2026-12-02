import { render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

afterEach(() => vi.unstubAllGlobals());

describe('App (smoke test)', () => {
  it('boots with the real browser router and sends signed-out users to the Workspace', async () => {
    const replace = vi.fn();
    vi.stubGlobal('location', { ...window.location, replace });
    window.history.replaceState(null, '', '/');
    render(<App />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('http://localhost:3000/workspace/open/hr-admin/'));
  });
});
