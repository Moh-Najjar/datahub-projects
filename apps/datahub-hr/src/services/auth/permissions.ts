/*
 * Roles and permissions — the backend's names (the access token's `permission` claims), copied from the Admin Portal's
 * `core/config/permissions.ts` so both frontends share one vocabulary. Keep the two in step.
 *
 * THIS IS NOT SECURITY. The app uses permissions only to decide what to show; the backend enforces authorization.
 */

export const ROLES = [
  'system-admin',
  'hr-admin',
  'hr-manager',
  'department-manager',
  'employee',
  'recruiter',
  'payroll-officer',
] as const;

export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  'hr.dashboard.view',
  'hr.profile.view',
  'organization.employees.view',
  'hr.employees.view.team',
  /** Personal details (birth date, gender, nationality, marital status, personal contact, address, emergency contact, identity documents). */
  'hr.employees.view.personal',
  'organization.employees.manage',
  'organization.departments.view',
  'organization.departments.manage',
  'hr.attendance.view',
  'hr.attendance.view.team',
  'hr.attendance.view.own',
  'hr.attendance.manage',
  'hr.leave.view',
  'hr.leave.view.team',
  'hr.leave.view.own',
  'hr.leave.request',
  'hr.leave.approve',
  'hr.leave.approve.team',
  'hr.policies.manage',
  'hr.payroll.view',
  /** Own compensation, payslips (approved runs only) and payroll history. */
  'hr.payroll.view.own',
  'hr.payroll.manage',
  /** Approve or reject payroll runs submitted for approval (never one's own run). */
  'hr.payroll.approve',
  'recruitment.jobs.view',
  /** Requisitions of the departments the user manages (or where they are the hiring manager) and those candidates — read-only, no salaries or offers. */
  'hr.recruitment.view.team',
  'recruitment.jobs.manage',
  'hr.performance.view',
  /** The team's goals, reviews and development plans (departments the user manages). */
  'hr.performance.view.team',
  /** Own goals, self-assessments, review results and development plans. */
  'hr.performance.view.own',
  'hr.performance.manage',
  /** Write manager reviews, goals and development plans for the user's team. */
  'hr.performance.review.team',
  /** Review cycles, templates, competencies and the rating scale (performance configuration). */
  'hr.performance.config.manage',
  'hr.documents.view',
  /** Documents of the departments the user manages: standard confidentiality, manager-visible categories only. */
  'hr.documents.view.team',
  /** Own documents of employee-visible categories (never internal HR notes). */
  'hr.documents.view.own',
  'hr.documents.manage',
  /** Document categories, required-document rules and the expiry warning threshold. */
  'hr.documents.config.manage',
  'hr.reports.view',
  /** Reports on the departments the user manages (team scope of each source module; no payroll, no organization-wide views). */
  'hr.reports.view.team',
  'hr.settings.manage',
  'identity.users.manage',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

/*
 * Permissions the backend does not issue yet, granted from their nearest existing permission (agreed interim mapping).
 * Remove an entry once the backend puts the `hr.*` id in its tokens.
 */
export const INTERIM_FALLBACKS: Partial<Record<Permission, readonly string[] | 'everyone'>> = {
  'hr.profile.view': 'everyone',
  'hr.employees.view.team': ['hr.attendance.view.team'],
  'hr.employees.view.personal': ['organization.employees.manage'],
  'hr.recruitment.view.team': ['recruitment.applications.view'],
  'hr.reports.view': ['hr.dashboard.view'],
  'hr.reports.view.team': ['hr.attendance.view.team'],
  'hr.settings.manage': ['hr.policies.manage'],
};

/** A token's permission claims → the portal permissions they grant (unknown ids dropped, interim fallbacks added). */
export function permissionsFromToken(claims: readonly string[]): Permission[] {
  return PERMISSIONS.filter((p) => {
    if (claims.includes(p)) return true;
    const fallback = INTERIM_FALLBACKS[p];
    return fallback === 'everyone' || (fallback?.some((c) => claims.includes(c)) ?? false);
  });
}

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
