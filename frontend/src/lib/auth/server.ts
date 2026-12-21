import { createNeonAuth } from '@neon/auth/next/server';

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL ?? process.env.NEXT_PUBLIC_NEON_AUTH_URL ?? '',
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET ?? 'servicelane-dev-cookie-secret-change-in-prod-32',
  },
});
