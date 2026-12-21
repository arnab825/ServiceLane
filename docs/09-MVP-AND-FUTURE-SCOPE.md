# 09 – MVP and Future Scope

> **Status:** Draft v1.0 (Prompt 00 – Documentation Phase)  
> Explicitly separates what is essential for a working, trustworthy **MVP** from later phases so scope stays realistic.

---

## 1. MVP Scope Definition (Core Launch Loop)

The MVP delivers **one complete end-to-end value loop**: a vehicle owner discovers an independent workshop, books a slot without double-booking, receives a photo-backed digital inspection and versioned estimate, approves it online, tracks the repair, and receives an invoice record—while the workshop runs operations with strict role boundaries.

### Included in MVP (Phases 01–06 + baseline Phase 09 readiness)
- **Public Website:** Responsive marketing & discovery site (`/`, `/services`, `/workshops`, `/how-it-works`, `/about`, `/help`, `/login`, `/register`) with search, category browsing, clearly labeled demo content, and Zod-validated contact/enquiry forms.
- **Auth, RBAC & Multi-Tenancy:** Supabase Auth integration, backend JWT verification, roles (`CUSTOMER`, `WORKSHOP_OWNER`, `SERVICE_ADVISOR`, `TECHNICIAN`, `PLATFORM_ADMIN` backend foundation), strict tenant isolation, audit logging for sensitive actions.
- **Customer Garage (`/garage/*`):** Profile management, vehicle CRUD, workshop/service discovery, real-time slot availability, transactional booking/reschedule/cancel, booking history, digital inspection viewing, estimate approve/partial-approve/decline, repair status timeline, invoice viewing, in-app notification center.
- **Workshop Portal (`/workshop/*`):** Registration, profile & primary branch management, service & pricing management, staff invites & role assignment, appointment queue & check-in, digital job cards, inspections with validated photo uploads, itemized estimate builder with server-side math & versioning, work orders & technician progress updates, invoice generation & manual payment status tracking (`UNPAID` / `PARTIALLY_PAID` / `PAID`), basic workshop reports.
- **Design System Foundation:** Light/dark theme, customizable accent presets + custom color picker, accessible typography & responsive components.

---

## 2. Near-Term Enhancements (Phases 07–08)

Planned in the prompt collection right after the core operational MVP works reliably:

- **Phase 07 – Open-Source Maps & Real-Time Features:**
  - MapLibre GL JS interactive workshop discovery map with OpenStreetMap data.
  - PostgreSQL/PostGIS radius/distance filtering and configurable geocoding/routing adapters.
  - Socket.IO real-time updates for repair status, appointments, and notifications (REST remains authoritative for CRUD).
- **Phase 08 – Grounded AI & Agentic Features:**
  - Customer enquiry chatbot (real catalog/policy/authorized booking data only).
  - Customer Intake Agent (complaint classification & clarification questions).
  - Inspection Summary Agent (plain-language summaries strictly from technician notes).
  - Workshop Operations Agent (delayed jobs, pending approvals, scheduling conflict alerts).
  - Zod-validated AI tools, execution logs, human-in-the-loop approval, graceful fallbacks.

---

## 3. Future Scope (Explicitly Post-MVP / Out of Current Prompts)

Do **not** implement these during MVP phases unless explicitly re-scoped:

| Future Feature | Reason Deferred |
| :--- | :--- |
| **Live Online Payment Gateway Checkout** (e.g., Razorpay/Stripe) | Requires merchant onboarding, compliance, webhook reconciliation, and dispute/refund policy decisions. MVP tracks payment status accurately while supporting offline/UPI/card settlement at the workshop. |
| **Spare Parts Procurement & Supplier EDI Catalogs** | Complex third-party vendor contracts and SKU normalization; MVP uses structured manual line items. |
| **Multi-Branch Enterprise UI & Consolidated Analytics** | Schema includes `WorkshopBranches` so it is ready, but UI focuses on single/primary branch simplicity first. |
| **Dedicated Platform Admin Web Console (`/admin/*`)** | MVP can seed categories and verify workshops via protected API/ops workflow; full admin UI follows once supply scales. |
| **Automated SMS / WhatsApp Notification Gateways** | Requires provider approvals (e.g., DLT templates in India) and recurring messaging spend; MVP uses persistent in-app notifications. |
| **24/7 Roadside Assistance (RSA) & Doorstep Pickup Logistics** | Heavy operational complexity outside core browser-based service workflow. |
| **Full Vehicle Lifecycle (Insurance, RC/Challan, Resale Marketplace)** | Distracts from core independent workshop trust & repair loop. |
| **Native iOS / Android / Desktop Applications** | Explicitly excluded—ServiceLane is strictly a responsive web application. |
| **Accounting Integrations (Tally / Zoho Books / QuickBooks)** | Valuable post-MVP once workshops have stable invoice history in ServiceLane. |
| **Verified Public Reviews & Ratings UI** | Enabled once genuine completed jobs exist (until then, any demo testimonials are explicitly labeled). |

---

## 4. Open Decisions Requiring Stakeholder Input

These items should be confirmed before or during Phase 01 (UI/UX) and Phase 04 (Backend):

1. **Primary Launch Geography & Currency:** Confirm target launch country (e.g., India / INR with GST-ready invoice fields vs. multi-currency support from day one).
2. **Tax Model:** Flat tax percentage per workshop/service vs. Indian GST structure (CGST/SGST/IGST + HSN/SAC codes).
3. **Workshop Onboarding & Verification Policy:** Manual admin approval before appearing in public search vs. immediate unlisted booking link with a "Verified" badge after review.
4. **Pricing & Monetization Model:** Free tier + Pro SaaS subscription vs. commission-free subscription vs. hybrid fee model for independent workshops.
5. **Booking Slot Granularity:** Fixed time-window slots (e.g., 9:00 AM, 11:00 AM) with bay capacity count vs. duration-based dynamic calendar scheduling.
6. **Cancellation & Reschedule Policy:** Global platform default (e.g., free cancel up to 4 hours before slot) vs. configurable per workshop.
7. **Media Storage Provider:** Supabase Storage vs. S3-compatible bucket (e.g., Cloudflare R2 / AWS S3) for inspection photos.
8. **3D Hero Strategy (Phase 01):** Spline embedded scene vs. React Three Fiber custom GLTF model vs. lightweight curated automotive photography with Motion transitions (performance vs. visual impact trade-off).
9. **Data Privacy & Regulatory Scope:** Confirm applicable privacy law requirements (e.g., India DPDP Act 2023) before drafting `/legal/privacy` and `/legal/terms`.
