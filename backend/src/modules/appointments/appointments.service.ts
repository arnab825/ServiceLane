import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AppointmentStatus, NotificationType, Prisma } from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import type {
  AvailabilityQuery,
  CancelAppointmentInput,
  CreateAppointmentInput,
  RescheduleAppointmentInput,
} from './appointments.schemas';

const ACTIVE_SLOT_STATUSES: AppointmentStatus[] = [
  AppointmentStatus.REQUESTED,
  AppointmentStatus.CONFIRMED,
  AppointmentStatus.CHECKED_IN,
  AppointmentStatus.RESCHEDULED,
];

const DEFAULT_SLOT_HOURS = [9, 10, 11, 12, 14, 15, 16, 17];

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  private requireCustomerProfile(user: AuthenticatedUser): string {
    if (!user.customerProfileId) {
      throw new ForbiddenException('Customer profile required');
    }
    return user.customerProfileId;
  }

  async getAvailability(query: AvailabilityQuery) {
    const branch = await this.prisma.workshopBranch.findFirst({
      where: { id: query.branchId, isActive: true },
      select: { id: true, workshopId: true, slotCapacity: true },
    });
    if (!branch) {
      throw new NotFoundException('Workshop branch not found');
    }

    const dayStart = new Date(`${query.date}T00:00:00.000Z`);
    const dayEnd = new Date(`${query.date}T23:59:59.999Z`);

    const existing = await this.prisma.appointment.findMany({
      where: {
        branchId: branch.id,
        status: { in: ACTIVE_SLOT_STATUSES },
        scheduledStart: { gte: dayStart, lte: dayEnd },
      },
      select: { scheduledStart: true, scheduledEnd: true },
    });

    const slots = DEFAULT_SLOT_HOURS.map((hour) => {
      const start = new Date(`${query.date}T${String(hour).padStart(2, '0')}:00:00.000Z`);
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      const overlappingCount = existing.filter(
        (appt) => appt.scheduledStart < end && appt.scheduledEnd > start,
      ).length;
      const remaining = Math.max(0, branch.slotCapacity - overlappingCount);
      return {
        start: start.toISOString(),
        end: end.toISOString(),
        remainingCapacity: remaining,
        available: remaining > 0,
      };
    });

    return { branchId: branch.id, date: query.date, capacity: branch.slotCapacity, slots };
  }

  async listMine(user: AuthenticatedUser) {
    const customerProfileId = this.requireCustomerProfile(user);
    return this.prisma.appointment.findMany({
      where: { customerProfileId },
      include: {
        vehicle: true,
        service: true,
        branch: { include: { workshop: { select: { id: true, name: true, slug: true } } } },
      },
      orderBy: { scheduledStart: 'desc' },
    });
  }

  /**
   * Transactional booking with server-side overlap validation to prevent double-booking.
   * Uses Serializable isolation so concurrent requests for the same bay slot cannot both succeed.
   */
  async create(user: AuthenticatedUser, input: CreateAppointmentInput) {
    const customerProfileId = this.requireCustomerProfile(user);
    const scheduledStart = new Date(input.scheduledStart);
    const scheduledEnd = new Date(scheduledStart.getTime() + input.durationMinutes * 60 * 1000);

    if (scheduledStart.getTime() <= Date.now()) {
      throw new BadRequestException('Appointment time must be in the future');
    }

    const appointment = await this.prisma.$transaction(
      async (tx) => {
        const vehicle = await tx.vehicle.findFirst({
          where: { id: input.vehicleId, customerProfileId, isArchived: false },
          select: { id: true },
        });
        if (!vehicle) {
          throw new NotFoundException('Vehicle not found for this customer');
        }

        const branch = await tx.workshopBranch.findFirst({
          where: { id: input.branchId, isActive: true },
          select: { id: true, workshopId: true, slotCapacity: true },
        });
        if (!branch) {
          throw new NotFoundException('Workshop branch not found');
        }

        if (input.serviceId) {
          const service = await tx.service.findFirst({
            where: { id: input.serviceId, workshopId: branch.workshopId, isActive: true },
            select: { id: true },
          });
          if (!service) {
            throw new BadRequestException('Selected service is not offered by this workshop');
          }
        }

        const overlappingCount = await tx.appointment.count({
          where: {
            branchId: branch.id,
            status: { in: ACTIVE_SLOT_STATUSES },
            scheduledStart: { lt: scheduledEnd },
            scheduledEnd: { gt: scheduledStart },
          },
        });

        if (overlappingCount >= branch.slotCapacity) {
          throw new ConflictException(
            'Selected time slot is no longer available. Please choose another slot.',
          );
        }

        const created = await tx.appointment.create({
          data: {
            workshopId: branch.workshopId,
            branchId: branch.id,
            customerProfileId,
            vehicleId: vehicle.id,
            serviceId: input.serviceId ?? null,
            scheduledStart,
            scheduledEnd,
            status: AppointmentStatus.CONFIRMED,
            customerNotes: input.customerNotes ?? null,
          },
        });

        await this.notifications.create(
          {
            userId: user.id,
            type: NotificationType.BOOKING,
            title: 'Appointment confirmed',
            body: `Your service slot is booked for ${scheduledStart.toISOString()}.`,
            entityRef: created.id,
          },
          tx,
        );

        return created;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    await this.audit.record({
      actorId: user.id,
      workshopId: appointment.workshopId,
      action: 'APPOINTMENT_CREATED',
      entityType: 'Appointment',
      entityId: appointment.id,
      metadata: { scheduledStart: appointment.scheduledStart.toISOString() },
    });

    return appointment;
  }

  async reschedule(user: AuthenticatedUser, id: string, input: RescheduleAppointmentInput) {
    const customerProfileId = this.requireCustomerProfile(user);
    const nextStart = new Date(input.scheduledStart);
    const nextEnd = new Date(nextStart.getTime() + input.durationMinutes * 60 * 1000);

    if (nextStart.getTime() <= Date.now()) {
      throw new BadRequestException('New appointment time must be in the future');
    }

    const updated = await this.prisma.$transaction(
      async (tx) => {
        const existing = await tx.appointment.findFirst({
          where: { id, customerProfileId },
          include: { branch: { select: { slotCapacity: true } } },
        });
        if (!existing) {
          throw new NotFoundException('Appointment not found');
        }
        if (
          existing.status === AppointmentStatus.CANCELLED ||
          existing.status === AppointmentStatus.CHECKED_IN
        ) {
          throw new BadRequestException(
            `Cannot reschedule an appointment in status ${existing.status}`,
          );
        }

        const overlappingCount = await tx.appointment.count({
          where: {
            id: { not: existing.id },
            branchId: existing.branchId,
            status: { in: ACTIVE_SLOT_STATUSES },
            scheduledStart: { lt: nextEnd },
            scheduledEnd: { gt: nextStart },
          },
        });
        if (overlappingCount >= existing.branch.slotCapacity) {
          throw new ConflictException('New slot is already full. Please select another time.');
        }

        return tx.appointment.update({
          where: { id: existing.id },
          data: {
            scheduledStart: nextStart,
            scheduledEnd: nextEnd,
            status: AppointmentStatus.RESCHEDULED,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    await this.audit.record({
      actorId: user.id,
      workshopId: updated.workshopId,
      action: 'APPOINTMENT_RESCHEDULED',
      entityType: 'Appointment',
      entityId: updated.id,
      metadata: { scheduledStart: nextStart.toISOString() },
    });

    return updated;
  }

  async cancel(user: AuthenticatedUser, id: string, input: CancelAppointmentInput) {
    const customerProfileId = this.requireCustomerProfile(user);
    const existing = await this.prisma.appointment.findFirst({
      where: { id, customerProfileId },
    });
    if (!existing) {
      throw new NotFoundException('Appointment not found');
    }
    if (existing.status === AppointmentStatus.CHECKED_IN) {
      throw new BadRequestException('Cannot cancel an appointment after vehicle check-in');
    }
    if (existing.status === AppointmentStatus.CANCELLED) {
      return existing;
    }

    const cancelled = await this.prisma.appointment.update({
      where: { id: existing.id },
      data: {
        status: AppointmentStatus.CANCELLED,
        cancelReason: input.reason ?? null,
      },
    });

    await this.audit.record({
      actorId: user.id,
      workshopId: cancelled.workshopId,
      action: 'APPOINTMENT_CANCELLED',
      entityType: 'Appointment',
      entityId: cancelled.id,
      metadata: { reason: input.reason ?? null },
    });

    return cancelled;
  }
}
