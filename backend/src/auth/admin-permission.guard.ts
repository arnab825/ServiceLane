import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AdminRoleType } from '@prisma/client';
import type { RequestWithAuth } from '../common/types/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { type AdminPermission, hasAdminPermissions } from './admin-permissions';

export const ADMIN_PERMISSIONS_KEY = 'adminPermissions';

export const AdminPermissions = (...permissions: AdminPermission[]) =>
  SetMetadata(ADMIN_PERMISSIONS_KEY, permissions);

export interface AdminContext {
  adminProfileId: string;
  adminRole: AdminRoleType;
  mfaEnabled: boolean;
}

@Injectable()
export class AdminPermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<
      RequestWithAuth & { adminContext?: AdminContext }
    >();
    const user = request.user;
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    const profile = await this.prisma.adminProfile.findFirst({
      where: { userId: user.id, isActive: true },
    });
    if (!profile) {
      throw new ForbiddenException('Active internal administrator profile required');
    }

    const required =
      this.reflector.getAllAndOverride<AdminPermission[]>(ADMIN_PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (required.length > 0 && !hasAdminPermissions(profile.role, required)) {
      throw new ForbiddenException('Insufficient administrator role permissions');
    }

    request.adminContext = {
      adminProfileId: profile.id,
      adminRole: profile.role,
      mfaEnabled: profile.mfaEnabled,
    };

    return true;
  }
}
