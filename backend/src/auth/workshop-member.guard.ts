import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { StaffRole } from '@prisma/client';
import { WORKSHOP_ROLES_KEY } from '../common/decorators/auth.decorators';
import type { RequestWithAuth } from '../common/types/auth.types';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Resolves tenant authorization strictly from the database `staff_members` table.
 * Never trusts client-supplied workshopId headers or body fields as proof of membership.
 */
@Injectable()
export class WorkshopMemberGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithAuth>();
    const user = request.user;
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    const requestedWorkshopId = request.params.workshopId;

    const membership = requestedWorkshopId
      ? await this.prisma.staffMember.findFirst({
          where: {
            userId: user.id,
            workshopId: requestedWorkshopId,
            isActive: true,
          },
        })
      : await this.prisma.staffMember.findFirst({
          where: {
            userId: user.id,
            isActive: true,
          },
          orderBy: { createdAt: 'asc' },
        });

    if (!membership) {
      throw new ForbiddenException('Active workshop membership is required');
    }

    const requiredStaffRoles = this.reflector.getAllAndOverride<StaffRole[]>(WORKSHOP_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (
      requiredStaffRoles &&
      requiredStaffRoles.length > 0 &&
      !requiredStaffRoles.includes(membership.role)
    ) {
      throw new ForbiddenException('Insufficient workshop role permissions');
    }

    request.workshopContext = {
      workshopId: membership.workshopId,
      staffMemberId: membership.id,
      staffRole: membership.role,
      branchId: membership.branchId,
    };

    return true;
  }
}
