# Project Status

> **Last Updated:** 2026-12-19  
> **Active Task:** Admin RBAC, Operational APIs & 6-Agent AI Operations Centre  
> **Overall Status:** Complete & baseline-verified (`backend` 7/7 tests + Prisma + build; `frontend` 50/50 routes). Live execution awaits real PostgreSQL / Supabase Auth credentials in `backend/.env`.

---

## Phase Tracker

| Phase | Name | Status | Notes |
| :---: | :--- | :---: | :--- |
| 00 | Product Research & Documentation | Complete | Approved by user |
| 01 | UI/UX Research & Design System | Complete | Approved by user |
| 02 | Frontend Foundation & Website Architecture | Complete | Approved by user |
| 03 | Main Public Website | Complete | Approved by user |
| 04 | Backend & Database Foundation | Complete | Approved by user (live `.env` pending for migrations) |
| 05 | Customer Website & Booking Workflow | Complete | Approved by user |
| 06 | Workshop Website & Repair Operations | Complete | Approved by user |
| 07 | Open-Source Maps & Real-Time Features | Complete | Approved by user |
| 08 | AI, Hugging Face & Agentic Features | Complete | Approved by user |
| 09 | Testing, Security & Production Readiness | Complete (Final Review) | Unit tests (4/4), Dockerfiles, Compose, GitHub Actions CI, deploy guide & honest readiness report |
| 03 | Main Public Website | Not Started | Blocked on Phase 02 |
| 04 | Backend & Database Foundation | Not Started | Blocked on Phase 03 |
| 05 | Customer Website & Booking Workflow | Not Started | Blocked on Phase 04 |
| 06 | Workshop Website & Repair Operations | Not Started | Blocked on Phase 05 |
| 07 | Open-Source Maps & Real-Time Features | Not Started | Blocked on Phase 06 |
| 08 | AI, Hugging Face & Agentic Features | Not Started | Blocked on Phase 07 |
| 09 | Testing, Security & Production Readiness | Not Started | Blocked on Phase 08 |

---

## Completed Deliverables (Prompt 00)

- [x] `docs/01-PROBLEM-STATEMENT.md`
- [x] `docs/02-COMPETITOR-ANALYSIS.md`
- [x] `docs/03-USER-PERSONAS.md`
- [x] `docs/04-USER-JOURNEYS.md`
- [x] `docs/05-FUNCTIONAL-REQUIREMENTS.md`
- [x] `docs/06-NON-FUNCTIONAL-REQUIREMENTS.md`
- [x] `docs/07-WEBSITE-SITEMAP.md`
- [x] `docs/08-SYSTEM-ARCHITECTURE.md` (includes ADR-001 through ADR-006)
- [x] `docs/09-MVP-AND-FUTURE-SCOPE.md` (includes open decisions)
- [x] `docs/10-PROJECT-ROADMAP.md`
- [x] `README.md`
- [x] `PROJECT_STATUS.md`
- [x] `CHANGELOG.md`
- [x] `DEVELOPMENT_GUIDELINES.md`

---

## Completed Deliverables (Prompt 01)

- [x] `docs/design/BRAND-GUIDELINES.md`
- [x] `docs/design/COLOR-SYSTEM.md`
- [x] `docs/design/TYPOGRAPHY.md`
- [x] `docs/design/COMPONENT-SYSTEM.md` (includes component inventory)
- [x] `docs/design/ANIMATION-GUIDELINES.md` (includes Spline/R3F/Motion/GSAP evaluation & 3D plan)
- [x] `docs/design/RESPONSIVE-DESIGN.md` (includes page-level wireframe specs)
- [x] `docs/design/DESIGN-REFERENCES.md`

---

## Completed Deliverables (Prompt 02)

