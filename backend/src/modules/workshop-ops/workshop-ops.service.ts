import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AppointmentStatus,
  EstimateStatus,
  InspectionStatus,
  InvoiceStatus,
  JobCardStatus,
  PaymentStatus,
  Prisma,
  StaffRole,
} from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser, WorkshopContext } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import { calculateEstimateTotals, canTransitionJobCard } from './repair-lifecycle';
import type {
  CreateEstimateInput,
  CreateJobCardInput,
  SubmitInspectionInput,
  TransitionJobCardInput,
  UpdatePaymentStatusInput,
  UpdateWorkshopSettingsInput,
} from './workshop-ops.schemas';

@Injectable()
export class WorkshopOpsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listJobCards(ctx: WorkshopContext) {
    return this.prisma.jobCard.findMany({
      where: {
        workshopId: ctx.workshopId,
        ...(ctx.staffRole === StaffRole.TECHNICIAN
          ? { assignedTechnicianId: ctx.staffMemberId }
          : {}),
      },
      include: {
        vehicle: true,
        assignedTechnician: { include: { user: { select: { fullName: true } } } },
        estimates: { orderBy: { version: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createJobCard(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    input: CreateJobCardInput,
  ) {
    const jobNumber = `JC-${Date.now().toString().slice(-6)}`;
    const jobCard = await this.prisma.$transaction(async (tx) => {
      const branch = await tx.workshopBranch.findFirst({
        where: { id: input.branchId, workshopId: ctx.workshopId },
      });
      if (!branch) {
        throw new NotFoundException('Branch does not belong to this workshop');
      }

      const created = await tx.jobCard.create({
        data: {
          jobNumber,
          workshopId: ctx.workshopId,
          branchId: branch.id,
          appointmentId: input.appointmentId ?? null,
          customerProfileId: input.customerProfileId,
          vehicleId: input.vehicleId,
          assignedTechnicianId: input.assignedTechnicianId ?? null,
          odometerInKm: input.odometerInKm ?? null,
          fuelLevel: input.fuelLevel ?? null,
          customerComplaint: input.customerComplaint,
          intakeNotes: input.intakeNotes ?? null,
          status: JobCardStatus.OPEN,
        },
      });

      if (input.appointmentId) {
        await tx.appointment.updateMany({
          where: { id: input.appointmentId, workshopId: ctx.workshopId },
          data: { status: AppointmentStatus.CHECKED_IN },
        });
      }

      return created;
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'JOB_CARD_CREATED',
      entityType: 'JobCard',
      entityId: jobCard.id,
      metadata: { jobNumber: jobCard.jobNumber },
    });

    return jobCard;
  }

  async transitionJobCard(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    jobCardId: string,
    input: TransitionJobCardInput,
  ) {
    const existing = await this.prisma.jobCard.findFirst({
      where: { id: jobCardId, workshopId: ctx.workshopId },
    });
    if (!existing) {
      throw new NotFoundException('Job card not found in this workshop');
    }
    if (!canTransitionJobCard(existing.status, input.status)) {
      throw new BadRequestException(
        `Invalid status transition from ${existing.status} to ${input.status}`,
      );
    }

    const updated = await this.prisma.jobCard.update({
      where: { id: existing.id },
      data: {
        status: input.status,
        ...(input.status === JobCardStatus.DELIVERED ? { deliveredAt: new Date() } : {}),
      },
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'JOB_CARD_STATUS_CHANGED',
      entityType: 'JobCard',
      entityId: updated.id,
      metadata: { from: existing.status, to: input.status },
    });

    return updated;
  }

  async submitInspection(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    jobCardId: string,
    input: SubmitInspectionInput,
  ) {
    const jobCard = await this.prisma.jobCard.findFirst({
      where: { id: jobCardId, workshopId: ctx.workshopId },
    });
    if (!jobCard) {
      throw new NotFoundException('Job card not found in this workshop');
    }

    const inspection = await this.prisma.$transaction(async (tx) => {
      const created = await tx.inspection.create({
        data: {
          workshopId: ctx.workshopId,
          jobCardId: jobCard.id,
          inspectorId: ctx.staffMemberId,
          status: InspectionStatus.SUBMITTED,
          summary: input.summary ?? null,
          submittedAt: new Date(),
          items: {
            create: input.items.map((item, idx) => ({
              category: item.category,
              itemName: item.itemName,
              rating: item.rating,
              measurement: item.measurement ?? null,
              notes: item.notes ?? null,
              photoKeys: item.photoKeys,
              sortOrder: idx,
            })),
          },
        },
        include: { items: true },
      });

      if (jobCard.status === JobCardStatus.OPEN) {
        await tx.jobCard.update({
          where: { id: jobCard.id },
          data: { status: JobCardStatus.INSPECTING },
        });
      }

      return created;
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'INSPECTION_SUBMITTED',
      entityType: 'Inspection',
      entityId: inspection.id,
      metadata: { itemCount: inspection.items.length },
    });

    return inspection;
  }

  /**
   * Creates a new immutable estimate version (v1 -> v2 -> ...).
   * Previous versions are marked SUPERSEDED without deleting history or approvals.
   */
  async createEstimateVersion(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    jobCardId: string,
    input: CreateEstimateInput,
  ) {
    const calculated = calculateEstimateTotals(input.items);

    const estimate = await this.prisma.$transaction(async (tx) => {
      const jobCard = await tx.jobCard.findFirst({
        where: { id: jobCardId, workshopId: ctx.workshopId },
      });
      if (!jobCard) {
        throw new NotFoundException('Job card not found in this workshop');
      }

      const latest = await tx.repairEstimate.findFirst({
        where: { jobCardId: jobCard.id },
        orderBy: { version: 'desc' },
        select: { version: true },
      });

      const nextVersion = (latest?.version ?? 0) + 1;

      await tx.repairEstimate.updateMany({
        where: {
          jobCardId: jobCard.id,
          status: { in: [EstimateStatus.DRAFT, EstimateStatus.SENT] },
        },
        data: { status: EstimateStatus.SUPERSEDED },
      });

      const created = await tx.repairEstimate.create({
        data: {
          workshopId: ctx.workshopId,
          jobCardId: jobCard.id,
          version: nextVersion,
          status: EstimateStatus.SENT,
          currency: input.currency,
          subtotal: new Prisma.Decimal(calculated.subtotal),
          discountTotal: new Prisma.Decimal(calculated.discountTotal),
          taxTotal: new Prisma.Decimal(calculated.taxTotal),
          grandTotal: new Prisma.Decimal(calculated.grandTotal),
          advisorNotes: input.advisorNotes ?? null,
          sentAt: new Date(),
          items: {
            create: calculated.lines.map((line) => ({
              itemType: line.itemType,
              description: line.description,
              quantity: new Prisma.Decimal(line.quantity),
              unitPrice: new Prisma.Decimal(line.unitPrice),
              taxRatePct: new Prisma.Decimal(line.taxRatePct),
              lineTotal: new Prisma.Decimal(line.lineTotal),
            })),
          },
        },
        include: { items: true },
      });

      await tx.jobCard.update({
        where: { id: jobCard.id },
        data: { status: JobCardStatus.ESTIMATE_PENDING },
      });

      return created;
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'ESTIMATE_VERSION_CREATED',
      entityType: 'RepairEstimate',
      entityId: estimate.id,
      metadata: {
        jobCardId,
        version: estimate.version,
        grandTotal: calculated.grandTotal,
      },
    });

    return estimate;
  }

  async generateInvoice(user: AuthenticatedUser, ctx: WorkshopContext, jobCardId: string) {
    const invoice = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.invoice.findFirst({
        where: { jobCardId, workshopId: ctx.workshopId },
      });
      if (existing) return existing;

      const latestApproved = await tx.repairEstimate.findFirst({
        where: {
          jobCardId,
          workshopId: ctx.workshopId,
          status: { in: [EstimateStatus.APPROVED, EstimateStatus.PARTIALLY_APPROVED] },
        },
        orderBy: { version: 'desc' },
      });
      if (!latestApproved) {
        throw new BadRequestException(
          'An approved estimate version is required before issuing an invoice',
        );
      }

      return tx.invoice.create({
        data: {
          invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
          workshopId: ctx.workshopId,
          jobCardId,
          status: InvoiceStatus.ISSUED,
          currency: latestApproved.currency,
          subtotal: latestApproved.subtotal,
          discountTotal: latestApproved.discountTotal,
          taxTotal: latestApproved.taxTotal,
          grandTotal: latestApproved.grandTotal,
          issuedAt: new Date(),
        },
      });
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'INVOICE_ISSUED',
      entityType: 'Invoice',
      entityId: invoice.id,
      metadata: { invoiceNumber: invoice.invoiceNumber },
    });

    return invoice;
  }

  async recordPayment(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    invoiceId: string,
    input: UpdatePaymentStatusInput,
  ) {
    const result = await this.prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findFirst({
        where: { id: invoiceId, workshopId: ctx.workshopId },
      });
      if (!invoice) {
        throw new NotFoundException('Invoice not found in this workshop');
      }

      const payment = await tx.payment.create({
        data: {
          workshopId: ctx.workshopId,
          invoiceId: invoice.id,
          amount: new Prisma.Decimal(input.amount),
          currency: invoice.currency,
          method: input.method,
          status: input.status,
          referenceNo: input.referenceNo ?? null,
          notes: input.notes ?? null,
          paidAt: input.status === PaymentStatus.PAID ? new Date() : null,
        },
      });

      if (input.status === PaymentStatus.PAID || input.status === PaymentStatus.PARTIALLY_PAID) {
        const nextPaid = Number(invoice.amountPaid) + input.amount;
        const nextInvoiceStatus =
          nextPaid >= Number(invoice.grandTotal)
            ? InvoiceStatus.PAID
            : InvoiceStatus.PARTIALLY_PAID;
        await tx.invoice.update({
          where: { id: invoice.id },
          data: {
            amountPaid: new Prisma.Decimal(nextPaid),
            status: nextInvoiceStatus,
          },
        });
      }

      return payment;
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'PAYMENT_RECORDED',
      entityType: 'Payment',
      entityId: result.id,
      metadata: { invoiceId, amount: input.amount, status: input.status },
    });

    return result;
  }

  async updateWorkshopSettings(
    user: AuthenticatedUser,
    ctx: WorkshopContext,
    input: UpdateWorkshopSettingsInput,
  ) {
    const updated = await this.prisma.workshopProfile.update({
      where: { id: ctx.workshopId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.taxNumber !== undefined ? { taxNumber: input.taxNumber } : {}),
      },
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: ctx.workshopId,
      action: 'WORKSHOP_SETTINGS_UPDATED',
      entityType: 'WorkshopProfile',
      entityId: updated.id,
    });

    return updated;
  }

  async getOwnerSummaryReport(ctx: WorkshopContext) {
    const [totalJobs, activeJobs, invoices] = await Promise.all([
      this.prisma.jobCard.count({ where: { workshopId: ctx.workshopId } }),
      this.prisma.jobCard.count({
        where: {
          workshopId: ctx.workshopId,
          status: { notIn: [JobCardStatus.DELIVERED, JobCardStatus.CANCELLED] },
        },
      }),
      this.prisma.invoice.aggregate({
        where: { workshopId: ctx.workshopId, status: { not: InvoiceStatus.VOID } },
        _sum: { grandTotal: true, amountPaid: true },
      }),
    ]);

    return {
      totalJobs,
      activeJobs,
      totalInvoiced: Number(invoices._sum.grandTotal ?? 0),
      totalCollected: Number(invoices._sum.amountPaid ?? 0),
    };
  }
}
