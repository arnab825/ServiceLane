import type { StaffRole, UserRole } from '@prisma/client';

export interface AuthenticatedUser {
  id: string;
  authUserId: string;
  email: string;
  fullName: string;
  role: UserRole;
  customerProfileId: string | null;
}

export interface WorkshopContext {
  workshopId: string;
  staffMemberId: string;
  staffRole: StaffRole;
  branchId: string | null;
}

export interface RequestWithAuth {
  user?: AuthenticatedUser;
  workshopContext?: WorkshopContext;
  headers: Record<string, string | string[] | undefined>;
  params: Record<string, string | undefined>;
  url: string;
  method: string;
}