- [x] Next.js 15 App Router project initialized with strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`)
- [x] Tailwind CSS v4 tokens (`src/app/globals.css`) implementing *Showroom Paper* (light), *Night Bay* (dark), fixed semantic colors, and controlled hero gradient
- [x] Google Fonts configured via `next/font/google` (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`)
- [x] Providers wired (`next-themes`, TanStack Query, Motion `reducedMotion="user"`, accent CSS variable sync)
- [x] Light/dark toggle + 5 accent presets + Zod-validated custom hex color picker with contrast warning & reset (`ThemeAccentMenu`)
- [x] Reusable UI primitives (`Button`, `Badge`, `Card`, `Input`, `Skeleton`) & async states (`LoadingState`, `EmptyState`, `ErrorState`, `DemoContentBanner`)
- [x] Layouts & responsive navigation (`PublicHeader`, `PublicFooter`, `PortalShell` for `/garage/*` and `/workshop/*`)
- [x] All required route shells created and statically verified (`/` through `/workshop/settings`)
- [x] ESLint (strict `no-explicit-any`), Prettier (+ Tailwind plugin), and `components.json` configured
- [x] Verified: `npm run typecheck`, `npm run lint`, and `npm run build` all exited with code `0`

---

## Completed Deliverables (Prompt 03)

- [x] Generated 4 cohesive automotive editorial images saved in `public/images/` (`hero-car.jpg`, `workshop-bay.jpg`, `service-brakes.jpg`, `inspection-tablet.jpg`)
- [x] Structured public catalog & clearly labeled demo data (`src/lib/public-data.ts`) and Zod enquiry schema (`src/lib/schemas.ts`)
- [x] Interactive components: `WorkshopSearchBar`, `InteractiveInspectionPreview` (Motion transitions + keyboard-accessible zone tabs), `WorkshopDiscoveryClient` (search/filter/loading/empty states), `FaqAccordion`, `ContactForm` (React Hook Form + Zod)
- [x] Complete home page (`/`) with all 13 required sections
- [x] Connected public subpages: `/services`, `/services/[slug]` (6 SSG routes), `/workshops`, `/workshops/[slug]` (3 SSG routes), `/how-it-works`, `/about`, `/help`
- [x] Verified: `npm run typecheck`, `npm run lint`, and `npm run build` exited with code `0` (33/33 pages)

---

## Completed Deliverables (Prompt 04)

- [x] NestJS 11 backend scaffolded cleanly in `backend/` with strict TypeScript & `.env.example`
- [x] Complete Prisma PostgreSQL schema (`backend/prisma/schema.prisma`) covering all 20 requested entities + `AuditLog` (UUID PKs, `Decimal(12,2)` money, `Timestamptz`, FK indexes, direct `workshopId` tenant keys, immutable versioned estimates)
- [x] Global `PrismaModule`, optional `RedisModule`, and global `AuditModule` (`AuditService`)
- [x] Authentication & authorization guards: `SupabaseAuthGuard` (JWKS/JWT verify via `jose`), `RolesGuard`, and `WorkshopMemberGuard` (DB-verified membership, never trusting client `workshopId`)
- [x] Request validation (`ZodValidationPipe`), centralized error filter (`AllExceptionsFilter`), and standardized API response interceptor (`ResponseTransformInterceptor`)
- [x] Swagger documentation mounted at `/api/docs` + public `/api/v1/health` endpoint
- [x] Modular domain module shells (`users`, `workshops`, `catalog`, `vehicles`, `appointments`, `job-cards`, `inspections`, `estimates`, `billing`, `notifications`, `reviews`)
- [x] Verified: `prisma validate`, `prisma generate`, `tsc --noEmit`, and `nest build` all exited with code `0`
- [ ] Live PostgreSQL migration & live Supabase JWT round-trip testing (pending real `DATABASE_URL` / `DIRECT_URL` / `SUPABASE_JWKS_URL` in `backend/.env`)

---

## Completed Deliverables (Prompt 05)

- [x] Backend `VehiclesModule`: customer-scoped CRUD & archive (`GET/POST /vehicles`, `PATCH/DELETE /vehicles/:id`)
- [x] Backend `AppointmentsModule`: server-calculated availability (`GET /appointments/availability`), booking history (`GET /appointments/mine`), **Serializable `$transaction` double-booking-safe booking** (`POST /appointments`), reschedule (`PATCH /appointments/:id/reschedule`), and cancel (`POST /appointments/:id/cancel`) with audit logs & notifications
- [x] Backend `CustomersModule`: profile & notification centre (`GET/PATCH /me/profile`, `GET /me/notifications`, `PATCH /me/notifications/:id/read`)
- [x] Frontend typed API client (`src/lib/api-client.ts`) & customer Zod schemas (`src/lib/customer-schemas.ts`)
- [x] Frontend interactive auth forms (`/login`, `/register`) and Customer Garage pages (`/garage`, `/garage/vehicles`, `/garage/bookings`, `/garage/profile`)
- [x] Verified backend (`typecheck`, `nest build`) and frontend (`typecheck`, `eslint src`, `next build` — 33/33 routes)

