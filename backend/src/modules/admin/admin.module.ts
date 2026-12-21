import { Module } from '@nestjs/common';
import { AdminPermissionGuard } from '../../auth/admin-permission.guard';
import { AdminController } from './admin.controller';

@Module({
  controllers: [AdminController],
  providers: [AdminPermissionGuard],
})
export class AdminModule {}
