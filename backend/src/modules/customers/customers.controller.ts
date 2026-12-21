import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { v2 as cloudinary } from 'cloudinary';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { z } from 'zod';
import { CurrentUser, Roles } from '../../common/decorators/auth.decorators';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z
    .string()
    .trim()
    .max(24)
    .refine(
      (val) => {
        if (!val) return true;
        const parsed = parsePhoneNumberFromString(val, 'IN');
        return Boolean(parsed && parsed.isValid());
      },
      { message: 'Enter a valid phone number (e.g. +914586123456)' },
    )
    .transform((val) => {
      if (!val) return val;
      const parsed = parsePhoneNumberFromString(val, 'IN');
      return parsed ? parsed.number : val;
    })
    .optional(),
  city: z.string().trim().max(80).optional(),
  address: z.string().trim().max(250).optional(),
  notificationsEnabled: z.boolean().optional(),
});

type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

const uploadAvatarSchema = z.object({
  dataUrl: z.string().min(20).max(8_000_000),
});

type UploadAvatarInput = z.infer<typeof uploadAvatarSchema>;

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

@ApiTags('Customer Profile & Notifications')
@ApiBearerAuth()
@Controller('me')
export class CustomersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get authenticated user profile' })
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.prisma.user.findUnique({
      where: { id: user.id },
      include: { customerProfile: true },
    });
  }

  @Roles(UserRole.CUSTOMER)
  @Patch('profile')
  @ApiOperation({ summary: 'Update customer profile and preferences' })
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: UpdateProfileInput,
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          ...(body.fullName !== undefined ? { fullName: body.fullName } : {}),
          ...(body.phone !== undefined ? { phone: body.phone } : {}),
        },
      });
      return tx.customerProfile.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          city: body.city ?? null,
          address: body.address ?? null,
          notificationsEnabled: body.notificationsEnabled ?? true,
        },
        update: {
          ...(body.city !== undefined ? { city: body.city } : {}),
          ...(body.address !== undefined ? { address: body.address } : {}),
          ...(body.notificationsEnabled !== undefined
            ? { notificationsEnabled: body.notificationsEnabled }
            : {}),
        },
      });
    });
  }

  @Get('notifications')
  @ApiOperation({ summary: 'List authenticated user notifications' })
  listNotifications(@CurrentUser() user: AuthenticatedUser) {
    return this.prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  @Patch('notifications/:id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  async markRead(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId: user.id },
      data: { readAt: new Date() },
    });
  }

  @Post('avatar')
  @ApiOperation({ summary: 'Upload or replace authenticated user avatar on Cloudinary' })
  async uploadAvatar(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(uploadAvatarSchema)) body: UploadAvatarInput,
  ) {
    configureCloudinary();
    const existing = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { avatarPublicId: true },
    });

    const uploaded = await cloudinary.uploader.upload(body.dataUrl, {
      folder: 'servicelane/avatars',
      resource_type: 'image',
    });

    if (existing?.avatarPublicId) {
      await cloudinary.uploader.destroy(existing.avatarPublicId).catch(() => {});
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        avatarUrl: uploaded.secure_url,
        avatarPublicId: uploaded.public_id,
      },
    });

    return { avatarUrl: uploaded.secure_url, publicId: uploaded.public_id };
  }

  @Delete('avatar')
  @ApiOperation({ summary: 'Delete authenticated user avatar from Cloudinary and DB' })
  async deleteAvatar(@CurrentUser() user: AuthenticatedUser) {
    configureCloudinary();
    const existing = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { avatarPublicId: true },
    });

    if (existing?.avatarPublicId) {
      await cloudinary.uploader.destroy(existing.avatarPublicId).catch(() => {});
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl: null, avatarPublicId: null },
    });

    return { deleted: true };
  }

  @Post('role')
  @ApiOperation({ summary: 'Initialize account as WORKSHOP_OWNER during onboarding' })
  async setWorkshopOwnerRole(@CurrentUser() user: AuthenticatedUser) {
    if (user.role === UserRole.WORKSHOP_OWNER) {
      return { role: user.role };
    }
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: user.id },
        data: { role: UserRole.WORKSHOP_OWNER },
      });
      const existingStaff = await tx.staffMember.findFirst({
        where: { userId: user.id },
      });
      if (!existingStaff) {
        const slug = `workshop-${user.id.slice(0, 8)}`;
        await tx.workshopProfile.create({
          data: {
            slug,
            name: `${user.fullName}'s Workshop`,
            staffMembers: {
              create: {
                userId: user.id,
                role: 'WORKSHOP_OWNER',
              },
            },
          },
        });
      }
      return { role: updated.role };
    });
  }

  @Delete()
  @ApiOperation({ summary: 'Delete authenticated user account and associated data' })
  async deleteAccount(@CurrentUser() user: AuthenticatedUser) {
    await this.prisma.user.delete({ where: { id: user.id } });
    return { deleted: true };
  }
}
