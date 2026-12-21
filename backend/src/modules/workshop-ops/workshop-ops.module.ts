import { Module } from '@nestjs/common';
import { WorkshopOpsController } from './workshop-ops.controller';
import { WorkshopOpsService } from './workshop-ops.service';

@Module({
  controllers: [WorkshopOpsController],
  providers: [WorkshopOpsService],
  exports: [WorkshopOpsService],
})
export class WorkshopOpsModule {}
