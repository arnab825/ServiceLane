# 08 – System Architecture

> **Status:** Draft v1.0 (Prompt 00 – Documentation Phase)  
> Describes the target modular architecture, domain model, security boundaries, and initial Architecture Decision Records (ADRs). No code is implemented in this phase.

---

## 1. High-Level Architecture

ServiceLane uses a clean **Frontend + Modular Backend API + Managed PostgreSQL/Auth** architecture:

```mermaid
flowchart TB
    Browser["Browser Clients (Desktop / Tablet / Mobile)"]
    Web["Next.js App Router Frontend<br/>(Public Site, /garage, /workshop)<br/>TypeScript · Tailwind v4 · TanStack Query · Zustand"]
    API["NestJS Modular Backend API<br/>(REST + Swagger + Socket.IO in Phase 07)<br/>TypeScript · Zod · Prisma ORM"]
    DB["PostgreSQL (+ PostGIS in Phase 07)<br/>Primary System of Record"]
    Auth["Supabase Auth<br/>JWT Identity & Session Management"]
    Storage["Object Storage<br/>Inspection Photos & Workshop Media"]
    Redis["Redis (Optional / Phase 07+)<br/>Caching, Rate Limits, Socket Adapter"]
    Ext["External Providers (Pluggable)<br/>Nominatim/OSRM · AI (Gemini / HF / Vercel AI SDK)"]

    Browser --> Web
    Web -- "HTTPS REST / WSS" --> API
    Web -- "Auth Flow" --> Auth
    API -- "JWT Verification" --> Auth
    API -- "Prisma Queries (Tenant-Scoped)" --> DB
    API -- "Signed Uploads/Reads" --> Storage
    API -.-> Redis
    API -.-> Ext
```

### Architectural Principles
1. **Single Source of Truth:** PostgreSQL holds all operational, financial, and audit records.
2. **Backend Owns Business Logic:** Slot availability, double-booking prevention, pricing calculations, estimate versioning, status transition rules, and tenant authorization live strictly inside NestJS services—never in React components.
3. **Modular Monolith First:** Clean NestJS domain modules inside one deployable backend avoid premature microservice overhead while keeping clear module boundaries for future extraction if ever needed.
4. **Replaceable External Integrations:** Maps/geocoding/routing, object storage, and AI model providers sit behind thin adapter interfaces so vendors can be swapped cleanly.

---

## 2. Backend Module Breakdown (NestJS)

| Module | Core Responsibilities | Primary Entities |
| :--- | :--- | :--- |
| `auth` | Supabase JWT verification guard, user hydration, RBAC decorators, workshop membership guard. | `Users`, `StaffMembers` |
| `users` | Profile updates, role-scoped user summaries. | `Users`, `CustomerProfiles` |
| `workshops` | Workshop registration, verification status, branch config, public discovery search. | `WorkshopProfiles`, `WorkshopBranches`, `StaffMembers` |
| `catalog` | Master service categories and workshop-specific service pricing/durations. | `ServiceCategories`, `Services` |
| `vehicles` | Customer vehicle CRUD and ownership enforcement. | `Vehicles` |
| `appointments` | Slot availability calculation, transactional booking, reschedule, cancel, check-in. | `Appointments` |
| `job-cards` | Job card lifecycle, complaint intake, technician assignment, status transition rules. | `JobCards`, `WorkOrders` |
| `inspections` | Digital inspection checklists, item ratings, validated photo metadata & signed storage URLs. | `Inspections`, `InspectionItems` |
| `estimates` | Itemized estimate builder, server-side totals, versioning (`v1`→`v2`), approval/decline records. | `RepairEstimates`, `EstimateItems`, `EstimateApprovals` |
| `billing` | Invoice generation from approved work/estimates, payment state tracking, basic financial reports. | `Invoices`, `Payments` |
| `notifications` | Persistent in-app notifications, read/unread state, event triggers (REST first; Socket.IO Phase 07). | `Notifications` |
| `reviews` | Verified customer reviews tied to completed jobs. | `Reviews` |
| `audit` | Append-only audit trail for sensitive operations and dispute resolution. | `AuditLogs` |
| `geo` *(Phase 07)* | PostGIS radius queries, pluggable geocoding/routing adapters. | PostGIS columns on `WorkshopBranches` |
| `ai` *(Phase 08)* | Customer chatbot, intake agent, inspection summary agent, ops alert agent, tool validation & execution logs. | `AiExecutionLogs` (future) |

---

## 3. Core Domain Entity Relationships (ER Overview)

