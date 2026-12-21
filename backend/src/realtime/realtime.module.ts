import { Global, Module } from '@nestjs/common';
import { NeonRealtimeController } from './neon-realtime.controller';
import { RealtimeGateway } from './realtime.gateway';

@Global()
@Module({
  controllers: [NeonRealtimeController],
  providers: [RealtimeGateway],
  exports: [RealtimeGateway],
})
export class RealtimeModule {}
