import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/core/context/authContext';

/**
 * Shows `signedOut` (the redirect to the Workspace sign-in) to signed-out users.
 * UI routing only — protected data must be protected by the backend.
 */
export function RequireAuth({ signedOut, children }: { signedOut: ReactNode; children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : signedOut;
}

/** For the old `/login` address: signed in → the landing page `fallback`; signed out → `children` (to the Workspace). */
export function RedirectIfAuthenticated({ fallback, children }: { fallback: string; children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to={fallback} replace /> : children;
}
