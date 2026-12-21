# ServiceLane – Admin & AI Operations Architecture Audit

> **Status:** In Progress — **Phase 1, Task 1 Complete**  
> **Scope:** Read-only audit of existing repository architecture prior to designing and implementing the AI-Powered Admin Operations Centre, Support Management, and Platform Administration.

---

## Phase 1, Task 1 — Current Frontend Architecture Audit

### 1. Stack & Dependencies (`frontend/package.json`)
- **Framework:** Next.js `^15.2.0` (App Router) + React `^19.0.0` + TypeScript `^5.7.3` (strict mode + `noUncheckedIndexedAccess`).
- **Styling & UI:** Tailwind CSS `^4.0.9`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `next-themes`.
- **State & Data:** Zustand `^5.0.3` (client UI state & theme persistence), TanStack Query `^5.66.0` (+ Devtools `^5.108.9`).
- **Forms & Validation:** React Hook Form `^7.54.2`, Zod `^3.24.2`.
- **Motion, Notifications & Maps:** `motion` `^12.4.7`, `react-toastify` `^11.2.0`, `maplibre-gl` `^6.23.0` (lazy-loaded on `/workshops`).
- **No unnecessary packages installed** — no Redux, no separate mobile/Electron code, no AI SDKs leaked into the frontend bundle.

### 2. Route Groups & Existing Pages (`frontend/src/app/`)
| Route Group | Routes | Purpose |
| :--- | :--- | :--- |
| `(public)` | `/`, `/services`, `/services/[slug]`, `/workshops`, `/workshops/[slug]`, `/how-it-works`, `/about`, `/help`, `/legal/privacy`, `/legal/terms` | Marketing, discovery, Help & Support Centre, legal templates |
| `(auth)` | `/login`, `/register` | Unified auth entry pages (currently Zod-validated forms awaiting live Supabase Auth wiring) |
| `(customer)` | `/garage`, `/garage/vehicles`, `/garage/bookings`, `/garage/repairs`, `/garage/estimates`, `/garage/profile` | Vehicle owner workspace |
| `(workshop)` | `/workshop`, `/workshop/appointments`, `/workshop/job-cards`, `/workshop/inspections`, `/workshop/estimates`, `/workshop/technicians`, `/workshop/settings` | Workshop team workspace |
| **`(admin)`** | **Not yet created** | **To be added in Phase 2 (`/admin/*`)** |

### 3. Reusable Shared Infrastructure Ready for Admin Reuse
- **Layout Shell:** `src/components/layout/portal-shell.tsx` — Already provides a responsive sidebar, mobile drawer (via `useUiStore`), topbar, and `ThemeAccentMenu`. **Finding:** `NavItem.iconKey` in `src/lib/navigation.ts` currently supports 10 icons and should be extended (e.g., `shield`, `credit-card`, `bot`, `bell`, `bar-chart`, `scale`, `message-square`, `check-circle`) so `/admin/*` reuses `PortalShell` cleanly without duplicating layout code.
- **UI Primitives (`src/components/ui/`):** `Button`, `Badge`, `Card`, `Input`, `Select` (custom animated dropdown), `Skeleton`. **Gap for Admin:** No reusable `Table`, `Dialog`/`Modal`, `Tabs`, or `Drawer` primitives yet (needed in Phases 2–5 & 8).
- **Theme & Tokens (`src/styles/globals.css`, `src/stores/theme-store.ts`, `src/providers/theme-provider.tsx`):** Warm light (`#F5F4F0`) + balanced charcoal dark (`#171A20`) + 4 accent themes (**Precision Blue**, **Racing Orange**, **Forest Green**, **Midnight Violet**) + custom hex picker. Fully reusable for `/admin/*`.
- **Server State & API Client (`src/lib/api-client.ts`, `src/lib/query-client.ts`, `src/providers/query-provider.tsx`):** Typed `apiRequest<T>(path, { token, ... })` handling standardized `{ success, data }` / `{ success: false, error }` envelopes, TanStack Query + Devtools, and `ToastContainer`. **Gap for Admin:** Needs centralized authenticated session/token injection (once live Supabase Auth is wired) and `401`/`403` redirect handling.
- **Client UI State (`src/stores/ui-store.ts`):** Holds `sidebarOpen` and `mobileNavOpen`. No server state is duplicated in Zustand.
- **Async States (`src/components/shared/async-states.tsx`):** `LoadingState`, `EmptyState`, `ErrorState`, `DemoContentBanner` ready for reuse across admin lists.

