# Development Guidelines

> **Status:** Active (Prompt 00 – Documentation Phase)  
> These guidelines apply to every subsequent phase of ServiceLane development.

---

## 1. Execution & Phase Discipline

1. **Read documentation first:** Always review `README.md`, `PROJECT_STATUS.md`, and relevant `docs/*.md` files before modifying architecture or implementing features.
2. **One phase at a time:** Never start or combine the next phase without explicit approval.
3. **No placeholder/fake functionality:** Do not fabricate working flows with hardcoded screenshots or silent mocks masquerading as live backend integrations. Clearly label any demonstration data (e.g., sample testimonials).
4. **Keep docs synchronized:** Update `PROJECT_STATUS.md`, `CHANGELOG.md`, and affected docs whenever architecture, routes, or requirements change. Record significant architectural decisions as ADRs in `docs/08-SYSTEM-ARCHITECTURE.md`.
5. **Report blockers explicitly:** Do not silently work around missing credentials, broken assumptions, or ambiguous business rules—flag them clearly.

---

## 2. Platform Scope Rule

- ServiceLane is **strictly a responsive website and browser-based web application**.
- Do **not** scaffold native Android, iOS, Electron, or desktop applications.
- Keep the public website (`/`), customer garage (`/garage/*`), and workshop portal (`/workshop/*`) unified inside one coherent architecture.

---

## 3. TypeScript & Code Quality

- **Strict mode enabled** in both frontend (Next.js) and backend (NestJS).
- Avoid `any`; prefer explicit types, discriminated unions, or `unknown` narrowed with Zod.
- Validate all external inputs at boundaries (forms, REST payloads, query params, webhooks, AI tool inputs) with **Zod**.
- Keep business logic out of React components—presentation and client interaction live in the UI; authorization, pricing math, transactions, and state machines live in NestJS services.
- Keep files and modules focused; follow existing folder conventions established in Phase 02 (frontend) and Phase 04 (backend).

---

## 4. Security & Multi-Tenancy Non-Negotiables

- **Never trust client-supplied `workshopId` or role claims** for authorization. Always resolve workshop membership and role from verified server-side database records (`StaffMembers`) using the authenticated JWT user ID.
- **Customer isolation:** Customers may only read or mutate their own vehicles, appointments, estimates, repairs, and invoices.
- **Role restrictions:** Technicians must not automatically gain access to workshop financial settings, revenue reports, or billing configuration.
- **Server-side financial math:** Never accept calculated totals, tax amounts, or payment statuses blindly from the client. Use fixed-precision decimal or minor integer units.
- **Immutable history:** Preserve prior estimate versions (`SUPERSEDED`) and approval records when scopes change.
- **Upload safety:** Validate MIME types and file sizes server-side; use randomized storage keys and signed access URLs for private inspection photos.
- **Secrets management:** Never commit `.env` files, API keys, or service-role secrets. Keep all AI and storage credentials strictly server-side.

---

## 5. Git, Commits & Verification

- Use clear, descriptive commit messages scoped by phase/module (e.g., `docs: complete prompt 00 product documentation`, `feat(bookings): enforce transactional slot lock`).
- Run TypeScript type checks, linting, and relevant tests at the end of every phase before marking it complete.
- Never claim a phase is complete or production-ready without reporting what was actually tested and what limitations remain.

---

## 6. UI, Accessibility & Performance Standards

- Support **light and dark themes** and customizable accent presets while maintaining WCAG 2.1 AA contrast.
- Respect `prefers-reduced-motion` for all Motion/GSAP animations.
- Ensure touch targets on tablet/mobile workshop views are ≥44×44px.
- Provide explicit loading, error, and empty states for every asynchronous view.
- Lazy-load heavy assets (3D vehicle scenes, interactive maps) to preserve fast initial page loads.
