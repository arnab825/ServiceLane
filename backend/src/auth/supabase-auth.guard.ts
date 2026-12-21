import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { IS_PUBLIC_KEY } from '../common/decorators/auth.decorators';
import type { RequestWithAuth } from '../common/types/auth.types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  private jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {
    const jwksUrl =
      process.env.NEON_AUTH_JWKS_URL || process.env.SUPABASE_JWKS_URL;
    if (jwksUrl && jwksUrl.startsWith('https://')) {
      this.jwks = createRemoteJWKSet(new URL(jwksUrl));
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<RequestWithAuth>();
    const authHeader = request.headers.authorization;
    const rawHeader = Array.isArray(authHeader) ? authHeader[0] : authHeader;

    if (!rawHeader || !rawHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = rawHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Bearer token is empty');
    }

    const claims = await this.verifyToken(token);

    let user = await this.prisma.user.findUnique({
      where: { authUserId: claims.sub },
      include: { customerProfile: { select: { id: true } } },
    });

    if (!user && claims.email) {
      const invited = await this.prisma.user.findUnique({
        where: { email: claims.email.toLowerCase() },
        include: { customerProfile: { select: { id: true } } },
      });
      if (invited && invited.authUserId.startsWith('invited:')) {
        user = await this.prisma.user.update({
          where: { id: invited.id },
          data: {
            authUserId: claims.sub,
            emailVerified: Boolean(claims.emailVerified),
            ...(claims.picture && !invited.avatarUrl ? { avatarUrl: claims.picture } : {}),
          },
          include: { customerProfile: { select: { id: true } } },
        });
      } else {
        user = await this.prisma.user.create({
          data: {
            authUserId: claims.sub,
            email: claims.email,
            fullName: claims.name ?? (claims.email.split('@')[0] || 'ServiceLane User'),
            emailVerified: Boolean(claims.emailVerified),
            ...(claims.picture ? { avatarUrl: claims.picture } : {}),
            customerProfile: { create: {} },
          },
          include: { customerProfile: { select: { id: true } } },
        });
      }
    }

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User account is not registered or is inactive');
    }

    request.user = {
      id: user.id,
      authUserId: user.authUserId,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      customerProfileId: user.customerProfile?.id ?? null,
    };

    return true;
  }

  private async verifyToken(
    token: string,
  ): Promise<{
    sub: string;
    email?: string;
    name?: string;
    picture?: string;
    emailVerified?: boolean;
  }> {
    try {
      const secret = process.env.SUPABASE_JWT_SECRET;
      let payload: Record<string, unknown>;

      if (this.jwks) {
        const verified = await jwtVerify(token, this.jwks);
        payload = verified.payload as Record<string, unknown>;
      } else if (secret) {
        const encoded = new TextEncoder().encode(secret);
        const verified = await jwtVerify(token, encoded);
        payload = verified.payload as Record<string, unknown>;
      } else {
        throw new UnauthorizedException(
          'Server authentication verifier is not configured (set NEON_AUTH_JWKS_URL, SUPABASE_JWKS_URL, or SUPABASE_JWT_SECRET)',
        );
      }

      const sub = typeof payload.sub === 'string' ? payload.sub : undefined;
      if (!sub) {
        throw new UnauthorizedException('Token is missing subject claim');
      }
      return {
        sub,
        email: typeof payload.email === 'string' ? payload.email : undefined,
        name: typeof payload.name === 'string' ? payload.name : undefined,
        picture:
          typeof payload.picture === 'string'
            ? payload.picture
            : typeof payload.image === 'string'
              ? payload.image
              : undefined,
        emailVerified: Boolean(payload.email_verified ?? payload.emailVerified),
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Invalid or expired authentication token');
    }
  }
}