### 4. Key Gaps & Risks Identified for Admin & AI Operations
1. **No `(admin)` route group or middleware protection** yet — needs protected `/admin/*` layout and server-side RBAC enforcement.
2. **No live auth session store/hook** yet — `apiRequest` accepts an optional `token`, but Supabase Auth browser session wiring is not yet connected.
3. **No admin data table / modal / tabs / pagination primitives** yet — should be added concisely in Phase 2 when building Admin Overview & User Management.
4. **No customer/workshop Support Ticket Inbox UI** yet — `/help` has the public submission form (`POST /api/v1/support/enquiries`), but authenticated two-way ticket threads are not yet built.
5. **No AI Operations Centre UI** (`/admin/ai-operations`) — backend currently exposes 4 endpoints in `backend/src/modules/ai/`, which Phase 6–8 will expand into the full 6-agent architecture.

### 5. Recommendation for Next Step
Proceed to **Phase 1, Task 2** (*Inspect NestJS modules and backend architecture*) to complete the backend side of the audit before planning the schema and RBAC matrix.

---

## Phase 1, Task 2 — NestJS Modules & Backend Architecture Audit

### 1. Stack & Core Runtime (`backend/package.json`, `backend/src/main.ts`)
- **Framework:** NestJS `^11.0.10` (`@nestjs/platform-express`), TypeScript `^5.7.3` (strict mode + `noUncheckedIndexedAccess`), global `/api/v1` prefix.
- **Security & Infra:** `helmet`, configurable CORS, global `ThrottlerGuard` (`120` req / `60s`), `AllExceptionsFilter`, `ResponseTransformInterceptor` (`{ success, data, timestamp }`), Swagger mounted at `/api/docs`.
- **Database, Cache & Realtime:** Prisma ORM `^6.3.1` (PostgreSQL), `ioredis` (optional when `REDIS_URL` is set), `@nestjs/websockets` + `socket.io` (`/realtime` namespace).
- **Auth & Validation:** `jose` (Supabase JWKS / JWT secret verification), `zod` via `ZodValidationPipe`.
- **Testing:** Node built-in test runner (`repair-lifecycle.spec.ts` — 4/4 passing). No Python runtime present.

### 2. Implemented vs. Stub Modules (`backend/src/app.module.ts`)
| Module | Status | Key Responsibilities |
| :--- | :---: | :--- |
| `PrismaModule` | Implemented (Global) | PostgreSQL client lifecycle |
| `RedisModule` | Implemented (Global, optional) | Lazy Redis client when `REDIS_URL` is configured |
| `RealtimeModule` | Implemented (Global) | Socket.IO `/realtime` gateway with JWT handshake + DB `staff_members` room check |
| `AuditModule` | Implemented (Global) | Append-only `AuditService` writing to `audit_logs` |
| `AuthModule` | Implemented | `SupabaseAuthGuard`, `RolesGuard`, DB-backed `WorkshopMemberGuard` |
| `HealthModule` | Implemented | Public `GET /api/v1/health` |
| `VehiclesModule` | Implemented | Customer-scoped CRUD & archive (`/vehicles`) |
| `AppointmentsModule` | Implemented | Availability + `Serializable` `$transaction` booking, reschedule, cancel (`/appointments`) |
| `CustomersModule` | Implemented | Profile update + notifications (`/me/*`) |
| `WorkshopOpsModule` | Implemented | Role-gated job cards, lifecycle state machine, inspections, immutable versioned estimates, invoices, payments, owner reports (`/workshop/*`) |
| `GeoModule` | Implemented | Pluggable Nominatim/OSRM adapters + Haversine `/geo/nearby` |
| `AiModule` | Implemented (Initial 4 workflows) | `POST /ai/enquiry`, `POST /ai/intake` (HF zero-shot + fallback), `POST /ai/inspection-summary`, `GET /ai/workshop/ops-alerts` |
| `SupportModule` | Implemented (Initial intake) | Public `POST /support/enquiries` with Zod, attachment metadata & `SL-SUP-XXXXXX` reference |
| `UsersModule`, `WorkshopsModule`, `CatalogModule`, `JobCardsModule`, `InspectionsModule`, `EstimatesModule`, `BillingModule`, `NotificationsModule`, `ReviewsModule` | Empty Stubs (`domain-modules.ts`) | Placeholder module shells — note `WorkshopOpsModule` already owns job cards, inspections, estimates, and billing logic |

