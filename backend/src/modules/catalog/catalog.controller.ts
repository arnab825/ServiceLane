import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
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
  type CreateWorkshopServiceInput,
  createWorkshopServiceSchema,
  type ListCatalogServicesQuery,
  listCatalogServicesQuerySchema,
  type UpdateWorkshopServiceInput,
  updateWorkshopServiceSchema,
} from './catalog.schemas';
import { CatalogService } from './catalog.service';

@ApiTags('Service Catalog')
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Public()
  @Get('catalog/categories')
  @ApiOperation({ summary: 'List active service categories with available service counts' })
  listCategories() {
    return this.catalog.listCategories();
  }

  @Public()
  @Get('catalog/services')
  @ApiOperation({ summary: 'Search public services from active workshops' })
  listPublicServices(
    @Query(new ZodValidationPipe(listCatalogServicesQuerySchema))
    query: ListCatalogServicesQuery,
  ) {
    return this.catalog.listPublicServices(query);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR)
  @Get('workshop/services')
  @ApiOperation({ summary: 'List all services configured for the tenant workshop' })
  listWorkshopServices(@CurrentWorkshop() ctx: WorkshopContext) {
    return this.catalog.listWorkshopServices(ctx);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @Post('workshop/services')
  @ApiOperation({ summary: 'Create a new workshop service (Owner only)' })
  createWorkshopService(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Body(new ZodValidationPipe(createWorkshopServiceSchema)) body: CreateWorkshopServiceInput,
  ) {
    return this.catalog.createWorkshopService(user, ctx, body);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @Patch('workshop/services/:id')
  @ApiOperation({ summary: 'Update a workshop service (Owner only)' })
  updateWorkshopService(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateWorkshopServiceSchema)) body: UpdateWorkshopServiceInput,
  ) {
    return this.catalog.updateWorkshopService(user, ctx, id, body);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @Delete('workshop/services/:id')
  @ApiOperation({ summary: 'Deactivate a workshop service (Owner only)' })
  deactivateWorkshopService(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('id') id: string,
  ) {
    return this.catalog.deactivateWorkshopService(user, ctx, id);
  }
}
