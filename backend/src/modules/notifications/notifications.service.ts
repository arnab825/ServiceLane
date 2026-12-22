import { Injectable } from '@nestjs/common';
import { type NotificationType, type Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type { ListNotificationsQuery } from './notifications.schemas';

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  entityRef?: string | null;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateNotificationInput, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;
    return db.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        body: input.body,
        entityRef: input.entityRef ?? null,
      },
    });
  }

  async createMany(inputs: CreateNotificationInput[], tx?: Prisma.TransactionClient) {
    if (inputs.length === 0) {
      return { count: 0 };
    }
    const db = tx ?? this.prisma;
    return db.notification.createMany({
      data: inputs.map((input) => ({
        userId: input.userId,
        type: input.type,
        title: input.title,
        body: input.body,
        entityRef: input.entityRef ?? null,
      })),
    });
  }

  listForUser(userId: string, query?: Partial<ListNotificationsQuery>) {
    const limit = query?.limit ?? 50;
    const unreadOnly = query?.unreadOnly === 'true';
    return this.prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly ? { readAt: null } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getUnreadCount(userId: string) {
    const unreadCount = await this.prisma.notification.count({
      where: { userId, readAt: null },
    });
    return { unreadCount };
  }

  markRead(userId: string, id: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });
  }

  async markAllRead(userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { updatedCount: result.count };
  }
}
