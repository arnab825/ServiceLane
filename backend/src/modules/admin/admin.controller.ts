import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AgentApprovalStatus,
  AppointmentStatus,
  JobCardStatus,
  PaymentStatus,
  SupportEnquiryStatus,
  WorkshopStatus,
} from '@prisma/client';
import { z } from 'zod';
import { AuditService } from '../../audit/audit.service';
import { AdminPermissionGuard, AdminPermissions } from '../../auth/admin-permission.guard';
import { CurrentUser } from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';

const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
  reason: z.string().trim().min(4).max(500),
});

const verifyWorkshopSchema = z.object({
  status: z.enum(['ACTIVE', 'REJECTED', 'SUSPENDED', 'PENDING_VERIFICATION']),
  reason: z.string().trim().min(4).max(500),
});

const updateSupportTicketSchema = z.object({
  status: z.enum(['OPEN', 'IN_REVIEW', 'RESOLVED', 'CLOSED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  internalNote: z.string().trim().max(1500).optional(),
});

@ApiTags('Admin Operations')
@ApiBearerAuth()
@UseGuards(AdminPermissionGuard)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Get('overview')
  @AdminPermissions('VIEW_OVERVIEW')
  @ApiOperation({ summary: 'Real platform-wide operational overview metrics' })
  async getOverview() {
    const [
      customers,
      workshops,
      pendingWorkshops,
      totalBookings,
      activeRepairs,
      openSupport,
      pendingApprovals,
      paymentExceptions,
    ] = await Promise.all([
      this.prisma.customerProfile.count(),
      this.prisma.workshopProfile.count(),
      this.prisma.workshopProfile.count({
        where: { status: WorkshopStatus.PENDING_VERIFICATION },
      }),
      this.prisma.appointment.count({
        where: { status: { not: AppointmentStatus.CANCELLED } },
      }),
      this.prisma.jobCard.count({
        where: {
          status: { notIn: [JobCardStatus.DELIVERED, JobCardStatus.CANCELLED] },
        },
      }),
      this.prisma.supportEnquiry.count({
        where: { status: { in: [SupportEnquiryStatus.OPEN, SupportEnquiryStatus.IN_REVIEW] } },
      }),
      this.prisma.agentApproval.count({
        where: { status: AgentApprovalStatus.PENDING },
      }),
      this.prisma.payment.count({
        where: { status: { in: [PaymentStatus.UNPAID, PaymentStatus.VOID] } },
      }),
    ]);

    return {
      customers,
      workshops,
      pendingWorkshops,
      totalBookings,
      activeRepairs,
      openSupport,
      pendingApprovals,
      paymentExceptions,
    };
  }

  @Get('users')
  @AdminPermissions('MANAGE_USERS')
  @ApiOperation({ summary: 'List registered users for admin review' })
  listUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @Patch('users/:id/status')
  @AdminPermissions('MANAGE_USERS')
  @ApiOperation({ summary: 'Suspend or reactivate a user account with audit reason' })
  async updateUserStatus(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateUserStatusSchema))
    body: z.infer<typeof updateUserStatusSchema>,
  ) {
    const existing = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new NotFoundException('User not found');

    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive: body.isActive },
      select: { id: true, email: true, isActive: true },
    });

    await this.audit.record({
      actorId: actor.id,
      action: body.isActive ? 'ADMIN_USER_REACTIVATED' : 'ADMIN_USER_SUSPENDED',
      entityType: 'User',
      entityId: id,
      metadata: { reason: body.reason },
    });

    return updated;
  }

  @Get('workshops')
  @AdminPermissions('VERIFY_WORKSHOPS')
  @ApiOperation({ summary: 'List workshops and verification statuses' })
  listWorkshops() {
    return this.prisma.workshopProfile.findMany({
      include: { _count: { select: { branches: true, staffMembers: true, jobCards: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @Patch('workshops/:id/verify')
  @AdminPermissions('VERIFY_WORKSHOPS')
  @ApiOperation({ summary: 'Final human verification decision for a workshop' })
  async verifyWorkshop(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(verifyWorkshopSchema)) body: z.infer<typeof verifyWorkshopSchema>,
  ) {
    const existing = await this.prisma.workshopProfile.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!existing) throw new NotFoundException('Workshop not found');

    const updated = await this.prisma.workshopProfile.update({
      where: { id },
      data: {
        status: body.status,
        ...(body.status === WorkshopStatus.ACTIVE ? { verifiedAt: new Date() } : {}),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      workshopId: id,
      action: 'ADMIN_WORKSHOP_VERIFICATION_DECIDED',
      entityType: 'WorkshopProfile',
      entityId: id,
      metadata: { from: existing.status, to: body.status, reason: body.reason },
    });

    return updated;
  }

  @Get('support')
  @AdminPermissions('MANAGE_SUPPORT')
  @ApiOperation({ summary: 'List support enquiries for admin inbox' })
  listSupportEnquiries() {
    return this.prisma.supportEnquiry.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @Patch('support/:id')
  @AdminPermissions('MANAGE_SUPPORT')
  @ApiOperation({ summary: 'Update support ticket status, priority, or private internal note' })
  async updateSupportEnquiry(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateSupportTicketSchema))
    body: z.infer<typeof updateSupportTicketSchema>,
  ) {
    const existing = await this.prisma.supportEnquiry.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Support enquiry not found');

    const updated = await this.prisma.supportEnquiry.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.priority !== undefined ? { priority: body.priority } : {}),
        ...(body.internalNote !== undefined ? { internalNote: body.internalNote } : {}),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      action: 'ADMIN_SUPPORT_UPDATED',
      entityType: 'SupportEnquiry',
      entityId: id,
      metadata: { status: body.status ?? null, priority: body.priority ?? null },
    });

    return updated;
  }

  @Get('audit-logs')
  @AdminPermissions('VIEW_AUDIT_LOGS')
  @ApiOperation({ summary: 'Read immutable platform audit logs' })
  listAuditLogs() {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