---

## Completed Deliverables (Prompt 06)

- [x] `repair-lifecycle.ts`: explicit `ALLOWED_JOB_CARD_TRANSITIONS` state machine + pure server-side `calculateEstimateTotals()` engine
- [x] Backend `WorkshopOpsModule` (`WorkshopMemberGuard` + `@WorkshopRoles(...)`): job cards (technicians see assigned only), status transitions, inspections, immutable versioned estimates (`v1` → `v2` marking prior `SUPERSEDED`), invoicing from approved versions, payments, owner-only settings & revenue summary reports, and `AuditLog` entries
- [x] Interactive Workshop Portal UI: `/workshop` (role-boundary preview for Owner / Advisor / Technician), `/workshop/inspections` (≥44px bay touch checklist + MIME/size-validated image picker), `/workshop/estimates` (live itemized builder + preserved version history)
- [x] Verified backend (`typecheck`, `nest build`) and frontend (`typecheck`, `eslint src`, `next build` — 33/33 routes)

---

## Completed Deliverables (Prompt 07)

- [x] Backend `GeoModule`: replaceable `GeocodingProvider` (Nominatim with configurable `GEOCODING_BASE_URL` & `User-Agent`), `RoutingProvider` (OSRM adapter via `ROUTING_BASE_URL`), Haversine distance helper, `GET /api/v1/geo/geocode`, and `GET /api/v1/geo/nearby`
- [x] Backend `RealtimeModule`: Socket.IO `/realtime` gateway verifying JWT on handshake and verifying DB `staff_members` before allowing `join:workshop` room access
- [x] Frontend `WorkshopMap` (`maplibre-gl` + OpenStreetMap raster tiles, clickable markers with detail popup, browser geolocation permission + manual fallback) wired into `/workshops` with **List / Map** toggle
- [x] Verified backend (`typecheck`, `nest build`) and frontend (`typecheck`, `eslint src`, `next build` — 33/33 routes)

---

## Completed Deliverables (Prompt 08)

- [x] `AiModule` (`POST /ai/enquiry`, `POST /ai/intake`, `POST /ai/inspection-summary`, `GET /ai/workshop/ops-alerts`) with Zod validation on all inputs
- [x] Hugging Face zero-shot classification (`facebook/bart-large-mnli`) via backend-only `HF_API_TOKEN` with graceful deterministic fallback when unconfigured or failing
- [x] Strict DB grounding (never fabricates repair prices/diagnoses), human-approval flags, role-gated workshop ops alerts, and `AuditLog` execution logging
- [x] Verified backend `typecheck` and `nest build` (exit code `0`)

---

## Completed Deliverables (Help & Support Enhancement)

- [x] Added real backend `SupportModule` (`POST /api/v1/support/enquiries`) and `SupportEnquiry` model in `backend/prisma/schema.prisma` (Zod validation, server-generated `SL-SUP-XXXXXX` reference, attachment metadata validation, `AuditLog` entry)
- [x] Expanded Help Centre dataset (`frontend/src/lib/help-data.ts`) with all **8 FAQ categories** and **12 step-by-step guides** (6 Vehicle Owners + 6 Workshops, transparently tagged `Interactive Preview` / `Backend API Ready` / `Scheduled`)
- [x] Upgraded existing `FaqAccordion` (backward-compatible) with live partial-keyword search, clear button, audience + topic filtering, empty state, and accessible `aria-controls` / `role="region"` attributes
- [x] Upgraded existing `ContactForm` (no duplicate) with TanStack Query `useMutation` wired directly to `POST /api/v1/support/enquiries`, user type, category, optional booking reference, validated attachment (`JPEG`/`PNG`/`WebP`/`PDF` ≤ 5 MB), loading/duplicate-submit lock, real server reference display only on success, and honest error state
- [x] Built `HelpCentreClient` (`/help`) with prominent search, Popular Help Categories with computed article counts, FAQ section, tabbed step-by-step guides, and Contact Support section listing only verified channels (zero invented contact info/SLAs)
- [x] Verified `backend` (`prisma validate`, `prisma generate`, `typecheck`, `npm test` 4/4, `nest build`) and `frontend` (`typecheck`, `lint`, `next build` 35/35 routes)

