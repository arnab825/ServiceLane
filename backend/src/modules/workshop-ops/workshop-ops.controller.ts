import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffRole } from '@prisma/client';
import { WorkshopMemberGuard } from '../../auth/workshop-member.guard';
import {
  CurrentUser,
  CurrentWorkshop,
  WorkshopRoles,
} from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { AuthenticatedUser, WorkshopContext } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import {
  type CreateEstimateInput,
  createEstimateSchema,
  type CreateJobCardInput,
  createJobCardSchema,
  type SubmitInspectionInput,
  submitInspectionSchema,
  type TransitionJobCardInput,
  transitionJobCardSchema,
  type UpdatePaymentStatusInput,
  updatePaymentStatusSchema,
  type UpdateWorkshopSettingsInput,
  updateWorkshopSettingsSchema,
} from './workshop-ops.schemas';
import { WorkshopOpsService } from './workshop-ops.service';

@ApiTags('Workshop Operations')
@ApiBearerAuth()
@UseGuards(WorkshopMemberGuard)
@Controller('workshop')
export class WorkshopOpsController {
  constructor(
    private readonly ops: WorkshopOpsService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('settings')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @ApiOperation({ summary: 'Get workshop profile settings (Owner only)' })
  getSettings(@CurrentWorkshop() ctx: WorkshopContext) {
    return this.prisma.workshopProfile.findUnique({
      where: { id: ctx.workshopId },
      select: { id: true, name: true, slug: true, phone: true, email: true, taxNumber: true, status: true },
    });
  }

  @Patch('settings')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @ApiOperation({ summary: 'Update workshop profile settings (Owner only)' })
  updateWorkshopProfileSettings(
    @CurrentWorkshop() ctx: WorkshopContext,
    @Body() body: { name?: string; phone?: string; taxNumber?: string },
  ) {
    return this.prisma.workshopProfile.update({
      where: { id: ctx.workshopId },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.phone !== undefined ? { phone: body.phone.trim() || null } : {}),
        ...(body.taxNumber !== undefined ? { taxNumber: body.taxNumber.trim() || null } : {}),
      },
      select: { id: true, name: true, phone: true, taxNumber: true },
    });
  }

  @Get('appointments')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR, StaffRole.TECHNICIAN)
  @ApiOperation({ summary: 'List workshop appointments scoped to tenant workshop' })
  listAppointments(@CurrentWorkshop() ctx: WorkshopContext) {
    return this.prisma.appointment.findMany({
      where: { workshopId: ctx.workshopId },
      include: {
        vehicle: { select: { make: true, model: true, registrationNumber: true } },
        service: { select: { name: true } },
      },
      orderBy: { scheduledStart: 'desc' },
      take: 50,
    });
  }

  @Get('staff')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR)
  @ApiOperation({ summary: 'List workshop staff members' })
  async listStaff(@CurrentWorkshop() ctx: WorkshopContext) {
    const rows = await this.prisma.staffMember.findMany({
      where: { workshopId: ctx.workshopId, isActive: true },
      include: {
        user: { select: { fullName: true, email: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.user.fullName,
      email: r.user.email,
      avatarUrl: r.user.avatarUrl,
      role: r.role,
      activeJobs: 0,
    }));
  }

  @Post('staff/invite')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @ApiOperation({ summary: 'Invite a technician or service advisor by email' })
  async inviteStaff(
    @CurrentWorkshop() ctx: WorkshopContext,
    @Body() body: { name?: string; email?: string; role?: StaffRole },
  ) {
    const email = (body.email ?? '').trim().toLowerCase();
    const name = (body.name ?? '').trim() || email.split('@')[0] || 'Workshop Staff';
    const role: StaffRole =
      body.role === StaffRole.SERVICE_ADVISOR ? StaffRole.SERVICE_ADVISOR : StaffRole.TECHNICIAN;

    return this.prisma.$transaction(async (tx) => {
      const neonAuthRows = await tx
        .$queryRaw<Array<{ id: string; name: string | null; image: string | null }>>`
          SELECT id, name, image FROM neon_auth."user" WHERE lower(email) = ${email} LIMIT 1
        `
        .catch(() => []);
      const neonAuthUser = neonAuthRows[0] ?? null;

      let user = await tx.user.findUnique({ where: { email } });
      if (!user) {
        user = await tx.user.create({
          data: {
            authUserId: neonAuthUser?.id ?? `invited:${email}`,
            email,
            fullName: neonAuthUser?.name || name,
            avatarUrl: neonAuthUser?.image ?? null,
            role: role === StaffRole.SERVICE_ADVISOR ? 'SERVICE_ADVISOR' : 'TECHNICIAN',
          },
        });
      } else if (!user.avatarUrl && neonAuthUser?.image) {
        user = await tx.user.update({
          where: { id: user.id },
          data: { avatarUrl: neonAuthUser.image },
        });
      }

      const member = await tx.staffMember.upsert({
        where: { workshopId_userId: { workshopId: ctx.workshopId, userId: user.id } },
        create: { workshopId: ctx.workshopId, userId: user.id, role },
        update: { role, isActive: true },
      });

      return {
        id: member.id,
        name: user.fullName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: member.role,
        activeJobs: 0,
      };
    });
  }

  @Patch('staff/:id/role')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @ApiOperation({ summary: 'Change a workshop staff member role' })
  async updateStaffRole(
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('id') id: string,
    @Body() body: { role?: StaffRole },
  ) {
    const nextRole: StaffRole =
      body.role === StaffRole.SERVICE_ADVISOR ? StaffRole.SERVICE_ADVISOR : StaffRole.TECHNICIAN;
    const updated = await this.prisma.staffMember.updateMany({
      where: { id, workshopId: ctx.workshopId, role: { not: StaffRole.WORKSHOP_OWNER } },
      data: { role: nextRole },
    });
    return { updated: updated.count > 0, role: nextRole };
  }

  @Delete('staff/:id')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @ApiOperation({ summary: 'Remove a technician or service advisor from the workshop' })
  async removeStaff(@CurrentWorkshop() ctx: WorkshopContext, @Param('id') id: string) {
    const removed = await this.prisma.staffMember.deleteMany({
      where: { id, workshopId: ctx.workshopId, role: { not: StaffRole.WORKSHOP_OWNER } },
    });
    return { deleted: removed.count > 0 };
  }

  @Get('job-cards')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR, StaffRole.TECHNICIAN)
  @ApiOperation({ summary: 'List workshop job cards (technicians see assigned jobs only)' })
  listJobCards(@CurrentWorkshop() ctx: WorkshopContext) {
    return this.ops.listJobCards(ctx);
  }

  @Post('job-cards')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR)
  @ApiOperation({ summary: 'Create a digital job card' })
  createJobCard(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Body(new ZodValidationPipe(createJobCardSchema)) body: CreateJobCardInput,
  ) {
    return this.ops.createJobCard(user, ctx, body);
  }

  @Patch('job-cards/:jobCardId/status')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR, StaffRole.TECHNICIAN)
  @ApiOperation({ summary: 'Transition job card status following strict lifecycle rules' })
  transitionJobCard(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('jobCardId') jobCardId: string,
    @Body(new ZodValidationPipe(transitionJobCardSchema)) body: TransitionJobCardInput,
  ) {
    return this.ops.transitionJobCard(user, ctx, jobCardId, body);
  }

  @Post('job-cards/:jobCardId/inspections')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR, StaffRole.TECHNICIAN)
  @ApiOperation({ summary: 'Submit a digital vehicle inspection checklist' })
  submitInspection(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('jobCardId') jobCardId: string,
    @Body(new ZodValidationPipe(submitInspectionSchema)) body: SubmitInspectionInput,
  ) {
    return this.ops.submitInspection(user, ctx, jobCardId, body);
  }

  @Post('job-cards/:jobCardId/estimates')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR)
  @ApiOperation({ summary: 'Create a new immutable versioned estimate (server-calculated math)' })
  createEstimate(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('jobCardId') jobCardId: string,
    @Body(new ZodValidationPipe(createEstimateSchema)) body: CreateEstimateInput,
  ) {
    return this.ops.createEstimateVersion(user, ctx, jobCardId, body);
  }

  @Post('job-cards/:jobCardId/invoice')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR)
  @ApiOperation({ summary: 'Issue invoice from latest approved estimate version' })
  generateInvoice(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('jobCardId') jobCardId: string,
  ) {
    return this.ops.generateInvoice(user, ctx, jobCardId);
  }

  @Post('invoices/:invoiceId/payments')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER, StaffRole.SERVICE_ADVISOR)
  @ApiOperation({ summary: 'Record payment status update for an invoice' })
  recordPayment(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Param('invoiceId') invoiceId: string,
    @Body(new ZodValidationPipe(updatePaymentStatusSchema)) body: UpdatePaymentStatusInput,
  ) {
    return this.ops.recordPayment(user, ctx, invoiceId, body);
  }

  @Patch('settings')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @ApiOperation({ summary: 'Update workshop financial & profile settings (Owner only)' })
  updateSettings(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkshop() ctx: WorkshopContext,
    @Body(new ZodValidationPipe(updateWorkshopSettingsSchema)) body: UpdateWorkshopSettingsInput,
  ) {
    return this.ops.updateWorkshopSettings(user, ctx, body);
  }

  @Get('reports/summary')
  @WorkshopRoles(StaffRole.WORKSHOP_OWNER)
  @ApiOperation({ summary: 'Owner-only operational & revenue summary report' })
  getSummaryReport(@CurrentWorkshop() ctx: WorkshopContext) {
    return this.ops.getOwnerSummaryReport(ctx);
  }
}
