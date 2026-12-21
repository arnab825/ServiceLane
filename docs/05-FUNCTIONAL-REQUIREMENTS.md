# 05 – Functional Requirements

> **Status:** Draft v1.0 (Prompt 00 – Documentation Phase)  
> Requirements use unique IDs (`FR-XXX`) for traceability across UI/UX, backend APIs, and QA tests. Priority tags: **MVP** (required for initial launch), **P1** (high-value follow-up / Phase 07–08), **Future** (post-launch roadmap).

---

## 1. Public Website & Discovery

| ID | Requirement | Priority | Business Purpose |
| :--- | :--- | :---: | :--- |
| FR-001 | Visitors can browse service categories and individual service pages with descriptions and typical inclusions. | MVP | Educates owners and routes intent directly to relevant workshops. |
| FR-002 | Visitors can search workshops by text/location and filter by service category, availability, and distance (when coordinates/maps enabled). | MVP (text/filter), P1 (PostGIS/map) | Core two-sided discovery mechanism. |
| FR-003 | Workshop detail pages show business profile, address, hours, offered services, indicative pricing (if published), and verified status. | MVP | Builds trust before booking. |
| FR-004 | Public website explains how ServiceLane works, transparent estimates, digital inspections, and workshop onboarding benefits. | MVP | Reduces adoption friction for both owners and garages. |
| FR-005 | Contact / support enquiry form validates inputs with Zod and persists enquiries for follow-up. | MVP | Captures leads and customer questions safely. |
| FR-006 | Demonstration testimonials/content must be clearly labeled until genuine verified reviews exist. | MVP | Maintains honesty and prevents misleading claims. |
| FR-007 | Interactive map-based workshop discovery using open-source map stack (MapLibre GL JS + OSM/PostGIS) with manual location fallback. | P1 (Phase 07) | Improves spatial workshop comparison without proprietary lock-in. |

---

## 2. Authentication, Identity & Access Control

| ID | Requirement | Priority | Business Purpose |
| :--- | :--- | :---: | :--- |
| FR-101 | Users can register, sign in, sign out, and reset passwords using Supabase Auth integrated with the backend. | MVP | Secure, standards-based identity management. |
| FR-102 | Platform enforces strict Role-Based Access Control (`CUSTOMER`, `WORKSHOP_OWNER`, `SERVICE_ADVISOR`, `TECHNICIAN`, `PLATFORM_ADMIN`). | MVP | Prevents unauthorized operational and financial actions. |
| FR-103 | Workshop multi-tenancy is enforced strictly on the backend using authenticated membership records—never trusting client-supplied `workshopId`. | MVP | Eliminates cross-tenant data leakage. |
| FR-104 | Technicians must not receive access to workshop financial settings, revenue reports, or billing configuration unless explicitly granted by an owner-level role rule. | MVP | Protects sensitive business data. |
| FR-105 | Platform audits security-sensitive and financially consequential actions (estimate approval, invoice issuance, role changes, status overrides). | MVP | Enables dispute resolution and compliance. |

---

## 3. Customer Garage (`/garage/*`)

| ID | Requirement | Priority | Business Purpose |
| :--- | :--- | :---: | :--- |
| FR-201 | Customers can view and edit their profile and notification preferences. | MVP | Accurate contact details for approvals and updates. |
| FR-202 | Customers can add, edit, and archive their own vehicles (registration number, make, model, year, fuel type, odometer). | MVP | Enables vehicle-specific booking and permanent service history. |
| FR-203 | Customers can view real-time available appointment slots for a selected workshop/branch and service. | MVP | Prevents booking conflicts before submission. |
| FR-204 | Booking creation validates slot availability inside a database transaction to prevent double-booking. | MVP | Guarantees schedule integrity under concurrency. |
| FR-205 | Customers can cancel or reschedule appointments within workshop policy rules. | MVP | Reduces no-shows and frees capacity cleanly. |
| FR-206 | Customers can only access their own vehicles, appointments, inspections, estimates, repairs, and invoices. | MVP | Enforces strict customer data privacy. |
| FR-207 | Customers can view digital inspections (status ratings, notes, photos) and active repair progress timelines. | MVP | Delivers transparency that builds trust. |
| FR-208 | Customers can approve all, partially approve selected items, or decline a sent estimate version with optional comments. | MVP | Captures auditable authorization before repair work begins. |
| FR-209 | Customers can view invoices and payment status for their completed jobs. | MVP | Permanent digital receipts and history. |
| FR-210 | Customers receive notifications in an in-app notification center for booking, inspection, estimate, repair, and invoice events. | MVP | Keeps owners informed without phone tag. |
| FR-211 | Customers can submit a verified review linked to a completed repair job. | P1 | Replaces demo testimonials with authentic social proof. |

---

## 4. Workshop Operations (`/workshop/*`)

