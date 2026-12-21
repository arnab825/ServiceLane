# Changelog

All notable documentation, architecture, and code changes for **ServiceLane** are recorded in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### Added – Admin RBAC, Admin APIs & 6-Agent AI Operations Centre – 2026-12-19
- Added `AdminProfile`, `AdminRoleType` (6 internal roles), `SupportPriority`, `AgentExecution`, `AgentApproval`, and support assignment/internal-note fields in `backend/prisma/schema.prisma`.
- Implemented `backend/src/auth/admin-permissions.ts`, `AdminPermissionGuard` (`@AdminPermissions(...)`), and unit tests (`admin-permissions.spec.ts`).
- Implemented `backend/src/modules/admin/` (`GET /admin/overview`, `/admin/users`, `PATCH /admin/users/:id/status`, `/admin/workshops`, `PATCH /admin/workshops/:id/verify`, `/admin/support`, `PATCH /admin/support/:id`, `/admin/audit-logs`).
- Implemented `backend/src/modules/ai-operations/` covering all 6 DB-grounded internal agents (`support-triage`, `workshop-verification`, `operations-monitoring`, `payment-investigation`, `fraud-risk`, `admin-intelligence`), execution persistence, and human approval queue (`POST /admin/ai/approvals/:id/decide`).
- Built interactive `/admin/ai-operations` UI (`frontend/src/features/admin/ai-operations-client.tsx`) with Agents (6), Approval Centre, and Executions tabs (zero fabricated stats or fake runs).
- Verified `backend` (`prisma validate`, `prisma generate`, `typecheck`, `npm test` — **7/7 passed**, `nest build`) and `frontend` (`typecheck`, `lint`, `next build` — **50/50 routes**).

### Added – Admin & AI Operations Phase 1 (Tasks 3–5) & Phase 2 `(admin)` Foundation – 2026-12-19
- Completed `docs/ADMIN-ARCHITECTURE-AUDIT.md` with Auth/RBAC audit, Prisma schema audit (22 existing entities), planned non-duplicate entities, and granular 6-role Admin Permission Matrix.
- Extended `frontend/src/lib/navigation.ts` (`ADMIN_NAV_ITEMS` — 15 modules) and `frontend/src/components/layout/portal-shell.tsx` icons (zero layout duplication).
- Created `frontend/src/app/(admin)/admin/` layout + Overview page (zero fabricated stats) + 14 module route pages (`/admin/users`, `/workshops`, `/verification`, `/bookings`, `/repairs`, `/support`, `/disputes`, `/payments`, `/moderation`, `/ai-operations`, `/notifications`, `/reports`, `/audit-logs`, `/settings`).
- Verified `frontend` (`typecheck`, `lint`, `next build` — **50/50 routes**).

### Added – Admin & AI Operations Phase 1, Task 2 (Backend Architecture Audit) – 2026-12-19
- Appended full NestJS backend module, guard-chain, dependency, and gap audit to `docs/ADMIN-ARCHITECTURE-AUDIT.md`.

### Added – Admin & AI Operations Phase 1, Task 1 (Frontend Architecture Audit) – 2026-12-19
- Created `docs/ADMIN-ARCHITECTURE-AUDIT.md` documenting the read-only inspection of `frontend/` stack, route groups, reusable primitives, gaps for `/admin/*`, and risks prior to implementation.

### Added – Help & Support Enhancement – 2026-12-19
- Added `SupportEnquiry` model in `backend/prisma/schema.prisma` and `backend/src/modules/support/` (`POST /api/v1/support/enquiries`) with Zod validation, attachment metadata validation, server-generated `SL-SUP-XXXXXX` reference, and audit logging.
- Added `frontend/src/lib/help-data.ts` organizing FAQs across all 8 categories plus 6 Vehicle Owner and 6 Workshop step-by-step guides with honest implementation status badges.
- Upgraded `FaqAccordion` (backward-compatible) with live search, clear button, combined audience + category filtering, empty state, and improved ARIA accessibility.
- Upgraded `ContactForm` to submit directly to `POST /api/v1/support/enquiries` via TanStack Query `useMutation` with duplicate-submission protection, optional booking ref & attachment validation, server-issued reference on success, and honest API failure handling.
- Rebuilt `/help` via `HelpCentreClient` preserving the existing visual identity and theme customization system.

