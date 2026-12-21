import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AdminRoleType } from '@prisma/client';
import { hasAdminPermissions } from './admin-permissions';

describe('admin RBAC permission matrix', () => {
  it('grants SUPER_ADMIN all core permissions', () => {
    assert.equal(
      hasAdminPermissions(AdminRoleType.SUPER_ADMIN, [
        'MANAGE_ADMINS',
        'MANAGE_PAYMENTS',
        'VERIFY_WORKSHOPS',
        'APPROVE_AI_ACTIONS',
      ]),
      true,
    );
  });

  it('prevents SUPPORT_AGENT from managing payments, verifying workshops, or managing admins', () => {
    assert.equal(hasAdminPermissions(AdminRoleType.SUPPORT_AGENT, ['MANAGE_SUPPORT']), true);
    assert.equal(hasAdminPermissions(AdminRoleType.SUPPORT_AGENT, ['MANAGE_PAYMENTS']), false);
    assert.equal(hasAdminPermissions(AdminRoleType.SUPPORT_AGENT, ['VERIFY_WORKSHOPS']), false);
    assert.equal(hasAdminPermissions(AdminRoleType.SUPPORT_AGENT, ['MANAGE_ADMINS']), false);
  });

  it('prevents FINANCE_ADMIN from verifying workshops and VERIFICATION_OFFICER from payments', () => {
    assert.equal(hasAdminPermissions(AdminRoleType.FINANCE_ADMIN, ['MANAGE_PAYMENTS']), true);
    assert.equal(hasAdminPermissions(AdminRoleType.FINANCE_ADMIN, ['VERIFY_WORKSHOPS']), false);
    assert.equal(
      hasAdminPermissions(AdminRoleType.VERIFICATION_OFFICER, ['VERIFY_WORKSHOPS']),
      true,
    );
    assert.equal(
      hasAdminPermissions(AdminRoleType.VERIFICATION_OFFICER, ['MANAGE_PAYMENTS']),
      false,
    );
  });
});
