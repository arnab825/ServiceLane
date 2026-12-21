# 03 – User Personas

> **Status:** Draft v1.0 (Prompt 00 – Documentation Phase)  
> **Note:** Personas are illustrative archetypes representing ServiceLane's target roles—not real individuals.

---

## Persona 1: Vehicle Owner (Customer)

- **Archetype Name:** Rohan Mehta (Age 32, Salaried Professional / Daily Commuter)
- **Vehicles Owned:** 1–2 passenger cars (e.g., compact SUV + family hatchback), out of OEM warranty or nearing expiry.
- **Tech Comfort:** High on mobile browsers; expects clean interfaces, transparent pricing, and instant digital receipts.
- **Goals:**
  - Find a trustworthy, nearby independent workshop familiar with his car's make/model.
  - Book a service slot without calling three garages.
  - Understand recommended repairs visually before spending money.
  - Keep a permanent digital service history for maintenance tracking and resale value.
- **Pain Points:**
  - Fears hidden charges or unnecessary part replacements.
  - Struggles to interpret technical jargon (e.g., "lower arm bush play", "caliper pin seizure").
  - Hates calling repeatedly for status updates.
- **Key ServiceLane Modules Used:** Public Discovery, Workshop Profiles, `/garage/vehicles`, `/garage/bookings`, `/garage/repairs`, `/garage/estimates`, Notifications.
- **Definition of Success:** Approves an itemized, photo-backed estimate from his phone in 2 minutes and picks up the car knowing exactly what was done and why.

---

## Persona 2: Workshop Owner

- **Archetype Name:** Vikram Nair (Age 44, Founder of a 6-bay Multi-Brand Independent Workshop)
- **Team Size:** 1–2 service advisors, 4–6 technicians, 1 parts/accounts helper (often overlapping roles).
- **Tech Comfort:** Moderate; comfortable with browser apps, WhatsApp, and spreadsheets; intolerant of clunky software that slows down the bay.
- **Goals:**
  - Fill bay capacity reliably without losing margin to heavy aggregator commissions.
  - Protect shop reputation with consistent, transparent customer communication.
  - Control pricing, discounts, tax settings, and staff permissions.
  - Track workshop revenue, pending approvals, and completed jobs at a glance.
- **Pain Points:**
  - Paper job cards create confusion and lost billable items.
  - Verbal approvals lead to pickup disputes.
  - Cannot afford $200+/month US-centric software or complex desktop installs.
  - Worries about junior staff viewing financial summaries or changing service rates.
- **Key ServiceLane Modules Used:** `/workshop/settings`, `/workshop/technicians`, Services & Pricing, Reports, Invoices & Payments, plus oversight of all operational queues.
- **Definition of Success:** Runs daily operations from a browser with clear role boundaries, zero unapproved repair disputes, and measurable repeat bookings.

---

## Persona 3: Service Advisor (Front Desk / Operations Coordinator)

- **Archetype Name:** Priya Kulkarni (Age 29, Customer-Facing Service Advisor)
- **Primary Device:** Desktop/laptop at the reception desk, occasional tablet on the drive-in lane.
- **Tech Comfort:** High; multitasks across calls, walk-ins, bookings, and customer follow-ups.
- **Goals:**
  - Convert incoming appointments into clean digital job cards quickly.
  - Assign the right technician to each job and keep bay timelines realistic.
  - Translate technician inspection findings into accurate, clear estimates for customers.
  - Follow up quickly on pending approvals so vehicles don't block bays.
- **Pain Points:**
  - Re-typing customer details and vehicle registration numbers repeatedly.
  - Chasing technicians for updates across the floor.
  - Delays waiting for customers to pick up the phone to approve additional work.
- **Key ServiceLane Modules Used:** `/workshop/appointments`, `/workshop/job-cards`, `/workshop/inspections` (review), `/workshop/estimates` (create/version/send), Invoices (generate), Customer Notifications.
- **Definition of Success:** Zero lost job cards, faster estimate approval turnaround, and fewer "where is my car?" status calls.

---

## Persona 4: Technician (Mechanic / Diagnostic Specialist)

- **Archetype Name:** Suresh Yadav (Age 35, Senior Multi-Brand Technician)
- **Primary Device:** Shared tablet or personal smartphone browser on the workshop floor (dirty hands, quick taps, large touch targets).
- **Tech Comfort:** Basic–Moderate; prefers clear checklists, camera upload, and short notes over dense tables.
- **Goals:**
  - See assigned jobs clearly with exact customer complaints and vehicle history.
  - Complete digital inspections quickly with pass/attention/urgent ratings and photo evidence.
  - Update repair progress status (e.g., In Progress → Waiting for Parts → Completed) in one tap.
- **Pain Points:**
  - Illegible handwritten job cards missing critical customer complaint details.
  - Interruptions from advisors asking for verbal updates.
  - Cluttered financial screens irrelevant to doing mechanical work.
- **Access Restriction (Critical):** Must **not** automatically access workshop financial settings, revenue reports, bank details, or pricing rules.
- **Key ServiceLane Modules Used:** Assigned Job Cards, `/workshop/inspections` (execute & upload photos), Work Orders / Repair Progress updates.
- **Definition of Success:** Completes an inspection checklist with photos directly from the bay in under 5 minutes without walking back to the front desk.

---

## Persona 5: Platform Administrator (ServiceLane Internal Ops)

- **Archetype Name:** Ananya Sharma (ServiceLane Trust & Platform Operations Lead)
- **Primary Device:** Desktop browser.
- **Tech Comfort:** High.
- **Goals:**
  - Verify and onboard legitimate independent workshops onto the public directory.
  - Manage master service categories, platform policies, and flagged content/reviews.
  - Monitor platform health, audit logs, and support escalations.
  - Suspend fraudulent or non-compliant accounts without affecting other tenants.
- **Pain Points:**
  - Fake or duplicate workshop listings eroding consumer trust.
  - Unresolved disputes requiring clean audit trails of estimates, approvals, and status changes.
- **Key ServiceLane Modules Used:** Platform Admin controls (future/dedicated internal scope—workshop verification, category taxonomy, audit log inspection, support ticket handling).
- **Definition of Success:** Maintains a clean, trustworthy workshop marketplace with traceable incident resolution.

---

## Role Permission Summary (Preview)

| Capability | Customer | Technician | Service Advisor | Workshop Owner | Platform Admin |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Browse public workshops/services | Yes | Yes | Yes | Yes | Yes |
| Manage own vehicles & bookings | Yes | — | — | — | — |
| View/approve own estimates | Yes | — | — | — | — |
| View assigned job cards | — | Yes | Yes (all in branch) | Yes (all in workshop) | Read-only (support) |
| Perform inspections & upload photos | — | Yes | Yes | Yes | — |
| Create/send versioned estimates | — | — | Yes | Yes | — |
| Manage appointments & work orders | — | Update status | Yes | Yes | — |
| Manage invoices & payment status | View own | **No** | Allowed (scoped) | Yes | — |
| Workshop financial settings & staff | **No** | **No** | **No** | Yes | — |
| Verify/suspend workshops | **No** | **No** | **No** | **No** | Yes |

> Detailed authorization and tenant-isolation rules are specified in `05-FUNCTIONAL-REQUIREMENTS.md` and `08-SYSTEM-ARCHITECTURE.md`.
