import { Module } from '@nestjs/common';
import { RolesGuard } from './roles.guard';
import { SupabaseAuthGuard } from './supabase-auth.guard';
import { WorkshopMemberGuard } from './workshop-member.guard';

@Module({
  providers: [SupabaseAuthGuard, RolesGuard, WorkshopMemberGuard],
  exports: [SupabaseAuthGuard, RolesGuard, WorkshopMemberGuard],
})
export class AuthModule {}
