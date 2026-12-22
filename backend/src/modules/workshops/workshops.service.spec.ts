import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NotFoundException } from '@nestjs/common';
import { Prisma, StaffRole, UserRole } from '@prisma/client';
import type { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser, WorkshopContext } from '../../common/types/auth.types';
import type { PrismaService } from '../../prisma/prisma.service';
import { WorkshopsService } from './workshops.service';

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

describe('WorkshopsService', () => {
  it('merges rating aggregates and converts branch coordinates in listPublic', async () => {
    const mockPrisma = {
      workshopProfile: {
        findMany: async () => [
          {
            id: 'ws-1',
            slug: 'apex-auto',
            name: 'Apex Auto',
            description: 'Independent garage',
            verifiedAt: new Date('2026-01-01T00:00:00Z'),
            branches: [
              {
                id: 'b1',
                name: 'Main Bay',
                area: 'Indiranagar',
                city: 'Bengaluru',
                state: 'KA',
                latitude: new Prisma.Decimal('12.971599'),
                longitude: new Prisma.Decimal('77.594566'),
              },
            ],
            _count: { services: 6, reviews: 4 },
          },
        ],
        count: async () => 1,
      },
      review: {
        groupBy: async () => [
          { workshopId: 'ws-1', _avg: { rating: 4.75 }, _count: { id: 4 } },
        ],
      },
    } as unknown as PrismaService;
    const mockAudit = { record: async () => {} } as unknown as AuditService;

    const service = new WorkshopsService(mockPrisma, mockAudit);
    const result = await service.listPublic({ limit: 20, offset: 0 });
    assert.equal(result.total, 1);
    assert.equal(result.items[0]?.averageRating, 4.8);
    assert.equal(result.items[0]?.serviceCount, 6);
    assert.equal(result.items[0]?.primaryBranch?.latitude, 12.971599);
    assert.equal(result.items[0]?.primaryBranch?.longitude, 77.594566);
  });

  it('throws NotFoundException when public workshop slug is not found', async () => {
    const mockPrisma = {
      workshopProfile: { findFirst: async () => null },
    } as unknown as PrismaService;
    const mockAudit = { record: async () => {} } as unknown as AuditService;

    const service = new WorkshopsService(mockPrisma, mockAudit);
    await assert.rejects(() => service.getPublicBySlug('missing-slug'), NotFoundException);
  });

  it('demotes existing primary branch when creating a new primary branch', async () => {
    let demoted = false;
    const auditActions: string[] = [];
    const mockPrisma = {
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) =>
        fn({
          workshopBranch: {
            updateMany: async () => {
              demoted = true;
              return { count: 1 };
            },
            create: async () => ({
              id: 'b2',
              workshopId: 'ws-1',
              name: 'West Branch',
              city: 'Bengaluru',
              latitude: null,
              longitude: null,
            }),
          },
        }),
    } as unknown as PrismaService;
    const mockAudit = {
      record: async (entry: { action: string }) => {
        auditActions.push(entry.action);
      },
    } as unknown as AuditService;

    const service = new WorkshopsService(mockPrisma, mockAudit);
    const created = await service.createBranch(ownerUser, workshopCtx, {
      name: 'West Branch',
      isPrimary: true,
      addressLine1: '12 Main Road',
      city: 'Bengaluru',
      country: 'IN',
      slotCapacity: 3,
    });

    assert.equal(demoted, true);
    assert.equal(created.id, 'b2');
    assert.deepEqual(auditActions, ['BRANCH_CREATED']);
  });
});
