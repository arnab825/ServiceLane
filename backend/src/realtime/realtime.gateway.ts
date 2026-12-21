import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';

interface SocketAuthData {
  userId?: string;
}

/**
 * Real-time Socket.IO gateway for repair status updates, appointments, and notifications.
 * Security: authenticates JWT on handshake and verifies DB `staff_members` before joining
 * any workshop room—clients can NEVER join arbitrary rooms.
 */
@WebSocketGateway({
  cors: {
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(',').map((o) => o.trim()),
    credentials: true,
  },
  namespace: '/realtime',
})
export class RealtimeGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  private jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

  constructor(private readonly prisma: PrismaService) {
    const jwksUrl = process.env.SUPABASE_JWKS_URL;
    if (jwksUrl && jwksUrl.startsWith('https://')) {
      this.jwks = createRemoteJWKSet(new URL(jwksUrl));
    }
  }

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token =
        typeof client.handshake.auth?.token === 'string' ? client.handshake.auth.token : '';
      if (!token) {
        client.disconnect(true);
        return;
      }

      const authUserId = await this.verifyJwt(token);
      if (!authUserId) {
        client.disconnect(true);
        return;
      }

      const user = await this.prisma.user.findUnique({
        where: { authUserId },
        select: { id: true, isActive: true },
      });
      if (!user || !user.isActive) {
        client.disconnect(true);
        return;
      }

      (client.data as SocketAuthData).userId = user.id;
      await client.join(`user:${user.id}`);
    } catch (err) {
      this.logger.warn(`Socket rejected: ${err instanceof Error ? err.message : String(err)}`);
      client.disconnect(true);
    }
  }

  @SubscribeMessage('join:workshop')
  async handleJoinWorkshop(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { workshopId?: string },
  ) {
    const userId = (client.data as SocketAuthData).userId;
    const workshopId = payload?.workshopId;
    if (!userId || !workshopId) {
      return { ok: false, error: 'Invalid request' };
    }

    const membership = await this.prisma.staffMember.findFirst({
      where: { userId, workshopId, isActive: true },
      select: { id: true },
    });
    if (!membership) {
      return { ok: false, error: 'Forbidden' };
    }

    await client.join(`workshop:${workshopId}`);
    return { ok: true, room: `workshop:${workshopId}` };
  }

  emitRepairUpdate(workshopId: string, customerUserId: string, payload: unknown): void {
    this.server.to(`workshop:${workshopId}`).emit('repair:updated', payload);
    this.server.to(`user:${customerUserId}`).emit('repair:updated', payload);
  }

  emitAppointmentUpdate(workshopId: string, customerUserId: string, payload: unknown): void {
    this.server.to(`workshop:${workshopId}`).emit('appointment:updated', payload);
    this.server.to(`user:${customerUserId}`).emit('appointment:updated', payload);
  }

  emitNotification(userId: string, payload: unknown): void {
    this.server.to(`user:${userId}`).emit('notification:created', payload);
  }

  private async verifyJwt(token: string): Promise<string | null> {
    const secret = process.env.SUPABASE_JWT_SECRET;
    if (this.jwks) {
      const verified = await jwtVerify(token, this.jwks);
      return verified.payload.sub ?? null;
    }
    if (secret) {
      const verified = await jwtVerify(token, new TextEncoder().encode(secret));
      return verified.payload.sub ?? null;
    }
    return null;
  }
}
