import { AdminRoleType } from '@prisma/client';

export type AdminPermission =
  | 'MANAGE_ADMINS'
  | 'VIEW_OVERVIEW'
  | 'MANAGE_USERS'
  | 'VERIFY_WORKSHOPS'
  | 'MONITOR_BOOKINGS'
  | 'MANAGE_SUPPORT'
  | 'MANAGE_DISPUTES'
  | 'MANAGE_PAYMENTS'
  | 'MODERATE_CONTENT'
  | 'VIEW_AI_OPS'
  | 'APPROVE_AI_ACTIONS'
  | 'VIEW_AUDIT_LOGS';

export const ADMIN_ROLE_PERMISSIONS: Record<AdminRoleType, readonly AdminPermission[]> = {
  SUPER_ADMIN: [
    'MANAGE_ADMINS',
    'VIEW_OVERVIEW',
    'MANAGE_USERS',
    'VERIFY_WORKSHOPS',
    'MONITOR_BOOKINGS',
    'MANAGE_SUPPORT',
    'MANAGE_DISPUTES',
    'MANAGE_PAYMENTS',
    'MODERATE_CONTENT',
    'VIEW_AI_OPS',
    'APPROVE_AI_ACTIONS',
    'VIEW_AUDIT_LOGS',
  ],
  PLATFORM_ADMIN: [
    'VIEW_OVERVIEW',
    'MANAGE_USERS',
    'VERIFY_WORKSHOPS',
    'MONITOR_BOOKINGS',
    'MANAGE_SUPPORT',
    'MANAGE_DISPUTES',
    'MODERATE_CONTENT',
    'VIEW_AI_OPS',
    'APPROVE_AI_ACTIONS',
    'VIEW_AUDIT_LOGS',
  ],
  OPERATIONS_MANAGER: [
    'VIEW_OVERVIEW',
    'MONITOR_BOOKINGS',
    'MANAGE_DISPUTES',
    'VIEW_AI_OPS',
    'VIEW_AUDIT_LOGS',
  ],
  SUPPORT_AGENT: ['VIEW_OVERVIEW', 'MANAGE_SUPPORT', 'VIEW_AI_OPS'],
  VERIFICATION_OFFICER: ['VIEW_OVERVIEW', 'VERIFY_WORKSHOPS', 'VIEW_AI_OPS', 'VIEW_AUDIT_LOGS'],
  FINANCE_ADMIN: ['VIEW_OVERVIEW', 'MANAGE_PAYMENTS', 'VIEW_AI_OPS', 'VIEW_AUDIT_LOGS'],
};

export function hasAdminPermissions(
  role: AdminRoleType,
  required: readonly AdminPermission[],
): boolean {
  const granted = ADMIN_ROLE_PERMISSIONS[role];
  return required.every((perm) => granted.includes(perm));
}
