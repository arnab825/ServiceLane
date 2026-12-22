import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NotFoundException } from '@nestjs/common';
import { Prisma, StaffRole, UserRole } from '@prisma/client';
import type { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser, WorkshopContext } from '../../common/types/auth.types';
import type { PrismaService } from '../../prisma/prisma.service';
import { CatalogService } from './catalog.service';

const ownerUser: AuthenticatedUser = {
  id: 'user-1',
  authUserId: 'auth-1',
  email: 'owner@example.com',
  fullName: 'Owner One',
  role: UserRole.WORKSHOP_OWNER,
  customerProfileId: null,
};

const workshopCtx: WorkshopContext = {
  workshopId: 'ws-1',
  staffMemberId: 'staff-1',
  staffRole: StaffRole.WORKSHOP_OWNER,
  branchId: 'branch-1',
};

describe('CatalogService', () => {
  it('flattens category counts and converts Decimal basePrice to number', async () => {
    const mockPrisma = {
      serviceCategory: {
        findMany: async () => [
          { id: 'c1', slug: 'brakes', name: 'Brakes', description: null, sortOrder: 1, _count: { services: 3 } },
        ],
      },
      service: {
        findMany: async () => [
          {
            id: 's1',
            name: 'Brake Pad Replacement',
            description: null,
            basePrice: new Prisma.Decimal('2499.50'),
            durationMinutes: 90,
            category: { id: 'c1', slug: 'brakes', name: 'Brakes' },
            workshop: { id: 'ws-1', slug: 'apex-auto', name: 'Apex Auto' },
          },
        ],
      },
    } as unknown as PrismaService;
    const mockAudit = { record: async () => {} } as unknown as AuditService;

    const service = new CatalogService(mockPrisma, mockAudit);
    const categories = await service.listCategories();
    assert.deepEqual(categories, [
      { id: 'c1', slug: 'brakes', name: 'Brakes', description: null, sortOrder: 1, serviceCount: 3 },
    ]);

    const services = await service.listPublicServices({ limit: 50 });
    assert.equal(services[0]?.basePrice, 2499.5);
  });

  it('rejects creating a service for a missing or inactive category', async () => {
    const mockPrisma = {
      serviceCategory: { findFirst: async () => null },
    } as unknown as PrismaService;
    const mockAudit = { record: async () => {} } as unknown as AuditService;

    const service = new CatalogService(mockPrisma, mockAudit);
    await assert.rejects(
      () =>
        service.createWorkshopService(ownerUser, workshopCtx, {
          categoryId: '00000000-0000-0000-0000-000000000001',
          name: 'Oil Change',
          basePrice: 1200,
          durationMinutes: 45,
          isActive: true,
        }),
      NotFoundException,
    );
  });

  it('blocks cross-workshop updates and records audit log on deactivate', async () => {
    const auditActions: string[] = [];
    const mockPrisma = {
      service: {
        findFirst: async ({ where }: { where: { id: string; workshopId: string } }) =>
          where.id === 's-owned' && where.workshopId === 'ws-1' ? { id: 's-owned' } : null,
        update: async () => ({ id: 's-owned', isActive: false }),
      },
    } as unknown as PrismaService;
    const mockAudit = {
      record: async (entry: { action: string }) => {
        auditActions.push(entry.action);
      },
    } as unknown as AuditService;

    const service = new CatalogService(mockPrisma, mockAudit);
    await assert.rejects(
      () => service.updateWorkshopService(ownerUser, workshopCtx, 's-other-ws', { name: 'Hack' }),
      NotFoundException,
    );

    const deactivated = await service.deactivateWorkshopService(ownerUser, workshopCtx, 's-owned');
    assert.deepEqual(deactivated, { id: 's-owned', isActive: false });
    assert.deepEqual(auditActions, ['SERVICE_DEACTIVATED']);
  });
});
