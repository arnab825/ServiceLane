import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod';
import { CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import {
  type CreateVehicleInput,
  createVehicleSchema,
  type UpdateVehicleInput,
  updateVehicleSchema,
} from './vehicles.schemas';
import { VehiclesService } from './vehicles.service';

const uploadPhotoSchema = z.object({
  dataUrl: z.string().min(20).max(8_000_000),
});

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

@ApiTags('Customer Vehicles')
@ApiBearerAuth()
@Roles(UserRole.CUSTOMER)
@Controller('vehicles')
export class VehiclesController {
  constructor(
    private readonly vehiclesService: VehiclesService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List authenticated customer vehicles' })
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.vehiclesService.listMine(user);
  }

  @Post()
  @ApiOperation({ summary: 'Register a new vehicle for the authenticated customer' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createVehicleSchema)) body: CreateVehicleInput,
  ) {
    return this.vehiclesService.create(user, body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a customer-owned vehicle' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateVehicleSchema)) body: UpdateVehicleInput,
  ) {
    return this.vehiclesService.update(user, id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Archive a customer-owned vehicle' })
  archive(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.vehiclesService.archive(user, id);
  }

  @Post(':id/photo')
  @ApiOperation({ summary: 'Upload or replace a vehicle photo on Cloudinary' })
  async uploadPhoto(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(uploadPhotoSchema)) body: { dataUrl: string },
  ) {
    if (!user.customerProfileId) throw new NotFoundException('Vehicle not found');
    const existing = await this.prisma.vehicle.findFirst({
      where: { id, customerProfileId: user.customerProfileId },
      select: { id: true, imagePublicId: true },
    });
    if (!existing) throw new NotFoundException('Vehicle not found');

    configureCloudinary();
    const uploaded = await cloudinary.uploader.upload(body.dataUrl, {
      folder: 'servicelane/vehicles',
      resource_type: 'image',
    });

    if (existing.imagePublicId) {
      await cloudinary.uploader.destroy(existing.imagePublicId).catch(() => {});
    }

    await this.prisma.vehicle.update({
      where: { id: existing.id },
      data: { imageUrl: uploaded.secure_url, imagePublicId: uploaded.public_id },
    });

    return { imageUrl: uploaded.secure_url, publicId: uploaded.public_id };
  }

  @Delete(':id/photo')
  @ApiOperation({ summary: 'Delete a vehicle photo from Cloudinary and DB' })
  async deletePhoto(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    if (!user.customerProfileId) throw new NotFoundException('Vehicle not found');
    const existing = await this.prisma.vehicle.findFirst({
      where: { id, customerProfileId: user.customerProfileId },
      select: { id: true, imagePublicId: true },
    });
    if (!existing) throw new NotFoundException('Vehicle not found');

    configureCloudinary();
    if (existing.imagePublicId) {
      await cloudinary.uploader.destroy(existing.imagePublicId).catch(() => {});
    }

    await this.prisma.vehicle.update({
      where: { id: existing.id },
      data: { imageUrl: null, imagePublicId: null },
    });

    return { deleted: true };
  }
}
