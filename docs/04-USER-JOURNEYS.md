# 04 – User Journeys

> **Status:** Draft v1.0 (Prompt 00 – Documentation Phase)  
> Every journey describes both the **happy path** and **critical edge/failure states** so downstream UI/UX and backend implementations handle real-world behavior.

---

## Journey 1: Customer – Discovery, Booking & Service Completion

### Flow Summary
`Discover Workshop → Register/Sign In & Add Vehicle → Book Slot → Check-In & Inspection → Review Estimate & Approve → Track Repair → Pickup, Invoice & Review`

### Step-by-Step

1. **Discovery (`/` → `/workshops`)**
   - Customer searches by location/area and selects a service category (e.g., *Periodic Maintenance*, *Brake Service*, *AC Repair*).
   - Filters workshops by distance, service category, and availability.
   - Opens a workshop detail page (`/workshops/[slug]`) to inspect supported services, transparent starting prices (where provided), hours, and location map.
2. **Account & Vehicle Setup (`/register` → `/garage/vehicles`)**
   - Customer creates an account (or signs in if returning).
   - Adds vehicle details: registration number, make, model, year, fuel type, and optional odometer reading.
3. **Appointment Booking (`/workshops/[slug]` → Booking Flow)**
   - Selects service(s), enters issue description/complaint notes, chooses preferred date and available time slot.
   - **Backend Guard:** Transaction checks slot capacity and prevents double-booking. If the slot was just taken, user sees a clear conflict message and refreshed slots.
   - Customer receives booking confirmation notification and sees the booking in `/garage/bookings`.
4. **Reschedule / Cancel (Edge Path)**
   - Before workshop check-in, customer can cancel or reschedule within workshop policy windows. Status updates atomically and frees the previous slot.
5. **Drop-Off & Digital Inspection**
   - Service advisor checks in the vehicle and creates a Job Card.
   - Technician runs inspection checklist, attaches photos, and marks items (`PASS`, `ATTENTION`, `URGENT`).
   - Customer receives notification: *"Inspection report ready."*
6. **Estimate Review & Digital Approval (`/garage/estimates`)**
   - Customer reviews itemized parts, labor, taxes, and linked inspection photos (plus optional plain-language summary in Phase 08).
   - Customer can **Approve All**, **Approve Selected Items**, or **Decline** with a note/comment.
   - System stores an immutable approval record linked to that exact estimate version.
7. **Repair Progress Tracking (`/garage/repairs`)**
   - Customer watches real-time or refreshed status transitions (`APPROVED → IN_PROGRESS → QUALITY_CHECK → READY_FOR_PICKUP`).
8. **Invoice, Pickup & Post-Service Record**
   - Upon completion, customer views the final invoice and payment status (`PENDING` / `PARTIAL` / `PAID`).
   - Completed record stays permanently attached to the vehicle in `/garage/vehicles` and `/garage/repairs`.
   - Customer can optionally submit a verified review linked to the completed job.

---

## Journey 2: Workshop Owner – Onboarding, Setup & Oversight

### Flow Summary
`Register Workshop → Configure Profile & Branches → Add Services & Pricing → Invite Staff & Assign Roles → Monitor Operations & Revenue`

### Step-by-Step

1. **Workshop Registration**
   - Owner registers a workshop account with business details, address/coordinates, contact info, and operating hours.
   - Workshop enters `PENDING_VERIFICATION` state (cannot appear as "verified" on public directory until reviewed).
2. **Profile & Branch Configuration (`/workshop/settings`)**
   - Sets workshop description, logo/photos, supported vehicle types, booking slot capacity, and branch locations (single branch in MVP, schema ready for multi-branch).
3. **Service Catalog & Pricing**
   - Maps workshop services to platform `ServiceCategories`, setting base labor/service pricing, estimated duration, and active/inactive toggles.
4. **Staff & Role Management (`/workshop/technicians`)**
   - Invites service advisors and technicians.
   - Assigns explicit roles (`SERVICE_ADVISOR`, `TECHNICIAN`). System enforces that technicians cannot access financial settings or reports.
5. **Ongoing Oversight**
   - Reviews active appointments, delayed job cards, pending estimate approvals, invoice statuses, and workshop summary reports.
   - Updates policies or pricing as needed without mutating historical approved estimates or issued invoices.

---

## Journey 3: Service Advisor – Intake, Estimation & Coordination

### Flow Summary
`Review Appointments → Check-In & Create Job Card → Assign Technician → Build Versioned Estimate → Send for Approval → Coordinate Work Order → Issue Invoice`

### Step-by-Step

