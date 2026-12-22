import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NotificationType, type Prisma } from '@prisma/client';
import type { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  it('uses provided transaction client when creating a notification', async () => {
    let usedTx = false;
    let usedDefault = false;
    const mockPrisma = {
      notification: {
        create: async () => {
          usedDefault = true;
          return { id: 'n-default' };
        },
      },
    } as unknown as PrismaService;
    const mockTx = {
      notification: {
        create: async () => {
          usedTx = true;
          return { id: 'n-tx' };
        },
      },
    } as unknown as Prisma.TransactionClient;

    const service = new NotificationsService(mockPrisma);
    const result = await service.create(
      {
        userId: 'user-1',
        type: NotificationType.BOOKING,
        title: 'Booked',
        body: 'Slot confirmed',
        entityRef: 'appt-1',
      },
      mockTx,
    );

    assert.equal(result.id, 'n-tx');
    assert.equal(usedTx, true);
    assert.equal(usedDefault, false);
  });

  it('skips DB call on empty createMany and supports unreadOnly filtering', async () => {
    let createManyCalled = false;
    let receivedWhere: unknown = null;
    const mockPrisma = {
      notification: {
        createMany: async () => {
          createManyCalled = true;
          return { count: 0 };
        },
        findMany: async ({ where }: { where: unknown }) => {
          receivedWhere = where;
          return [];
        },
        count: async () => 3,
        updateMany: async () => ({ count: 2 }),
      },
    } as unknown as PrismaService;

    const service = new NotificationsService(mockPrisma);
    assert.deepEqual(await service.createMany([]), { count: 0 });
    assert.equal(createManyCalled, false);

    await service.listForUser('user-1', { limit: 10, unreadOnly: 'true' });
    assert.deepEqual(receivedWhere, { userId: 'user-1', readAt: null });

    assert.deepEqual(await service.getUnreadCount('user-1'), { unreadCount: 3 });
    assert.deepEqual(await service.markAllRead('user-1'), { updatedCount: 2 });
  });
});