### 3. Architectural Strengths
- Clear **global guard chain**: `ThrottlerGuard` → `SupabaseAuthGuard` → `RolesGuard`, with default-deny unless `@Public()` is explicitly set.
- `WorkshopMemberGuard` derives tenant context strictly from PostgreSQL `staff_members` — never trusts client-supplied `workshopId`.
- Explicit server-side `ALLOWED_JOB_CARD_TRANSITIONS` state machine and pure `calculateEstimateTotals()` engine with unit tests.
- All external AI calls remain strictly backend-side with Zod validation and audit logging.

### 4. Key Gaps & Refactor Notes for Admin & AI Operations
1. **No granular Admin RBAC module yet:** Currently `UserRole` has a single `PLATFORM_ADMIN` value — no `Super Admin`, `Operations Manager`, `Support Agent`, `Verification Officer`, or `Finance Administrator` permissions matrix yet.
2. **Duplicate empty stub modules (`domain-modules.ts`):** `JobCardsModule`, `InspectionsModule`, `EstimatesModule`, and `BillingModule` sit empty alongside active `WorkshopOpsModule` — should be consolidated or scoped explicitly before adding admin modules.
3. **Support is intake-only (`POST /support/enquiries`):** Missing authenticated ticket listing, assignment, status history, internal notes, two-way messages, and dispute escalation.
4. **No Admin operational modules yet:** Missing `admin`, `admin-users`, `workshop-verification`, `disputes`, `moderation`, `payments` reconciliation, `ai-operations`, and `ai-approvals`.
5. **AI architecture needs expansion (Phases 6–7):** Current `AiModule` uses direct `fetch` to Hugging Face and deterministic fallbacks — needs a clean model-provider abstraction (Gemini + Hugging Face), formal `AgentExecution` / `AgentFinding` / `AgentApproval` persistence, idempotency, and permission-controlled backend tools.
6. **Live `.env` prerequisite:** PostgreSQL (`DATABASE_URL`/`DIRECT_URL`), Supabase Auth (`SUPABASE_JWKS_URL`), Redis, and optional `HF_API_TOKEN`/`GEMINI_API_KEY` are still unconfigured in `backend/.env`.

### 5. Recommendation for Next Step
Proceed to **Phase 1, Task 3** (*Inspect existing authentication and RBAC*).

---

## Phase 1, Task 3 — Authentication & RBAC Audit

### Current Implementation
- **JWT Verification (`backend/src/auth/supabase-auth.guard.ts`):** Global guard verifying Bearer tokens via `jose` against `SUPABASE_JWKS_URL` (preferred) or `SUPABASE_JWT_SECRET`, then loading the matching `users` record (`id`, `authUserId`, `role`, `isActive`, `customerProfile.id`). Default-deny unless `@Public()` is set.
- **Role Guard (`backend/src/auth/roles.guard.ts`):** Checks `UserRole` enum (`CUSTOMER`, `WORKSHOP_OWNER`, `SERVICE_ADVISOR`, `TECHNICIAN`, `PLATFORM_ADMIN`).
- **Tenant Isolation Guard (`backend/src/auth/workshop-member.guard.ts`):** Derives `workshopId` and `staffRole` strictly from active `staff_members` records in PostgreSQL — **never trusts client-supplied `workshopId`**.
- **WebSocket Auth (`backend/src/realtime/realtime.gateway.ts`):** Verifies JWT on Socket.IO handshake and checks `staff_members` before joining `workshop:<id>`.

