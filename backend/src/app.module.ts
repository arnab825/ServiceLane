import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { RolesGuard } from './auth/roles.guard';
import { SupabaseAuthGuard } from './auth/supabase-auth.guard';
import { HealthModule } from './health/health.module';
import { AdminModule } from './modules/admin/admin.module';
import { AiModule } from './modules/ai/ai.module';
import { AiOperationsModule } from './modules/ai-operations/ai-operations.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { CustomersModule } from './modules/customers/customers.module';
import {
  BillingModule,
  EstimatesModule,
  InspectionsModule,
  JobCardsModule,
  UsersModule,
} from './modules/domain-modules';
import { GeoModule } from './modules/geo/geo.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { SupportModule } from './modules/support/support.module';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { WorkshopOpsModule } from './modules/workshop-ops/workshop-ops.module';
import { WorkshopsModule } from './modules/workshops/workshops.module';
import { RealtimeModule } from './realtime/realtime.module';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    PrismaModule,
    RedisModule,
    RealtimeModule,
    AuditModule,
    AuthModule,
    HealthModule,
    GeoModule,
    AiModule,
    AiOperationsModule,
    AdminModule,
    SupportModule,
    UsersModule,
    WorkshopsModule,
    CatalogModule,
    CustomersModule,
    VehiclesModule,
    WorkshopOpsModule,
    AppointmentsModule,
    JobCardsModule,
    InspectionsModule,
    EstimatesModule,
    BillingModule,
    NotificationsModule,
    ReviewsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: SupabaseAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
