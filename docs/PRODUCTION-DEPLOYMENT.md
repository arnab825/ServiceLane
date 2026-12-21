# Production Deployment & Readiness Guide – ServiceLane

> **Status:** Draft v1.0 (Prompt 09 – Testing, Security & Production Readiness)  
> **Important:** ServiceLane is **NOT yet declared production-ready**. Complete the live-environment checklist below before opening public traffic.

---

## 1. Environment Variables Checklist

### Backend (`backend/.env`)
- `NODE_ENV=production`
- `PORT=4000`
- `CORS_ORIGIN=https://your-domain.com`
- `DATABASE_URL` (pooled PostgreSQL / Supabase connection)
- `DIRECT_URL` (direct PostgreSQL connection for Prisma migrations)
- `SUPABASE_URL`, `SUPABASE_JWKS_URL` (recommended) or `SUPABASE_JWT_SECRET`
- `REDIS_URL` (recommended for rate limiting & multi-instance Socket.IO)
- `GEOCODING_BASE_URL` / `GEOCODING_USER_AGENT` / `ROUTING_BASE_URL` (self-hosted or commercial provider for high traffic)
- `HF_API_TOKEN` / `GEMINI_API_KEY` (strictly backend-only — never prefix with `NEXT_PUBLIC_`)

### Frontend (`.env.local` / Hosting Platform)
- `NEXT_PUBLIC_API_URL=https://api.your-domain.com/api/v1`

---

## 2. Database Migration & Startup

```bash
cd backend
npm ci
npm run prisma:generate
npx prisma migrate deploy
npm run build
npm run start:prod
```

For local container orchestration (PostgreSQL+PostGIS, Redis, Backend, Frontend):

```bash
docker compose up --build
```

---

## 3. Recommended Pre-Launch Security & Observability Tasks

1. **Error Tracking (Sentry):** Install `@sentry/nextjs` (frontend) and `@sentry/nestjs` (backend) and configure `SENTRY_DSN` in production.
2. **API Rate Limiting:** Add `@nestjs/throttler` backed by Redis on auth, enquiry, AI, and booking endpoints.
3. **End-to-End Tests (Playwright):** Add live browser E2E specs against a seeded staging database covering customer booking concurrency, estimate version approvals, role restrictions (`TECHNICIAN` blocked from settings/reports), and cross-workshop tenant isolation.
4. **Object Storage:** Wire signed upload/download URLs (Supabase Storage or S3/R2) for private inspection photographs.
5. **Legal Pages:** Publish `/legal/privacy` and `/legal/terms` aligned with your target jurisdiction (e.g., India DPDP Act 2023).
6. **Dependency Audit:** Review and resolve upstream `npm audit` findings before public release.
7. **Bundle Optimization:** Lazy-load `WorkshopMap` (`next/dynamic({ ssr: false })`) on `/workshops` to drop initial route JS from ~396 kB to ~130 kB.