### Added – Hardening Pass (Rate Limiting, Performance, Toasts & Legal) – 2026-12-19
- Installed `@nestjs/throttler` in `backend/` and enabled global `ThrottlerGuard` (`120` requests per `60s`).
- Lazy-loaded `WorkshopMap` via `next/dynamic({ ssr: false })` in `frontend/src/features/workshops/workshop-discovery-client.tsx`, reducing `/workshops` First Load JS from **396 kB** to **132 kB**.
- Wired `react-toastify` success feedback into `contact-form.tsx` and `booking-wizard.tsx`.
- Added draft `/legal/privacy` and `/legal/terms` routes linked from `PublicFooter`.
- Verified `frontend` (`typecheck`, `lint`, `next build` — 35/35 routes) and `backend` (`typecheck`, `npm test` — 4/4, `nest build`).

### Changed – Monorepo Restructure (`frontend/` + `backend/`) – 2026-12-19
- Moved the Next.js application, configs, and dependencies from root into `frontend/` while keeping `backend/`, `docs/`, and root documentation cleanly separated.
- Reorganized `frontend/src/` into route groups `(public)`, `(auth)`, `(customer)`, `(workshop)`, `components/{ui,layout,shared,sections}`, `features/{authentication,bookings,vehicles,workshops,notifications}`, `stores/{theme-store,ui-store}`, `providers/{theme-provider,query-provider}`, `schemas/`, and `styles/globals.css`.
- Added `@tanstack/react-query-devtools` and `react-toastify` to `frontend/package.json` and wired them into `providers/query-provider.tsx`.
- Updated theme presets to **Precision Blue**, **Racing Orange**, **Forest Green**, and **Midnight Violet** plus custom hex picker persisted via Zustand `theme-store.ts`.
- Updated `.gitignore`, `docker-compose.yml`, `.github/workflows/ci.yml`, `frontend/components.json`, `frontend/tsconfig.json`, `frontend/eslint.config.mjs`, and `README.md`.
- Verified both `frontend/` (`typecheck`, `lint`, `next build` — 33/33 routes preserved) and `backend/` (`typecheck`, `npm test` — 4/4, `nest build`).

### Added – Prompt 09 (Testing, Security and Production Readiness) – 2026-12-19
- Added backend unit tests (`backend/src/modules/workshop-ops/repair-lifecycle.spec.ts`) covering state-machine transitions and server-side estimate math (4/4 passing).
- Added multi-stage `Dockerfile` (frontend), `backend/Dockerfile`, `docker-compose.yml` (PostGIS + Redis + Backend + Frontend), `.github/workflows/ci.yml`, and `docs/PRODUCTION-DEPLOYMENT.md`.
- Verified backend unit tests & build plus frontend typecheck & lint (all exit code `0`).

### Added – Prompt 08 (AI, Hugging Face and Agentic Features) – 2026-12-19
- Added `backend/src/modules/ai/` implementing 4 Zod-validated, DB-grounded AI workflows: customer enquiry chatbot, customer intake agent (Hugging Face zero-shot via backend-only `HF_API_TOKEN` + deterministic fallback), inspection summary agent, and role-gated workshop operations alert agent (delayed jobs, pending estimates, overlapping bookings).
- Added backend-only AI environment placeholders to `backend/.env.example` and audit execution logging via `AuditService`.
- Verified backend builds cleanly (`tsc --noEmit`, `nest build`).

### Added – Prompt 07 (Open-Source Maps and Real-Time Features) – 2026-12-19
- Added `backend/src/modules/geo/` with replaceable Nominatim geocoding and OSRM routing adapters, Haversine distance filtering, `GET /api/v1/geo/geocode`, and `GET /api/v1/geo/nearby`.
- Added `backend/src/realtime/` (`RealtimeGateway` on Socket.IO `/realtime`) with JWT handshake auth and DB-verified `staff_members` room authorization for `workshop:<id>` and `user:<id>`.
- Added `src/components/features/maps/workshop-map.tsx` (MapLibre GL JS + OSM tiles, clickable markers, detail popup, geolocation permission & fallback) and integrated a **List / Map** view switcher into `/workshops`.
- Verified backend and frontend builds cleanly (`tsc --noEmit`, `nest build`, `eslint src`, `next build` — 33/33 routes).

