import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { JobCardStatus, UserRole } from '@prisma/client';
import type { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import type { PrismaService } from '../../prisma/prisma.service';
import { ReviewsService } from './reviews.service';

const customerUser: AuthenticatedUser = {
  id: 'user-c1',
  authUserId: 'auth-c1',
  email: 'driver@example.com',
  fullName: 'Driver One',
  role: UserRole.CUSTOMER,
  customerProfileId: 'cp-1',
};

describe('ReviewsService', () => {
  it('rejects review creation when customer profile is missing', async () => {
    const service = new ReviewsService({} as PrismaService, {} as AuditService);
    await assert.rejects(
      () =>
        service.create(
          { ...customerUser, customerProfileId: null },
          { jobCardId: '00000000-0000-0000-0000-000000000010', rating: 5 },
        ),
      ForbiddenException,
    );
  });

  it('rejects undelivered or already-reviewed job cards', async () => {
    const mockPrisma = {
      jobCard: {
        findFirst: async ({ where }: { where: { id: string } }) => {
          if (where.id === 'jc-missing') return null;
          if (where.id === 'jc-open') {
            return { id: 'jc-open', workshopId: 'ws-1', status: JobCardStatus.IN_PROGRESS, review: null };
          }
          if (where.id === 'jc-reviewed') {
            return {
              id: 'jc-reviewed',
              workshopId: 'ws-1',
              status: JobCardStatus.DELIVERED,
              review: { id: 'rev-1' },
            };
          }
          return null;
        },
      },
    } as unknown as PrismaService;

    const service = new ReviewsService(mockPrisma, { record: async () => {} } as unknown as AuditService);

    await assert.rejects(
      () => service.create(customerUser, { jobCardId: 'jc-missing', rating: 5 }),
      NotFoundException,
    );
    await assert.rejects(
      () => service.create(customerUser, { jobCardId: 'jc-open', rating: 4 }),
      BadRequestException,
    );
    await assert.rejects(
      () => service.create(customerUser, { jobCardId: 'jc-reviewed', rating: 5 }),
      ConflictException,
    );
  });

  it('creates a verified review for a delivered job card and records an audit log', async () => {
    const auditActions: string[] = [];
    const mockPrisma = {
      jobCard: {
        findFirst: async () => ({
          id: 'jc-done',
          workshopId: 'ws-1',
          status: JobCardStatus.DELIVERED,
          review: null,
        }),
      },
      review: {
        create: async () => ({
          id: 'rev-new',
          workshopId: 'ws-1',
          jobCardId: 'jc-done',
          rating: 5,
          comment: 'Clear estimate and quick turnaround.',
          isVisible: true,
          createdAt: new Date(),
        }),
      },
    } as unknown as PrismaService;
    const mockAudit = {
      record: async (entry: { action: string }) => {
        auditActions.push(entry.action);
      },
    } as unknown as AuditService;

    const service = new ReviewsService(mockPrisma, mockAudit);
    const created = await service.create(customerUser, {
      jobCardId: 'jc-done',
      rating: 5,
      comment: 'Clear estimate and quick turnaround.',
    });

    assert.equal(created.id, 'rev-new');
    assert.deepEqual(auditActions, ['REVIEW_CREATED']);
  });
});