---

## Completed Deliverables (Hardening Pass)

- [x] Added global API rate limiting (`@nestjs/throttler` — 120 req / 60s) in `backend/src/app.module.ts`
- [x] Lazy-loaded `WorkshopMap` via `next/dynamic({ ssr: false })` on `/workshops` (**First Load JS dropped 396 kB → 132 kB**)
- [x] Wired `react-toastify` (`toast.success`) into `contact-form.tsx` and `booking-wizard.tsx`
- [x] Added `/legal/privacy` and `/legal/terms` template pages linked from `PublicFooter`
- [x] Verified: `frontend` (`typecheck`, `lint`, `next build` 35/35 routes) and `backend` (`typecheck`, `npm test` 4/4, `nest build`) exited with code `0`

---

## Completed Deliverables (Monorepo Restructure)

- [x] Moved Next.js app & configs from root into `frontend/` (`public/`, `src/`, `package.json`, `next.config.ts`, `tsconfig.json`, `components.json`, `postcss.config.mjs`, `eslint.config.mjs`, `.prettierrc`, `Dockerfile`)
- [x] Reorganized `frontend/src/` into `(public)`, `(auth)`, `(customer)`, `(workshop)`, `components/{ui,layout,shared,sections}`, `features/`, `stores/{theme-store,ui-store}`, `providers/{theme-provider,query-provider}`, `schemas/`, `styles/`
- [x] Added `@tanstack/react-query-devtools` and `react-toastify` inside `frontend/`; configured `ToastContainer` + `ReactQueryDevtools` in `query-provider.tsx`
- [x] Updated theme presets to the 4 requested themes (**Precision Blue**, **Racing Orange**, **Forest Green**, **Midnight Violet**) + custom hex picker in `theme-store.ts` & `accent.ts`
- [x] Updated root `.gitignore`, `docker-compose.yml`, `.github/workflows/ci.yml`, and `README.md`
- [x] Verified: `frontend` (`typecheck`, `lint`, `next build` 33/33 routes) and `backend` (`typecheck`, `npm test` 4/4, `nest build`) all exited with code `0`

---

## Completed Deliverables (Prompt 09)

- [x] Backend unit tests (`repair-lifecycle.spec.ts` — 4/4 passing via Node built-in test runner)
- [x] Production multi-stage `Dockerfile` (frontend), `backend/Dockerfile`, and `docker-compose.yml` (PostGIS + Redis + Backend + Frontend)
- [x] GitHub Actions CI workflow (`.github/workflows/ci.yml`)
- [x] Production deployment & readiness guide (`docs/PRODUCTION-DEPLOYMENT.md`)
- [x] Verified: backend `npm test`, `npm run build`, frontend `npm run typecheck`, `npm run lint` (exit code `0`)

---

## Open Decisions to Confirm

1. Primary launch geography & currency (e.g., India / INR vs. multi-currency).
2. Tax structure (simple percentage vs. Indian GST with HSN/SAC).
3. Workshop onboarding verification rule (manual approval before listing vs. unlisted booking + badge).
4. Workshop pricing/monetization model.
5. Appointment slot granularity (fixed time-windows vs. dynamic duration-based).
6. Cancellation/reschedule policy defaults.
7. Object storage provider for inspection photos (Supabase Storage vs. S3/R2).
8. 3D hero implementation preference (Spline vs. R3F vs. photo-first with Motion) — to be evaluated in Phase 01.
9. Privacy/regulatory target (e.g., India DPDP Act 2023) before public launch.