### Added – Prompt 06 (Workshop Website and Repair Operations) – 2026-12-19
- Added `backend/src/modules/workshop-ops/` with explicit `ALLOWED_JOB_CARD_TRANSITIONS` state machine, pure server-side `calculateEstimateTotals()` pricing engine, tenant-scoped `WorkshopMemberGuard` + `@WorkshopRoles(...)` enforcement, job cards, inspections, immutable estimate versioning (`v1` → `v2` preserving `SUPERSEDED` records), invoicing, payment recording, owner-only settings & summary reports, and audit logging.
- Built interactive Workshop Portal pages: `/workshop` (role-scoped preview showing technician restriction from financial settings/estimates), `/workshop/inspections` (tablet-ready bay checklist with MIME/size-validated image selection), and `/workshop/estimates` (itemized builder + version history).
- Verified backend and frontend (`tsc --noEmit`, `nest build`, `eslint src`, `next build` — 33/33 routes).

### Added – Prompt 05 (Customer Website and Booking Workflow) – 2026-12-19
- Implemented NestJS `VehiclesModule` (strictly customer-owned CRUD & archive), `AppointmentsModule` (availability calculation + **Serializable `$transaction` double-booking protection**, reschedule, cancel, history, notifications & audit logs), and `CustomersModule` (profile & notification centre).
- Built typed frontend API client (`src/lib/api-client.ts`) and shared Zod schemas (`src/lib/customer-schemas.ts`).
- Implemented interactive Zod-validated `/login` & `/register` forms and Customer Garage pages (`/garage`, `/garage/vehicles`, `/garage/bookings` 3-step stepper + cancel/reschedule, `/garage/profile` + notification centre).
- Excluded `backend/` from root `tsconfig.json` and `eslint.config.mjs`; narrowed root `lint` script to `eslint src`.
- Verified both backend and frontend compile cleanly (`tsc --noEmit`, `nest build`, `eslint src`, `next build` 33/33 routes).

### Added – Prompt 04 (Backend and Database Foundation) – 2026-12-19
- Scaffolded NestJS 11 modular backend in `backend/` with strict TypeScript, Helmet, CORS, global `/api/v1` prefix, and Swagger docs at `/api/docs`.
- Authored PostgreSQL Prisma schema (`backend/prisma/schema.prisma`) with 21 entities: `User`, `CustomerProfile`, `WorkshopProfile`, `WorkshopBranch`, `StaffMember`, `Vehicle`, `ServiceCategory`, `Service`, `Appointment`, `JobCard`, `Inspection`, `InspectionItem`, `RepairEstimate`, `EstimateItem`, `EstimateApproval`, `WorkOrder`, `Invoice`, `Payment`, `Notification`, `Review`, and `AuditLog`.
- Implemented `SupabaseAuthGuard`, `RolesGuard`, and DB-backed `WorkshopMemberGuard` (tenant authorization strictly derived from `staff_members`, never trusting client-supplied `workshopId`).
- Added `ZodValidationPipe`, `AllExceptionsFilter`, `ResponseTransformInterceptor`, `PrismaModule`, optional `RedisModule`, `AuditService`, `/api/v1/health`, and domain module shells.
- Verified with `prisma validate`, `prisma generate`, `npm run typecheck`, and `npm run build` (all exit code `0`).

### Added – Prompt 03 (Main Public Website) – 2026-12-19
- Generated cohesive automotive editorial photography in `public/images/` (`hero-car.jpg`, `workshop-bay.jpg`, `service-brakes.jpg`, `inspection-tablet.jpg`).
- Built complete responsive public homepage (`/`) covering hero + search, clarity strip, service categories, how-it-works, interactive digital inspection preview, estimate snapshot, featured demo workshops, workshop registration band, clearly labeled demonstration testimonials, maintenance guides, FAQ accordion, and Zod-validated contact form.
- Implemented dynamic public pages: `/services`, `/services/[slug]` (6 routes), `/workshops` (working search, category filtering, loading skeletons, empty state), `/workshops/[slug]` (3 routes), `/how-it-works`, `/about`, and `/help`.
- Verified with `npm run typecheck`, `npm run lint`, and `npm run build` (33/33 static/SSG pages built cleanly).

