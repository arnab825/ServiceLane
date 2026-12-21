# 10 – Project Roadmap

> **Status:** Draft v1.0 (Prompt 00 – Documentation Phase)  
> Follows the phased, gate-based execution plan. Each phase ends with verification and requires **explicit user approval** before starting the next phase.

---

## Phase Overview

| Phase | Prompt | Focus Area | Exit Gate / Verification | Status |
| :---: | :---: | :--- | :--- | :---: |
| **00** | Prompt 00 | Product Research & Documentation | Complete `docs/01–10`, root docs, consistency review, open decisions logged | **In Review** |
| **01** | Prompt 01 | UI/UX Research & Design System | `docs/design/*`, brand identity, tokens, light/dark + accent presets, component inventory & wireframes | Pending |
| **02** | Prompt 02 | Frontend Foundation & Architecture | Next.js App Router, strict TS, Tailwind v4, shadcn/ui, layouts, responsive nav, theme/accent switcher, route shells tested | Pending |
| **03** | Prompt 03 | Main Public Website | Complete responsive marketing & discovery pages, real photography, Zod forms, working nav/search, tested | Pending |
| **04** | Prompt 04 | Backend & Database Foundation | NestJS modules, PostgreSQL + Prisma schema/migrations, Supabase Auth, RBAC, tenancy, Swagger, audit logs tested | Pending |
| **05** | Prompt 05 | Customer Website & Booking Workflow | Registration, vehicle CRUD, live workshop search, availability, transactional booking, notifications, E2E customer booking tests | Pending |
| **06** | Prompt 06 | Workshop Portal & Repair Operations | Workshop setup, staff roles, appointments, job cards, photo inspections, versioned estimates, approvals, work orders, invoices, full lifecycle tested | Pending |
| **07** | Prompt 07 | Open-Source Maps & Real-Time Features | MapLibre GL JS + OSM/PostGIS discovery, pluggable geocoding/routing, Socket.IO real-time updates with room auth tested | Pending |
| **08** | Prompt 08 | AI, Hugging Face & Agentic Features | Enquiry chatbot, Intake Agent, Inspection Summary Agent, Ops Agent, Zod tool validation, logs & fallback handling tested | Pending |
| **09** | Prompt 09 | Testing, Security & Production Readiness | Unit/integration/Playwright E2E, tenant isolation & security checks, a11y, perf/3D optimization, Sentry, Docker, GitHub Actions, deployment docs | Pending |

---

## Sequencing Rationale

```mermaid
flowchart LR
    P00["00 Docs"] --> P01["01 Design System"]
    P01 --> P02["02 Frontend Foundation"]
    P02 --> P03["03 Public Website"]
    P03 --> P04["04 Backend & DB"]
    P04 --> P05["05 Customer Booking"]
    P05 --> P06["06 Workshop Operations"]
    P06 --> P07["07 Maps & Real-Time"]
    P07 --> P08["08 AI Agents"]
    P08 --> P09["09 QA & Production"]
```

- **Docs → Design → Shell → Public Site (00–03):** Locks down product clarity, visual identity, and reusable layout tokens before writing complex operational UI.
- **Backend Foundation before Interactive Workflows (04 → 05–06):** Guarantees real database transactions, server-side pricing math, RBAC, and tenant isolation rather than brittle mock-only workflows.
- **Maps/Real-Time & AI after Core Repair Loop (07–08):** Keeps spatial search, WebSockets, and AI agents layered cleanly on top of verified source-of-truth database records.
- **Dedicated Hardening Gate (09):** Prevents declaring the product "done" just because the homepage renders.

---

## Critical Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
| :--- | :---: | :---: | :--- |
| Scope creep into parts EDI, native apps, or RSA | Medium | High | Enforce `09-MVP-AND-FUTURE-SCOPE.md` strictly; defer out-of-scope features. |
| Cross-workshop data leakage or missing RBAC checks | Low–Medium | Critical | Enforce backend-only `workshopId` derivation from `StaffMembers` + automated tenant isolation tests in Phases 04 & 09. |
| Double-booking under concurrent submissions | Medium | High | Transactional slot verification in PostgreSQL inside Phase 05. |
| Heavy 3D hero hurting mobile load performance | Medium | Medium | Evaluate Spline/R3F carefully in Phase 01; lazy-load with static fallback and respect `prefers-reduced-motion`. |
| Public OSM/Nominatim rate-limiting | High (at scale) | Medium | Abstract geocoding/routing behind replaceable providers; cache results responsibly. |
| AI hallucinating repair prices or diagnoses | Medium | High | Ground responses exclusively in DB records; require Zod validation and human approval for consequential actions. |
