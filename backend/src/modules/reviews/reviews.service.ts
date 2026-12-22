import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobCardStatus, WorkshopStatus } from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateReviewInput,
  ListWorkshopReviewsQuery,
  UpdateReviewInput,
} from './reviews.schemas';

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listByWorkshopSlug(slug: string, query: ListWorkshopReviewsQuery) {
    const workshop = await this.prisma.workshopProfile.findFirst({
      where: { slug, status: WorkshopStatus.ACTIVE },
      select: { id: true },
    });
    if (!workshop) {
      throw new NotFoundException('Workshop not found');
    }

    const [items, aggregate] = await Promise.all([
      this.prisma.review.findMany({
        where: { workshopId: workshop.id, isVisible: true },
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          customerProfile: {
            select: {
              user: { select: { fullName: true } },
            },
          },
        },
      }),
      this.prisma.review.aggregate({
        where: { workshopId: workshop.id, isVisible: true },
        _avg: { rating: true },
        _count: { id: true },
      }),
    ]);

    return {
      items: items.map(({ customerProfile, ...review }) => ({
        ...review,
        authorName: customerProfile.user.fullName,
      })),
      averageRating: aggregate._avg.rating ? Number(aggregate._avg.rating.toFixed(1)) : null,
      total: aggregate._count.id,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async listMine(user: AuthenticatedUser) {
    if (!user.customerProfileId) {
      return [];
    }

    return this.prisma.review.findMany({
      where: { customerProfileId: user.customerProfileId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        rating: true,
        comment: true,
        isVisible: true,
        jobCardId: true,
        createdAt: true,
        updatedAt: true,
        workshop: { select: { id: true, slug: true, name: true } },
      },
    });
  }

  async create(user: AuthenticatedUser, input: CreateReviewInput) {
    if (!user.customerProfileId) {
      throw new ForbiddenException('Customer profile is required to submit a review');
    }

    const jobCard = await this.prisma.jobCard.findFirst({
      where: {
        id: input.jobCardId,
        customerProfileId: user.customerProfileId,
      },
      select: {
        id: true,
        workshopId: true,
        status: true,
        review: { select: { id: true } },
      },
    });
    if (!jobCard) {
      throw new NotFoundException('Completed job card not found');
    }

    if (jobCard.status !== JobCardStatus.DELIVERED) {
      throw new BadRequestException('Only delivered repairs can be reviewed');
    }

    if (jobCard.review) {
      throw new ConflictException('A review has already been submitted for this job card');
    }

    const created = await this.prisma.review.create({
      data: {
        workshopId: jobCard.workshopId,
        jobCardId: jobCard.id,
        customerProfileId: user.customerProfileId,
        rating: input.rating,
        comment: input.comment ?? null,
      },
      select: {
        id: true,
        workshopId: true,
        jobCardId: true,
        rating: true,
        comment: true,
        isVisible: true,
        createdAt: true,
      },
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: jobCard.workshopId,
      action: 'REVIEW_CREATED',
      entityType: 'Review',
      entityId: created.id,
      metadata: { jobCardId: jobCard.id, rating: input.rating },
    });

    return created;
  }

  async updateMine(user: AuthenticatedUser, id: string, input: UpdateReviewInput) {
    if (!user.customerProfileId) {
      throw new ForbiddenException('Customer profile is required to update a review');
    }

    const existing = await this.prisma.review.findFirst({
      where: { id, customerProfileId: user.customerProfileId },
      select: { id: true, workshopId: true },
    });
    if (!existing) {
      throw new NotFoundException('Review not found');
    }

    const updated = await this.prisma.review.update({
      where: { id: existing.id },
      data: {
        ...(input.rating !== undefined ? { rating: input.rating } : {}),
        ...(input.comment !== undefined ? { comment: input.comment } : {}),
      },
      select: {
        id: true,
        workshopId: true,
        jobCardId: true,
        rating: true,
        comment: true,
        isVisible: true,
        updatedAt: true,
      },
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: existing.workshopId,
      action: 'REVIEW_UPDATED',
      entityType: 'Review',
      entityId: updated.id,
    });

    return updated;
  }
}
