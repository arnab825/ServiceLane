import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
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
  type CustomerEnquiryInput,
  customerEnquirySchema,
  type CustomerIntakeInput,
  customerIntakeSchema,
  type InspectionSummaryInput,
  inspectionSummarySchema,
} from './ai.schemas';
import { AiService } from './ai.service';

@ApiTags('AI & Agentic Workflows')
@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Public()
  @Post('enquiry')
  @ApiOperation({ summary: 'Customer enquiry chatbot grounded in real catalog/policies' })
  enquiry(
    @CurrentUser() user: AuthenticatedUser | undefined,
    @Body(new ZodValidationPipe(customerEnquirySchema)) body: CustomerEnquiryInput,
  ) {
    return this.ai.answerEnquiry(user, body);
  }

  @Public()
  @Post('intake')
  @ApiOperation({ summary: 'Customer Intake Agent (HF zero-shot + deterministic fallback)' })
  intake(
    @CurrentUser() user: AuthenticatedUser | undefined,
    @Body(new ZodValidationPipe(customerIntakeSchema)) body: CustomerIntakeInput,
  ) {
    return this.ai.classifyIntake(user, body);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR, StaffRole.TECHNICIAN)
  @Post('inspection-summary')
  @ApiOperation({ summary: 'Inspection Summary Agent transforming technician findings' })
  inspectionSummary(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Body(new ZodValidationPipe(inspectionSummarySchema)) body: InspectionSummaryInput,
  ) {
    return this.ai.summarizeInspection(user, ctx, body);
  }

  @ApiBearerAuth()
  @UseGuards(WorkshopMemberGuard)
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR)
  @Get('workshop/ops-alerts')
  @ApiOperation({ summary: 'Workshop Operations Agent (delayed jobs, approvals, overlaps)' })
  opsAlerts(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
  ) {
    return this.ai.getWorkshopOpsAlerts(user, ctx);
  }
}
