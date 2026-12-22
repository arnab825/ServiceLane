import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffRole } from '@prisma/client';
import { WorkshopMemberGuard } from '../../auth/workshop-member.guard';
import {
  CurrentUser,
  CurrentWorkshop,
  Public,
  WorkshopRoles,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { AuthenticatedUser, WorkshopContext } from '../../common/types/auth.types';
import {
  type CreateBranchInput,
  createBranchSchema,
  type ListWorkshopsQuery,
  listWorkshopsQuerySchema,
  type UpdateBranchInput,
  updateBranchSchema,
} from './workshops.schemas';
import { WorkshopsService } from './workshops.service';

@ApiTags('Workshops')
@Controller()
export class WorkshopsController {
  constructor(private readonly workshops: WorkshopsService) {}

  @Public()
  @Get('workshops')
  @ApiOperation({ summary: 'Discover active verified workshops with optional filters' })
  listPublic(
    @Query(new ZodValidationPipe(listWorkshopsQuerySchema)) query: ListWorkshopsQuery,
  ) {
    return this.workshops.listPublic(query);
  }

  @Public()
  @Get('workshops/:slug')
  @ApiOperation({ summary: 'Get public workshop profile by slug' })
  getPublicBySlug(@Param('slug') slug: string) {
    return this.workshops.getPublicBySlug(slug);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @Get('workshop/branches')
  @ApiOperation({ summary: 'List branches for the tenant workshop (Owner only)' })
  listBranches(@CurrentWorkshop() ctx: WorkshopContext) {
    return this.workshops.listBranches(ctx);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @Post('workshop/branches')
  @ApiOperation({ summary: 'Add a branch to the tenant workshop (Owner only)' })
  createBranch(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Body(new ZodValidationPipe(createBranchSchema)) body: CreateBranchInput,
  ) {
    return this.workshops.createBranch(user, ctx, body);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @Patch('workshop/branches/:id')
  @ApiOperation({ summary: 'Update a tenant workshop branch (Owner only)' })
  updateBranch(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateBranchSchema)) body: UpdateBranchInput,
  ) {
    return this.workshops.updateBranch(user, ctx, id, body);
  }
}
