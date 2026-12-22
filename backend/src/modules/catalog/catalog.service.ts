import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, WorkshopStatus } from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser, WorkshopContext } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateWorkshopServiceInput,
  ListCatalogServicesQuery,
  UpdateWorkshopServiceInput,
} from './catalog.schemas';

@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listCategories() {
    const categories = await this.prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        sortOrder: true,
        _count: {
          select: {
            services: {
              where: {
                isActive: true,
                workshop: { status: WorkshopStatus.ACTIVE },
              },
            },
          },
        },
      },
    });

    return categories.map(({ _count, ...cat }) => ({
      ...cat,
      serviceCount: _count.services,
    }));
  }

  async listPublicServices(query: ListCatalogServicesQuery) {
    const services = await this.prisma.service.findMany({
      where: {
        isActive: true,
        workshop: { status: WorkshopStatus.ACTIVE },
        ...(query.workshopId ? { workshopId: query.workshopId } : {}),
        ...(query.categorySlug ? { category: { slug: query.categorySlug, isActive: true } } : {}),
        ...(query.search
          ? {
              OR: [
                { name: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ name: 'asc' }],
      take: query.limit,
      select: {
        id: true,
        name: true,
        description: true,
        basePrice: true,
        durationMinutes: true,
        category: { select: { id: true, slug: true, name: true } },
        workshop: { select: { id: true, slug: true, name: true } },
      },
    });

    return services.map((s) => ({
      ...s,
      basePrice: Number(s.basePrice),
    }));
  }

  async listWorkshopServices(ctx: WorkshopContext) {
    const services = await this.prisma.service.findMany({
      where: { workshopId: ctx.workshopId },
      orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        description: true,
        basePrice: true,
        durationMinutes: true,
        isActive: true,
        categoryId: true,
        category: { select: { id: true, slug: true, name: true } },
        createdAt: true,
        updatedAt: true,
      },
    });

    return services.map((s) => ({
      ...s,
      basePrice: Number(s.basePrice),
    }));
  }

  async createWorkshopService(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    input: CreateWorkshopServiceInput,
  ) {
    const category = await this.prisma.serviceCategory.findFirst({
      where: { id: input.categoryId, isActive: true },
      select: { id: true },
    });
    if (!category) {
      throw new NotFoundException('Service category not found');
    }

    const created = await this.prisma.service.create({
      data: {
        workshopId: ctx.workshopId,
        categoryId: input.categoryId,
        name: input.name,
        description: input.description ?? null,
        basePrice: new Prisma.Decimal(input.basePrice),
        durationMinutes: input.durationMinutes,
        isActive: input.isActive,
      },
      include: {
        category: { select: { id: true, slug: true, name: true } },
      },
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'SERVICE_CREATED',
      entityType: 'Service',
      entityId: created.id,
      metadata: { name: created.name, basePrice: input.basePrice },
    });

    return {
      ...created,
      basePrice: Number(created.basePrice),
    };
  }

  async updateWorkshopService(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    id: string,
    input: UpdateWorkshopServiceInput,
  ) {
    const existing = await this.prisma.service.findFirst({
      where: { id, workshopId: ctx.workshopId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException('Service not found');
    }

    if (input.categoryId !== undefined) {
      const category = await this.prisma.serviceCategory.findFirst({
        where: { id: input.categoryId, isActive: true },
        select: { id: true },
      });
      if (!category) {
        throw new NotFoundException('Service category not found');
      }
    }

    const updated = await this.prisma.service.update({
      where: { id: existing.id },
      data: {
        ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.basePrice !== undefined ? { basePrice: new Prisma.Decimal(input.basePrice) } : {}),
        ...(input.durationMinutes !== undefined ? { durationMinutes: input.durationMinutes } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      include: {
        category: { select: { id: true, slug: true, name: true } },
      },
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'SERVICE_UPDATED',
      entityType: 'Service',
      entityId: updated.id,
    });

    return {
      ...updated,
      basePrice: Number(updated.basePrice),
    };
  }

  async deactivateWorkshopService(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    id: string,
  ) {
    const existing = await this.prisma.service.findFirst({
      where: { id, workshopId: ctx.workshopId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException('Service not found');
    }

    await this.prisma.service.update({
      where: { id: existing.id },
      data: { isActive: false },
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'SERVICE_DEACTIVATED',
      entityType: 'Service',
      entityId: existing.id,
    });

    return { id: existing.id, isActive: false };
  }
}
