import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, WorkshopStatus } from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser, WorkshopContext } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateBranchInput,
  ListWorkshopsQuery,
  UpdateBranchInput,
} from './workshops.schemas';

@Injectable()
export class WorkshopsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listPublic(query: ListWorkshopsQuery) {
    const where: Prisma.WorkshopProfileWhereInput = {
      status: WorkshopStatus.ACTIVE,
      ...(query.city
        ? {
            branches: {
              some: {
                isActive: true,
                city: { equals: query.city, mode: 'insensitive' },
              },
            },
          }
        : {}),
      ...(query.categorySlug
        ? {
            services: {
              some: {
                isActive: true,
                category: { slug: query.categorySlug, isActive: true },
              },
            },
          }
        : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { description: { contains: query.search, mode: 'insensitive' } },
              {
                branches: {
                  some: {
                    isActive: true,
                    OR: [
                      { city: { contains: query.search, mode: 'insensitive' } },
                      { area: { contains: query.search, mode: 'insensitive' } },
                    ],
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [workshops, total] = await Promise.all([
      this.prisma.workshopProfile.findMany({
        where,
        skip: query.offset,
        take: query.limit,
        orderBy: { name: 'asc' },
        select: {
          id: true,
          slug: true,
          name: true,
          description: true,
          verifiedAt: true,
          branches: {
            where: { isActive: true },
            orderBy: [{ isPrimary: 'desc' }, { name: 'asc' }],
            take: 1,
            select: {
              id: true,
              name: true,
              area: true,
              city: true,
              state: true,
              latitude: true,
              longitude: true,
            },
          },
          _count: {
            select: {
              services: { where: { isActive: true } },
              reviews: { where: { isVisible: true } },
            },
          },
        },
      }),
      this.prisma.workshopProfile.count({ where }),
    ]);

    const workshopIds = workshops.map((w) => w.id);
    const ratingGroups =
      workshopIds.length > 0
        ? await this.prisma.review.groupBy({
            by: ['workshopId'],
            where: { workshopId: { in: workshopIds }, isVisible: true },
            _avg: { rating: true },
            _count: { id: true },
          })
        : [];
    const ratingMap = new Map(
      ratingGroups.map((g) => [
        g.workshopId,
        {
          averageRating: g._avg.rating ? Number(g._avg.rating.toFixed(1)) : null,
          reviewCount: g._count.id,
        },
      ]),
    );

    const items = workshops.map(({ branches, _count, ...workshop }) => {
      const primaryBranch = branches[0] ?? null;
      const stats = ratingMap.get(workshop.id) ?? {
        averageRating: null,
        reviewCount: _count.reviews,
      };
      return {
        ...workshop,
        primaryBranch: primaryBranch
          ? {
              ...primaryBranch,
              latitude: primaryBranch.latitude !== null ? Number(primaryBranch.latitude) : null,
              longitude: primaryBranch.longitude !== null ? Number(primaryBranch.longitude) : null,
            }
          : null,
        serviceCount: _count.services,
        averageRating: stats.averageRating,
        reviewCount: stats.reviewCount,
      };
    });

    return { items, total, limit: query.limit, offset: query.offset };
  }

  async getPublicBySlug(slug: string) {
    const workshop = await this.prisma.workshopProfile.findFirst({
      where: { slug, status: WorkshopStatus.ACTIVE },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        phone: true,
        email: true,
        website: true,
        verifiedAt: true,
        branches: {
          where: { isActive: true },
          orderBy: [{ isPrimary: 'desc' }, { name: 'asc' }],
          select: {
            id: true,
            name: true,
            isPrimary: true,
            addressLine1: true,
            area: true,
            city: true,
            state: true,
            postalCode: true,
            country: true,
            latitude: true,
            longitude: true,
            openingHours: true,
          },
        },
        services: {
          where: { isActive: true },
          orderBy: [{ name: 'asc' }],
          select: {
            id: true,
            name: true,
            description: true,
            basePrice: true,
            durationMinutes: true,
            category: { select: { id: true, slug: true, name: true } },
          },
        },
      },
    });

    if (!workshop) {
      throw new NotFoundException('Workshop not found');
    }

    const ratingAgg = await this.prisma.review.aggregate({
      where: { workshopId: workshop.id, isVisible: true },
      _avg: { rating: true },
      _count: { id: true },
    });

    return {
      ...workshop,
      branches: workshop.branches.map((b) => ({
        ...b,
        latitude: b.latitude !== null ? Number(b.latitude) : null,
        longitude: b.longitude !== null ? Number(b.longitude) : null,
      })),
      services: workshop.services.map((s) => ({
        ...s,
        basePrice: Number(s.basePrice),
      })),
      averageRating: ratingAgg._avg.rating ? Number(ratingAgg._avg.rating.toFixed(1)) : null,
      reviewCount: ratingAgg._count.id,
    };
  }

  async listBranches(ctx: WorkshopContext) {
    const branches = await this.prisma.workshopBranch.findMany({
      where: { workshopId: ctx.workshopId },
      orderBy: [{ isPrimary: 'desc' }, { name: 'asc' }],
    });

    return branches.map((b) => ({
      ...b,
      latitude: b.latitude !== null ? Number(b.latitude) : null,
      longitude: b.longitude !== null ? Number(b.longitude) : null,
    }));
  }

  async createBranch(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    input: CreateBranchInput,
  ) {
    const created = await this.prisma.$transaction(async (tx) => {
      if (input.isPrimary) {
        await tx.workshopBranch.updateMany({
          where: { workshopId: ctx.workshopId, isPrimary: true },
          data: { isPrimary: false },
        });
      }

      return tx.workshopBranch.create({
        data: {
          workshopId: ctx.workshopId,
          name: input.name,
          isPrimary: input.isPrimary,
          addressLine1: input.addressLine1,
          area: input.area ?? null,
          city: input.city,
          state: input.state ?? null,
          postalCode: input.postalCode ?? null,
          country: input.country,
          latitude: input.latitude !== undefined ? new Prisma.Decimal(input.latitude) : null,
          longitude: input.longitude !== undefined ? new Prisma.Decimal(input.longitude) : null,
          slotCapacity: input.slotCapacity,
        },
      });
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'BRANCH_CREATED',
      entityType: 'WorkshopBranch',
      entityId: created.id,
      metadata: { name: created.name, city: created.city },
    });

    return {
      ...created,
      latitude: created.latitude !== null ? Number(created.latitude) : null,
      longitude: created.longitude !== null ? Number(created.longitude) : null,
    };
  }

  async updateBranch(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    id: string,
    input: UpdateBranchInput,
  ) {
    const existing = await this.prisma.workshopBranch.findFirst({
      where: { id, workshopId: ctx.workshopId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException('Branch not found');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (input.isPrimary) {
        await tx.workshopBranch.updateMany({
          where: { workshopId: ctx.workshopId, isPrimary: true, id: { not: existing.id } },
          data: { isPrimary: false },
        });
      }

      return tx.workshopBranch.update({
        where: { id: existing.id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.isPrimary !== undefined ? { isPrimary: input.isPrimary } : {}),
          ...(input.addressLine1 !== undefined ? { addressLine1: input.addressLine1 } : {}),
          ...(input.area !== undefined ? { area: input.area } : {}),
          ...(input.city !== undefined ? { city: input.city } : {}),
          ...(input.state !== undefined ? { state: input.state } : {}),
          ...(input.postalCode !== undefined ? { postalCode: input.postalCode } : {}),
          ...(input.latitude !== undefined
            ? { latitude: input.latitude !== null ? new Prisma.Decimal(input.latitude) : null }
            : {}),
          ...(input.longitude !== undefined
            ? { longitude: input.longitude !== null ? new Prisma.Decimal(input.longitude) : null }
            : {}),
          ...(input.slotCapacity !== undefined ? { slotCapacity: input.slotCapacity } : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
      });
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'BRANCH_UPDATED',
      entityType: 'WorkshopBranch',
      entityId: updated.id,
    });

    return {
      ...updated,
      latitude: updated.latitude !== null ? Number(updated.latitude) : null,
      longitude: updated.longitude !== null ? Number(updated.longitude) : null,
    };
  }
}