1. **Morning Queue Review (`/workshop/appointments`)**
   - Views confirmed appointments for the day; confirms arrivals, handles walk-in bookings, or marks no-shows.
2. **Job Card Creation (`/workshop/job-cards`)**
   - Converts an appointment into a Job Card (recording odometer reading, fuel level, initial customer complaint, and pre-existing damage notes).
   - Assigns a technician.
3. **Inspection Review (`/workshop/inspections`)**
   - Receives completed inspection checklist and photos from the technician.
   - Reviews flagged `ATTENTION` / `URGENT` items to decide what belongs on the estimate.
4. **Estimate Creation & Versioning (`/workshop/estimates`)**
   - Builds itemized estimate (`PART`, `LABOR`, `CONSUMABLE`, `TAX`, optional `DISCOUNT`).
   - All totals are calculated server-side.
   - Sends estimate to customer.
   - **Edge Path – Revised Scope:** If additional issues are discovered mid-repair, advisor creates **Estimate v2** (preserving **v1** and its approval history untouched) and sends v2 for fresh customer approval.
5. **Work Order Execution**
   - Once customer approves, advisor releases/updates the Work Order so the technician sees only approved tasks.
6. **Invoicing & Handover**
   - When repair reaches `QUALITY_CHECK` / `READY_FOR_PICKUP`, advisor generates the final invoice from approved items, records payment status updates (Cash/UPI/Card/Online ref), and marks vehicle `DELIVERED`.

---

## Journey 4: Technician – Floor Inspection & Repair Execution

### Flow Summary
`Open Assigned Jobs → Inspect Vehicle & Upload Photos → Submit Findings → Execute Approved Work Orders → Mark Repair Progress`

### Step-by-Step

1. **Assigned Queue**
   - Technician opens `/workshop/job-cards` on a tablet or mobile browser; sees only their assigned jobs (or unassigned pool if permitted by workshop policy).
   - Reads customer complaint and vehicle info cleanly without financial clutter.
2. **Digital Vehicle Inspection (`/workshop/inspections`)**
   - Steps through inspection checklist items (Brakes, Tyres, Fluids, Battery, Suspension, AC, Lights, etc.).
   - Marks each item `PASS`, `ATTENTION`, `URGENT`, or `N/A`.
   - Uploads clear photo evidence for flagged issues (validated file type/size).
   - Submits inspection for service advisor review.
3. **Approved Repair Execution**
   - Receives notification once estimate is approved.
   - Views the approved Work Order task list.
   - Updates status as work progresses: `IN_PROGRESS`, `WAITING_FOR_PARTS` (with brief note), `COMPLETED` / `QUALITY_CHECK`.
4. **Boundary Enforcement**
   - If technician attempts to navigate to workshop financial settings or view another workshop's job card via URL tampering, backend returns `403 Forbidden`.

---

## Journey 5: Platform Administrator – Verification & Governance

### Flow Summary
`Review Pending Workshop → Verify Details → Approve/Reject → Monitor Categories & Reports → Audit Disputes`

### Step-by-Step

1. **Workshop Verification**
   - Admin reviews newly registered workshop details (address, contact, service scope, business verification documents where applicable).
   - Approves (`ACTIVE` / `VERIFIED`) to make it discoverable on public pages, or rejects with an actionable reason.
2. **Taxonomy Management**
   - Maintains canonical `ServiceCategories` so discovery filters stay clean and consistent across workshops.
3. **Dispute & Audit Review**
   - When a customer or workshop raises a dispute, admin inspects immutable `AuditLogs`, estimate versions, approval timestamps, and status transition logs.
4. **Trust & Safety**
   - Handles flagged reviews or suspicious accounts by suspending listings while preserving historical invoice/repair records for affected customers.

---

## Key State Lifecycles (Shared Across Journeys)

### Appointment Status
`REQUESTED` → `CONFIRMED` → `CHECKED_IN` | `RESCHEDULED` | `CANCELLED` | `NO_SHOW`

### Job Card / Repair Status
`OPEN` → `INSPECTING` → `ESTIMATE_PENDING` → `APPROVED` (or `PARTIALLY_APPROVED` / `DECLINED`) → `IN_PROGRESS` ↔ `WAITING_FOR_PARTS` → `QUALITY_CHECK` → `READY_FOR_PICKUP` → `DELIVERED` | `CANCELLED`

### Estimate Status
`DRAFT` → `SENT` → `APPROVED` | `PARTIALLY_APPROVED` | `DECLINED` | `SUPERSEDED` (when a newer version is sent)

### Payment Status
`UNPAID` → `PARTIALLY_PAID` → `PAID` | `REFUNDED` | `VOID`
