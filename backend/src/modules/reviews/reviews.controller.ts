import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, Public, Roles } from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import {
  type CreateReviewInput,
  createReviewSchema,
  type ListWorkshopReviewsQuery,
  listWorkshopReviewsQuerySchema,
  type UpdateReviewInput,
  updateReviewSchema,
} from './reviews.schemas';
import { ReviewsService } from './reviews.service';

@ApiTags('Reviews')
@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get('workshops/:slug/reviews')
  @ApiOperation({ summary: 'List visible verified reviews for an active workshop' })
  listByWorkshopSlug(
    @Param('slug') slug: string,
    @Query(new ZodValidationPipe(listWorkshopReviewsQuerySchema))
    query: ListWorkshopReviewsQuery,
  ) {
    return this.reviews.listByWorkshopSlug(slug, query);
  }

  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER)
  @Get('reviews/mine')
  @ApiOperation({ summary: 'List reviews submitted by the authenticated customer' })
  listMine(@CurrentUser() user: AuthenticatedUser) {
    return this.reviews.listMine(user);
  }

  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER)
  @Post('reviews')
  @ApiOperation({ summary: 'Submit a verified review for a delivered job card' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createReviewSchema)) body: CreateReviewInput,
  ) {
    return this.reviews.create(user, body);
  }

  @ApiBearerAuth()
  @Roles(UserRole.CUSTOMER)
  @Patch('reviews/:id')
  @ApiOperation({ summary: 'Update one of the authenticated customer reviews' })
  updateMine(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateReviewSchema)) body: UpdateReviewInput,
  ) {
    return this.reviews.updateMine(user, id, body);
  }
}
