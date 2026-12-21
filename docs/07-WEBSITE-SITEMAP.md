# 07 – Website Sitemap

> **Status:** Draft v1.0 (Prompt 00 – Documentation Phase)  
> All routes below belong to **one unified responsive web application** built with Next.js App Router. No separate native mobile or desktop apps are planned.

---

## 1. Visual Architecture

```text
ServiceLane Web Application (/)
│
├── Public Marketing & Discovery Routes (Unauthenticated / Public)
│   ├── /                          Home (Hero, Discovery, Categories, How It Works, Trust, FAQ)
│   ├── /services                  Service Categories Index
│   │   └── /services/[slug]       Individual Service Category Detail
│   ├── /workshops                 Workshop Discovery (List / Filters / Map in Phase 07)
│   │   └── /workshops/[slug]      Workshop Profile, Services, Hours & Booking Entry
│   ├── /how-it-works              Customer & Workshop Workflow Explanation
│   ├── /about                     Mission, Transparency Principles & Brand Story
│   ├── /help                      FAQs, Maintenance Guides & Support Enquiry Form
│   ├── /login                     Unified Sign-In (routes user by role)
│   └── /register                  Registration (Customer or Workshop Owner flow)
│
├── Customer Garage Routes (Authenticated: CUSTOMER)
│   └── /garage                    Customer Overview (Upcoming Bookings & Active Repairs)
│       ├── /garage/vehicles       Saved Vehicles & Add/Edit Vehicle
│       │   └── /garage/vehicles/[id]  Vehicle Detail & Full Service History
│       ├── /garage/bookings       Active & Past Appointments (Book / Reschedule / Cancel)
│       ├── /garage/repairs        Active Repair Progress & Inspection Reports
│       ├── /garage/estimates      Pending & Historical Estimates (Approve / Decline)
│       └── /garage/profile        Profile, Notification Preferences & Account Settings
│
└── Workshop Operations Routes (Authenticated: WORKSHOP_OWNER / SERVICE_ADVISOR / TECHNICIAN)
    └── /workshop                  Operations Overview (Role-Scoped Summary)
        ├── /workshop/appointments Daily/Weekly Appointment Queue & Check-In
        ├── /workshop/job-cards    Digital Job Cards & Vehicle Intake
        │   └── /workshop/job-cards/[id]  Job Card Detail (Complaint, Inspection, Work Order, Invoice)
        ├── /workshop/inspections  Inspection Checklists & Photo Evidence Upload
        ├── /workshop/estimates    Estimate Builder, Versioning & Approval Tracking
        ├── /workshop/technicians  Staff Roster, Roles & Assignments (Owner manages; Tech restricted)
        └── /workshop/settings     Workshop Profile, Branches, Services, Pricing & Policies (Owner only)
```

---

## 2. Route Specifications & Access Matrix

| Route | Layout Shell | Auth Required | Allowed Roles | Phase |
| :--- | :--- | :---: | :--- | :---: |
| `/` | Public Layout | No | Everyone | 02–03 |
| `/services`, `/services/[slug]` | Public Layout | No | Everyone | 02–03 |
| `/workshops`, `/workshops/[slug]` | Public Layout | No | Everyone | 02–03 (live data 05, map 07) |
| `/how-it-works` | Public Layout | No | Everyone | 02–03 |
| `/about` | Public Layout | No | Everyone | 02–03 |
| `/help` | Public Layout | No | Everyone | 02–03 |
| `/login`, `/register` | Public / Auth Layout | No (redirects if signed in) | Guests | 02 (live auth 04–05) |
| `/garage/*` | Customer Garage Layout | Yes | `CUSTOMER` | 02 (live data 05) |
| `/workshop/*` | Workshop Portal Layout | Yes | `WORKSHOP_OWNER`, `SERVICE_ADVISOR`, `TECHNICIAN` | 02 (live data 06) |
| `/workshop/settings` | Workshop Portal Layout | Yes | `WORKSHOP_OWNER` only | 06 |
| `/workshop/technicians` (invite/edit) | Workshop Portal Layout | Yes | `WORKSHOP_OWNER` (Advisor read-only for assignment) | 06 |

---

## 3. Planned Auxiliary / Future Routes (Not Required for Initial Shell)

These routes may be added as later phases mature without breaking the core sitemap above:
- `/workshops/[slug]/book` — Dedicated multi-step booking URL (optional vs. drawer/step view on detail page).
- `/garage/notifications` — Full notification archive page (in addition to header notification panel).
- `/garage/invoices/[id]` — Dedicated printable invoice view.
- `/admin/*` — Internal Platform Administrator console (verification, taxonomy, audit logs). *(Tracked in `09-MVP-AND-FUTURE-SCOPE.md`.)*
- `/legal/privacy`, `/legal/terms` — Legal documentation pages required before public production launch.

---

## 4. Navigation Structure

- **Public Header:** Logo (`ServiceLane`), Links (`Services`, `Workshops`, `How It Works`, `About`, `Help`), Theme/Accent toggle (from Design System), Auth actions (`Log In`, `Get Started`).
- **Customer Garage Nav:** `Overview`, `Vehicles`, `Bookings`, `Repairs`, `Estimates`, `Profile` + Notification bell + quick link back to `Find Workshops`.
- **Workshop Portal Nav:** `Overview`, `Appointments`, `Job Cards`, `Inspections`, `Estimates`, `Technicians` *(role-gated)*, `Settings` *(owner-only)* + Notification bell.
- **Footer (Public):** Brand summary, Discovery links, For Workshops links, Company/Legal links, Contact info, Social links placeholder.
