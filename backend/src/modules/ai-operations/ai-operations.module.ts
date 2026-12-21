import { Module } from '@nestjs/common';
import { AdminPermissionGuard } from '../../auth/admin-permission.guard';
import { AiOperationsController } from './ai-operations.controller';
import { AiOperationsService } from './ai-operations.service';

@Module({
  controllers: [AiOperationsController],
  providers: [AiOperationsService, AdminPermissionGuard],
})
export class AiOperationsModule {}
