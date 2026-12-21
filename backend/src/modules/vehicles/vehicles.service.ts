import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import type { CreateVehicleInput, UpdateVehicleInput } from './vehicles.schemas';

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  private requireCustomerProfile(user: AuthenticatedUser): string {
    if (!user.customerProfileId) {
      throw new ForbiddenException('Customer profile required to manage vehicles');
    }
    return user.customerProfileId;
  }

  async listMine(user: AuthenticatedUser) {
    const customerProfileId = this.requireCustomerProfile(user);
    return this.prisma.vehicle.findMany({
      where: { customerProfileId, isArchived: false },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(user: AuthenticatedUser, input: CreateVehicleInput) {
    const customerProfileId = this.requireCustomerProfile(user);
    return this.prisma.vehicle.create({
      data: {
        customerProfileId,
        registrationNumber: input.registrationNumber,
        make: input.make,
        model: input.model,
        year: input.year,
        fuelType: input.fuelType,
        vin: input.vin ?? null,
        odometerKm: input.odometerKm ?? null,
      },
    });
  }

  async update(user: AuthenticatedUser, id: string, input: UpdateVehicleInput) {
    const customerProfileId = this.requireCustomerProfile(user);
    const existing = await this.prisma.vehicle.findFirst({
      where: { id, customerProfileId, isArchived: false },
    });
    if (!existing) {
      throw new NotFoundException('Vehicle not found');
    }
    return this.prisma.vehicle.update({
      where: { id: existing.id },
      data: {
        ...(input.registrationNumber !== undefined
          ? { registrationNumber: input.registrationNumber }
          : {}),
        ...(input.make !== undefined ? { make: input.make } : {}),
        ...(input.model !== undefined ? { model: input.model } : {}),
        ...(input.year !== undefined ? { year: input.year } : {}),
        ...(input.fuelType !== undefined ? { fuelType: input.fuelType } : {}),
        ...(input.vin !== undefined ? { vin: input.vin } : {}),
        ...(input.odometerKm !== undefined ? { odometerKm: input.odometerKm } : {}),
      },
    });
  }

  async archive(user: AuthenticatedUser, id: string) {
    const customerProfileId = this.requireCustomerProfile(user);
    const existing = await this.prisma.vehicle.findFirst({
      where: { id, customerProfileId, isArchived: false },
    });
    if (!existing) {
      throw new NotFoundException('Vehicle not found');
    }
    return this.prisma.vehicle.update({
      where: { id: existing.id },
      data: { isArchived: true },
    });
  }
}
