# 06 – Non-Functional Requirements

> **Status:** Draft v1.0 (Prompt 00 – Documentation Phase)  
> Targets below represent **proposed engineering standards** to be validated during Phase 09 (Testing, Security & Production Readiness).

---

## 1. Security & Privacy

- **Authentication:** Managed JWT verification via Supabase Auth; short-lived access tokens with secure refresh handling. Never store passwords directly in application tables.
- **Authorization & Multi-Tenancy:**
  - Every workshop-scoped endpoint resolves `workshopId` and role from verified server-side membership (`StaffMembers`)—never from client payloads or URL params alone.
  - Every customer-scoped endpoint filters strictly by authenticated `userId` / `customerProfileId`.
  - Default-deny policy: unauthenticated or unauthorized requests return `401` / `403` without leaking record existence.
- **Input Validation:** Zod validation at both frontend form boundaries and backend DTO/request boundaries. Reject unexpected fields cleanly.
- **File Uploads (Inspection Photos & Workshop Media):**
  - Restrict allowed MIME types (JPEG, PNG, WebP) and maximum file size.
  - Store files in object storage using randomized keys (never original user filenames); validate content type server-side.
  - Serve private inspection images via authorized/signed URLs rather than public predictable links.
- **Financial & Audit Integrity:**
  - Use integer minor units (e.g., paise/cents) or fixed-precision `Decimal` columns in PostgreSQL—never floating-point arithmetic for currency.
  - Maintain append-only `AuditLogs` for estimate versions, approvals, role changes, payment state changes, and status overrides.
- **API Hardening:** Rate limiting on auth, enquiry, AI, and booking endpoints; strict CORS allowlist; security headers; zero secrets in frontend bundles or logs.
- **AI Safety:** API keys remain strictly server-side; prompts treat user input as untrusted; no autonomous mutation of prices, estimates, or bookings without explicit human confirmation.

---

## 2. Reliability & Data Integrity

- **Concurrency & Double-Booking Prevention:** Appointment slot reservation executes inside PostgreSQL transactions with appropriate row/constraint protection so simultaneous requests cannot book the same capacity slot twice.
- **Idempotency & Error Handling:** Critical mutations (payment recording, approval submission) validate current state before transitioning. Centralized NestJS exception filters return consistent, structured error responses without exposing stack traces in production.
- **Backups & Migrations:** Version-controlled Prisma migrations committed to Git; automated daily PostgreSQL backups with documented restore verification before production launch.
- **Graceful Degradation:** Failures in non-core integrations (geocoding, routing, WebSocket reconnection, AI model timeouts) must never block core REST booking, inspection, or billing workflows.

---

## 3. Performance & Scalability

- **Frontend Core Web Vitals (Targets):**
  - LCP ≤ 2.5s on standard 4G mobile connections for public pages.
  - CLS ≤ 0.1 with explicit image dimensions and skeleton loaders.
  - Lazy-load heavy assets (3D vehicle scenes, interactive maps, below-the-fold galleries) so initial discovery remains fast.
- **Backend Latency (Targets):**
  - Standard read APIs: p95 < 300ms under expected MVP load.
  - Indexed queries on `workshopId`, `customerId`, `vehicleId`, `appointmentDate`, and status fields.
- **Pagination:** All list endpoints (workshops, appointments, job cards, notifications, audit logs) enforce cursor or bounded offset pagination.
- **Media Optimization:** Use Next.js image optimization and compressed WebP/AVIF assets; enforce thumbnail generation or size caps for workshop photo uploads.

---

## 4. Responsiveness & Browser Compatibility

- **Web-Only Target:** Responsive browser-based web application supporting desktop (≥1280px), laptop (1024px), tablet (768px — critical for workshop bays), and mobile (360px+).
- **No Native App Dependency:** Core workflows (camera photo upload, estimate approval, booking, inspection checklists) must function in modern mobile/tablet browsers (Chrome, Safari, Edge, Firefox — latest 2 major versions).
- **Touch Ergonomics:** Interactive inspection and status buttons on technician views must maintain comfortable touch targets (≥44×44px).

---

## 5. Accessibility (a11y)

- **Target Standard:** WCAG 2.1 AA across public website, customer garage, and workshop portal.
- **Key Practices:** Semantic HTML landmarks, keyboard navigation and visible focus rings, proper form labels and inline error associations, sufficient color contrast in **both light and dark themes** (and customizable accent presets), `alt` text on informative imagery, and `prefers-reduced-motion` support for all Motion/GSAP animations.

---

## 6. Maintainability & Code Quality

- **TypeScript Strict Mode:** Enabled in both frontend and backend; avoid `any` without documented justification.
- **Separation of Concerns:** UI components handle presentation and interaction; backend services own business rules, pricing math, state transitions, and authorization.
- **Observability:** Structured JSON logging with correlation IDs, health check endpoints (`/health`), and Sentry error tracking configured in Phase 09.
- **Testability:** Unit tests for pricing/state-machine logic, integration tests for auth/tenant isolation/booking transactions, and Playwright E2E tests for core user journeys.

---

## 7. Compliance & Trust Considerations (Market-Dependent)

- **Data Privacy:** Clear privacy policy, terms of service, and consent notices for location permissions and data collection. *(Note: exact regulatory alignment—such as India's DPDP Act or GDPR if expanding—is tracked as an open business decision in `09-MVP-AND-FUTURE-SCOPE.md`.)*
- **Honest Marketing:** Demonstration content (placeholder reviews, sample metrics) must be explicitly labeled until verified production data exists.