| ID | Requirement | Priority | Business Purpose |
| :--- | :--- | :---: | :--- |
| FR-301 | Independent workshops can register, configure profile, address, hours, and booking capacity. | MVP | Self-serve onboarding supply side. |
| FR-302 | Workshops support branch records (`WorkshopBranches`) to enable multi-location expansion without schema rewrites. | MVP (schema + primary branch), Future (multi-branch UI) | Future-proofs growing garages. |
| FR-303 | Workshop owners can manage offered services, base labor/package pricing, and estimated durations. | MVP | Standardizes quotes and discovery listings. |
| FR-304 | Workshop owners can invite/manage staff members and assign `SERVICE_ADVISOR` or `TECHNICIAN` roles. | MVP | Mirrors real shop hierarchy. |
| FR-305 | Advisors/owners can view, confirm, check in, reschedule, cancel, or mark appointments as no-show. | MVP | Organizes daily bay throughput. |
| FR-306 | Checking in a vehicle creates a digital `JobCard` capturing complaint, odometer, intake notes, and assigned technician. | MVP | Eliminates paper job cards. |
| FR-307 | Technicians and advisors can perform structured `Inspections` with `InspectionItems` (`PASS`, `ATTENTION`, `URGENT`, `N/A`), notes, and validated photo uploads. | MVP | Produces objective evidence for recommended repairs. |
| FR-308 | Advisors/owners can create itemized `RepairEstimates` (`PART`, `LABOR`, `CONSUMABLE`, `TAX`, `DISCOUNT`) linked to a job card. | MVP | Clear, transparent cost breakdowns. |
| FR-309 | Estimate totals (subtotals, tax, discounts, grand total) are always calculated and validated server-side. | MVP | Prevents tampering and arithmetic errors. |
| FR-310 | Editing an already-sent or approved estimate creates a new version (`v2`, `v3`...) and marks the previous version `SUPERSEDED` without deleting history or prior approval records. | MVP | Preserves immutable audit history for disputes. |
| FR-311 | Repair status follows explicit server-enforced transition rules (e.g., cannot jump from `OPEN` directly to `DELIVERED`). | MVP | Keeps operational state consistent and reliable. |
| FR-312 | Approved estimates feed `WorkOrders` assigned to technicians with progress tracking. | MVP | Ensures technicians only perform authorized work. |
| FR-313 | Advisors/owners can generate `Invoices` from approved work orders/estimates and update `Payment` status (`UNPAID`, `PARTIALLY_PAID`, `PAID`, `REFUNDED`, `VOID`). | MVP | Completes the repair-to-revenue loop. |
| FR-314 | Owners can view operational and financial summary reports (appointments, approval rate, completed jobs, revenue totals). | MVP (basic), P1 (advanced analytics) | Gives owners visibility without external spreadsheets. |

---

## 5. Real-Time & Location Features (Phase 07)

| ID | Requirement | Priority | Business Purpose |
| :--- | :--- | :---: | :--- |
| FR-401 | Geocoding and reverse-geocoding via configurable provider (e.g., Nominatim within usage policy or self-hosted alternative). | P1 | Converts user addresses into searchable coordinates. |
| FR-402 | Real-time Socket.IO events (with authenticated room authorization) push repair status, appointment, and notification updates. | P1 | Instant UI sync without aggressive polling; REST remains source of truth for CRUD. |
| FR-403 | Optional route/distance calculation via OSRM/Valhalla-compatible provider interface. | P1 | Helps customers gauge travel time to workshops. |

---

## 6. AI & Agentic Features (Phase 08)

| ID | Requirement | Priority | Business Purpose |
| :--- | :--- | :---: | :--- |
| FR-501 | Customer enquiry chatbot grounded strictly in real service catalog, workshop policies, and authorized booking records. | P1 | Answers routine questions 24/7 without hallucinating prices. |
| FR-502 | Customer Intake Agent classifies complaints, asks targeted follow-up questions, and produces a structured service request draft. | P1 | Reduces incomplete job descriptions at booking. |
| FR-503 | Inspection Summary Agent converts technician findings into plain-language summaries while preserving original technical notes. | P1 | Improves owner comprehension and approval confidence. |
| FR-504 | Workshop Operations Agent flags delayed jobs, pending approvals, and potential scheduling conflicts for advisor review. | P1 | Reduces bay bottlenecks proactively. |
| FR-505 | Every AI tool call validates inputs with Zod, logs executions, degrades gracefully on model failure, and requires human approval for consequential actions. | P1 | Guarantees safety and auditability. |

---

## 7. Platform Administration

| ID | Requirement | Priority | Business Purpose |
| :--- | :--- | :---: | :--- |
| FR-601 | Platform admins can approve, reject, or suspend workshop listings. | MVP (basic/seed/API), P1 (admin UI) | Protects consumer trust in directory. |
| FR-602 | Platform admins can manage canonical `ServiceCategories`. | MVP (API/seed), P1 (admin UI) | Keeps search filters clean across workshops. |
| FR-603 | Platform admins can inspect audit logs for escalated disputes. | P1 | Fast, evidence-based issue resolution. |