```mermaid
erDiagram
    Users ||--o| CustomerProfiles : has
    Users ||--o{ StaffMembers : belongs_to
    WorkshopProfiles ||--o{ WorkshopBranches : owns
    WorkshopProfiles ||--o{ StaffMembers : employs
    WorkshopProfiles ||--o{ Services : offers
    ServiceCategories ||--o{ Services : categorizes

    CustomerProfiles ||--o{ Vehicles : owns
    CustomerProfiles ||--o{ Appointments : books
    WorkshopBranches ||--o{ Appointments : receives
    Vehicles ||--o{ Appointments : serviced_in

    Appointments ||--o| JobCards : converts_to
    Vehicles ||--o{ JobCards : has
    JobCards ||--o{ Inspections : undergoes
    Inspections ||--o{ InspectionItems : contains

    JobCards ||--o{ RepairEstimates : generates
    RepairEstimates ||--o{ EstimateItems : line_items
    RepairEstimates ||--o{ EstimateApprovals : records

    JobCards ||--o{ WorkOrders : executes
    JobCards ||--o| Invoices : billed_as
    Invoices ||--o{ Payments : settled_by

    Users ||--o{ Notifications : receives
    JobCards ||--o| Reviews : reviewed_in
```

### Multi-Tenancy & Authorization Rule (Non-Negotiable)
- Every tenant-owned record (`Services`, `Appointments`, `JobCards`, `Inspections`, `RepairEstimates`, `WorkOrders`, `Invoices`, `Payments`) links directly or transitively to `workshopId` (and `branchId` where applicable).
- Backend authorization guard verifies:
  1. Valid authenticated user from JWT.
  2. Active `StaffMembers` record linking `userId` ↔ `workshopId` with required role.
  3. Resource belongs to that verified `workshopId` (or for customers, belongs to the authenticated `customerProfileId`).

---

## 4. Planned Frontend Folder Conventions (Next.js App Router)

High-level structure to be implemented in Phase 02:
- `src/app/` — App Router route groups (`(public)`, `garage`, `workshop`, auth pages).
- `src/components/ui/` — Reusable base primitives (shadcn/ui).
- `src/components/shared/` — Navigation, footer, theme/accent switcher, loading/error/empty states.
- `src/components/features/` — Domain-specific components (workshop cards, booking wizard, inspection viewer, estimate table).
- `src/lib/` — API client, Zod schemas, formatters, constants, auth helpers.
- `src/stores/` — Lightweight Zustand client UI state (filters, theme/accent preferences).
- `src/hooks/` — TanStack Query hooks and reusable React hooks.

---

## 5. Architecture Decision Records (ADRs)

### ADR-001: Single Responsive Web App (No Native Apps)
- **Context:** ServiceLane serves customers, reception advisors, and bay technicians across desktops, tablets, and phones.
- **Decision:** Build one responsive browser-based web application (Next.js App Router) instead of separate iOS, Android, or desktop apps.
- **Consequences:** Faster delivery, single codebase, zero app-store friction; requires careful mobile/tablet UX (especially large touch targets and browser camera upload support for technicians).

### ADR-002: Next.js Frontend + Dedicated NestJS Backend
- **Context:** ServiceLane requires strict multi-tenancy, transactional booking locks, versioned estimate math, Swagger documentation, Socket.IO real-time events (Phase 07), and backend AI tool orchestration (Phase 08).
- **Decision:** Use Next.js App Router for the web client and a dedicated NestJS modular monolith for backend APIs and business logic.
- **Consequences:** Clear separation of UI and domain logic, strong TypeScript synergy, easier independent testing and scaling. Slight increase in deployment surface (2 services) managed via Docker in Phase 09.

### ADR-003: PostgreSQL + Prisma ORM (with Future PostGIS)
- **Context:** Core workflows are strongly relational (vehicle → appointment → job card → estimate version → approval → invoice → payment) and require ACID transactions.
- **Decision:** Use PostgreSQL with Prisma ORM, designing branch coordinates to support PostGIS geospatial indexing in Phase 07.
- **Consequences:** Strong integrity, transactional double-booking protection, type-safe queries, and open-source geospatial readiness.

### ADR-004: Supabase Auth + Backend-Verified RBAC/Tenancy
- **Context:** Rolling custom password hashing and session refresh flows carries avoidable security risk.
- **Decision:** Delegate identity/JWT lifecycle to Supabase Auth; enforce all RBAC roles and `workshopId` tenant checks inside NestJS guards backed by database membership tables.
- **Consequences:** Reduced auth maintenance while retaining full control over complex multi-role workshop permissions.

### ADR-005: Immutable Versioned Estimates & Server-Side Calculations
- **Context:** Repair scopes frequently change mid-job after disassembly; verbal or overwritten quotes cause customer disputes.
- **Decision:** Calculate all line totals, taxes, discounts, and grand totals strictly on the server. When a sent/approved estimate changes, create a new version record and mark the prior version `SUPERSEDED` while retaining its approval audit trail.
- **Consequences:** Higher trust, clean dispute resolution, slightly more careful query logic ("latest active version vs. historical versions").

### ADR-006: Open-Source Maps & Pluggable External Providers
- **Context:** Proprietary mapping APIs can become expensive for local discovery platforms; public OSM services enforce strict usage policies.
- **Decision:** Standardize on MapLibre GL JS + OpenStreetMap data + PostGIS in Phase 07, wrapping geocoding (Nominatim) and routing (OSRM/Valhalla) behind replaceable adapter interfaces.
- **Consequences:** Vendor independence and predictable cost structure; requires responsible caching/rate-limiting or self-hosting as traffic grows.
