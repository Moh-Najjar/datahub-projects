import type { Permission } from '@/services/auth/permissions';

/*
 * The ONE map from app features to permissions. Tabs, Home sections and quick actions (through `useAccess`) and the API
 * requirements all read it — screens never name permissions or roles themselves. The backend enforces authorization.
 */

/** A feature is available with ANY of its permissions; an empty list means every signed-in user. */
export const FEATURE_PERMISSIONS = {
  requests: ['hr.leave.view.own'],
  attendance: ['hr.attendance.view.own'],
  leave: ['hr.leave.view.own'],
  requestLeave: ['hr.leave.request'],
  notifications: [],
  profile: ['hr.profile.view'],
  payroll: ['hr.payroll.view.own'],
  documents: ['hr.documents.view.own'],
  /* Manager (team scope) and HR (organisation scope). */
  team: ['hr.attendance.view.team', 'hr.leave.view.team', 'hr.attendance.view', 'hr.leave.view'],
  teamAttendance: ['hr.attendance.view.team', 'hr.attendance.view'],
  teamLeave: ['hr.leave.view.team', 'hr.leave.view'],
  approvals: ['hr.leave.approve.team', 'hr.leave.approve'],
} as const satisfies Record<string, readonly Permission[]>;

export type Feature = keyof typeof FEATURE_PERMISSIONS;

export function isAllowed(feature: Feature, permissions: readonly Permission[]): boolean {
  const anyOf: readonly Permission[] = FEATURE_PERMISSIONS[feature];
  return anyOf.length === 0 || anyOf.some((p) => permissions.includes(p));
}