### Gaps for Internal Administration
1. Single `PLATFORM_ADMIN` value cannot distinguish **Super Admin**, **Platform Administrator**, **Operations Manager**, **Support Agent**, **Verification Officer**, and **Finance Administrator**.
2. No permission-based guard (`@AdminPermissions(...)` + `AdminPermissionGuard`) backed by `AdminProfile` / `AdminRole` / `AdminPermission`.
3. No MFA enforcement flag/claim check for internal administrator accounts yet.
4. No frontend browser session store or `/admin` server/client route protection wired to live Supabase Auth yet.

---

## Phase 1, Task 4 — Database Models Audit (`backend/prisma/schema.prisma`)

### Existing 22 Entities (Verified)
- **Identity:** `User`, `CustomerProfile`
- **Multi-Tenant Workshops:** `WorkshopProfile`, `WorkshopBranch`, `StaffMember`
- **Catalog & Vehicles:** `ServiceCategory`, `Service`, `Vehicle`
- **Booking & Repair Flow:** `Appointment`, `JobCard`, `Inspection`, `InspectionItem`, `RepairEstimate`, `EstimateItem`, `EstimateApproval`, `WorkOrder`
- **Finance:** `Invoice`, `Payment` (all money fields `Decimal(12,2)`)
- **Platform:** `Notification`, `Review`, `AuditLog`, `SupportEnquiry` (intake-only)

### Planned New Entities (Do Not Duplicate Existing Models)
- **Admin RBAC:** `AdminProfile`, `AdminRole` (enum or table), `AdminPermission`
- **Support Ticketing (upgrade beyond intake-only `SupportEnquiry`):** `SupportTicket`, `SupportMessage`, `SupportAttachment`, `SupportInternalNote`, `TicketStatusHistory`, `TicketAssignment`
- **Disputes & Moderation:** `Dispute`, `DisputeEvidence`, `ModerationAction`
- **AI Operations Centre:** `AgentDefinition`, `AgentExecution`, `AgentToolExecution`, `AgentFinding`, `AgentApproval` (reuse existing `AuditLog` for immutable trail rather than duplicating blindly unless strict retention separation is needed)

---

## Phase 1, Task 5 — Granular Admin Permission Matrix

| Capability / Module | Super Admin | Platform Admin | Operations Mgr | Support Agent | Verification Officer | Finance Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Manage admin accounts & permissions | ✅ | — | — | — | — | — |
| View admin overview | ✅ | ✅ | ✅ | Assigned scope | Verification scope | Finance scope |
| Manage users (suspend / reactivate) | ✅ | ✅ | View / Flag | View limited | — | — |
| Review & verify workshops | ✅ | ✅ | View | — | ✅ (Final decision) | — |
| Monitor bookings & repairs | ✅ | ✅ | ✅ | View (ticket-linked) | — | View (payment-linked) |
| Manage support tickets & internal notes | ✅ | ✅ | Escalated | ✅ (Assigned) | — | Payment tickets |
| Escalate / manage disputes | ✅ | ✅ | ✅ | Escalate only | — | Payment disputes |
| Investigate payments / refunds | ✅ | View | View | — | — | ✅ (Authorised) |
| Moderate reviews & help content | ✅ | ✅ | View | Flag | — | — |
| View AI Operations Centre | ✅ | ✅ | Ops Agent | Triage Agent | Verification Agent | Payment Agent |
| Approve sensitive AI actions | ✅ | Scoped | Ops only | Escalation only | Verification only | Financial only |
| Global settings & audit logs | ✅ | Read audit | Read ops audit | — | Read verify audit | Read finance audit |

**Non-Negotiable Rule:** Every permission above must be enforced **server-side** inside NestJS guards; frontend sidebar visibility is UX only.