### Added – Prompt 02 (Frontend Foundation and Website Architecture) – 2026-12-19
- Initialized Next.js 15 App Router + strict TypeScript + Tailwind CSS v4 web application in `e:\ServiceLane`.
- Configured ESLint (with `@typescript-eslint/no-explicit-any: error`), Prettier (with `prettier-plugin-tailwindcss`), and shadcn/ui config (`components.json`).
- Installed core stack: `motion`, `lucide-react`, `@tanstack/react-query`, `zustand`, `react-hook-form`, `zod`, `next-themes`, `clsx`, `tailwind-merge`, `class-variance-authority`.
- Implemented design tokens, light/dark themes, and accent-color customization (5 presets + Zod-validated custom hex picker with automatic WCAG contrast foreground & warning).
- Built shared layout shells (`PublicHeader`, `PublicFooter`, `PortalShell`), UI primitives (`src/components/ui/*`), and reusable loading/error/empty states.
- Created all required routes under `/`, `/services`, `/workshops`, `/how-it-works`, `/about`, `/help`, `/login`, `/register`, `/garage/*`, and `/workshop/*`.
- Verified with `npm run typecheck`, `npm run lint`, and `npm run build` (24/24 static routes generated cleanly).

### Added – Prompt 01 (UI/UX Research and Design System) – 2026-12-19
- Created complete design system documentation under `docs/design/`:
  - `docs/design/BRAND-GUIDELINES.md`
  - `docs/design/COLOR-SYSTEM.md` (light/dark tokens, semantic status colors, 5 accent presets + custom color picker spec)
  - `docs/design/TYPOGRAPHY.md` (Plus Jakarta Sans, Inter, JetBrains Mono scale & tabular-nums rules)
  - `docs/design/COMPONENT-SYSTEM.md` (primitives, domain cards/booking components, full component inventory)
  - `docs/design/ANIMATION-GUIDELINES.md` (Motion/R3F/Spline/GSAP evaluation & 3D hero/inspection plan)
  - `docs/design/RESPONSIVE-DESIGN.md` (breakpoints & page-level wireframes)
  - `docs/design/DESIGN-REFERENCES.md` (Porsche, BMW, AutoLeap, Tekmetric/Shopmonkey study)

### Added – Prompt 00 (Product Research and Documentation) – 2026-12-19
- Created core product & architecture documentation under `docs/`:
  - `docs/01-PROBLEM-STATEMENT.md`
  - `docs/02-COMPETITOR-ANALYSIS.md` (verified public research for AutoLeap, Tekmetric, Shopmonkey, GoMechanic, myTVS, CarVaidya, and Pitstop)
  - `docs/03-USER-PERSONAS.md`
  - `docs/04-USER-JOURNEYS.md`
  - `docs/05-FUNCTIONAL-REQUIREMENTS.md`
  - `docs/06-NON-FUNCTIONAL-REQUIREMENTS.md`
  - `docs/07-WEBSITE-SITEMAP.md`
  - `docs/08-SYSTEM-ARCHITECTURE.md` (including ADR-001 to ADR-006 and ER overview)
  - `docs/09-MVP-AND-FUTURE-SCOPE.md` (including open stakeholder decisions)
  - `docs/10-PROJECT-ROADMAP.md`
- Created root project documents:
  - `README.md`
  - `PROJECT_STATUS.md`
  - `CHANGELOG.md`
  - `DEVELOPMENT_GUIDELINES.md`

## [2026-12-21] — Phase 1: Authentication & Platform Foundation
- Standardized on **Neon Auth** (`@neon/auth/next` + `NEON_AUTH_JWKS_URL` EdDSA JWT verification) with **Neon Postgres** and **Cloudinary**.
- Connected `/admin` Overview to `GET /api/v1/admin/overview` via `AdminOverviewClient`.
- Verified `prisma validate`, `nest build`, `npm test` (7/7), `tsc --noEmit`, `eslint` (0 errors), and `next build` (50/50 routes).
