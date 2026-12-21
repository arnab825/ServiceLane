import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';
import type { StaffRole, UserRole } from '@prisma/client';
import type { AuthenticatedUser, RequestWithAuth, WorkshopContext } from '../types/auth.types';

export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';
export const WORKSHOP_ROLES_KEY = 'workshopRoles';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const WorkshopRoles = (...roles: StaffRole[]) => SetMetadata(WORKSHOP_ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser | undefined => {
    const req = ctx.switchToHttp().getRequest<RequestWithAuth>();
    return req.user;
  },
);

export const CurrentWorkshop = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): WorkshopContext | undefined => {
    const req = ctx.switchToHttp().getRequest<RequestWithAuth>();
    return req.workshopContext;
  },
);
