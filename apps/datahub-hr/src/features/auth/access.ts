import { useAuth } from '@/features/auth/AuthProvider';
import { isAllowed, type Feature } from '@/services/auth/features';
import type { Permission } from '@/services/auth/permissions';

/** What the signed-in user may see (UI only). */
export function useAccess() {
  const { state } = useAuth();
  const permissions = state.status === 'signedIn' ? state.session.permissions : null;
  return {
    can: (permission: Permission) => !!permissions?.includes(permission),
    canUse: (feature: Feature) => !!permissions && isAllowed(feature, permissions),
  };
}
