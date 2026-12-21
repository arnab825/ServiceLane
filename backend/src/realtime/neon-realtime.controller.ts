import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, Roles } from '../common/decorators/auth.decorators';
import type { AuthenticatedUser } from '../common/types/auth.types';

type RealtimeServerModule = {
  createRealtime: (opts: { secret: string; db: string }) => {
    seal: (opts: { query: unknown }) => Promise<unknown>;
  };
  rawSql: <T>(sql: string, params: unknown[]) => unknown;
};

@ApiTags('Neon Realtime')
@ApiBearerAuth()
@Controller('realtime')
export class NeonRealtimeController {
  @Roles(UserRole.CUSTOMER)
  @Get('live-appointments')
  @ApiOperation({
    summary: 'Seal a live query for the authenticated customer appointments (Neon Realtime)',
  })
  async sealLiveAppointments(@CurrentUser() user: AuthenticatedUser) {
    const secret = process.env.NEON_REALTIME_SECRET;
    if (!secret) {
      throw new ServiceUnavailableException(
        'NEON_REALTIME_SECRET is not configured on the backend.',
      );
    }
    if (!user.customerProfileId) {
      throw new ServiceUnavailableException('Customer profile is not initialized.');
    }

    // Load ESM subpath dynamically under NestJS CommonJS moduleResolution
    const { createRealtime, rawSql } = (await import(
      '@neon/realtime/server' as string
    )) as RealtimeServerModule;

    const realtime = createRealtime({ secret, db: 'neondb' });
    const query = rawSql<{
      id: string;
      status: string;
      scheduledStart: string;
      workshopId: string;
    }>(
      `SELECT id, status, "scheduledStart", "workshopId" FROM appointments WHERE "customerId" = $1 ORDER BY "scheduledStart" DESC LIMIT 50`,
      [user.customerProfileId],
    );

    const sealed = await realtime.seal({ query });
    return {
      url: process.env.NEON_REALTIME_URL ?? null,
      sealed,
    };
  }
}
