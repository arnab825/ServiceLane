# Responsive Design & Page Wireframe Specifications – ServiceLane

> **Status:** Draft v1.0 (Prompt 01 – UI/UX Research & Design System)  
> Defines responsive breakpoints, grid behavior, and **page-level wireframe specs** for the public website, customer garage, and workshop portal.

---

## 1. Breakpoints & Container Grid

| Token | Min Width | Typical Devices | Layout Strategy |
| :--- | :---: | :--- | :--- |
| `base` | `0px` | Phones (`360–639px`) | Single column, `px-4`, full-width CTAs, stacked booking/cards, Sheet nav |
| `sm` | `640px` | Large phones / small portrait tablets | 2-column compact grids where legible |
| `md` | `768px` | Tablets (`iPad` portrait — **key bay device**) | 2-column layouts, collapsible sidebars, generous `44px+` touch targets |
| `lg` | `1024px` | Laptops / landscape tablets | Full desktop navbar, persistent portal sidebar, asymmetric 12-col grids |
| `xl` | `1280px` | Desktop monitors | `max-w-[1280px]` container (`max-w-[1440px]` for data-dense workshop boards) |
| `2xl` | `1536px` | Wide displays | Centered container with balanced breathing room; hero media may span wider |

- **Container Padding:** `16px` (`base`), `24px` (`md`), `32px` (`lg+`).
- **Grid Columns:** `4 cols` (mobile), `8 cols` (tablet), `12 cols` (desktop).

---

## 2. Key Responsive Patterns

- **Workshop Discovery (`/workshops`):**
  - Mobile: Search + Filter button (opens Sheet) → stacked `WorkshopCard` list → floating `Map / List` toggle pill (Phase 07).
  - Desktop: Sticky filter bar → 2-column list/grid OR `55%` scrollable list + `45%` sticky interactive MapLibre map (Phase 07).
- **Tables on Mobile (`/workshop/appointments`, `/workshop/job-cards`):**
  - Desktop: Clean hairline data table with tabular-nums columns.
  - Mobile/Tablet Portrait: Automatically reflow rows into stacked summary cards with primary status pill and single tap to open detail.
- **Technician Inspection Bay View (`/workshop/inspections`):**
  - Designed tablet-first with large segmented `PASS` / `ATTENTION` / `URGENT` buttons (`≥44px` tall), direct mobile camera upload (`accept="image/*" capture="environment"`), and sticky bottom `Submit Inspection` bar.

---

## 3. Page-Level Wireframe Specifications

### A. Home Page (`/`) — Editorial Public Website
```text
┌──────────────────────────────────────────────────────────┐
│ Sticky Navbar: Logo | Services Workshops How About Help | Theme/Accent | Login  Get Started │
├──────────────────────────────────────────────────────────┤
│ HERO (Dark "Night Bay" editorial band)                   │
│  [Left 5 cols] Eyebrow + Display Headline + Lead Copy    │
│                + Location/Service Search Bar + CTAs      │
│  [Right 7 cols] Studio Automotive Photo (or lazy 3D car) │
├──────────────────────────────────────────────────────────┤
│ TRUST & CLARITY STRIP (Hairline border, 3–4 crisp facts) │
├──────────────────────────────────────────────────────────┤
│ SERVICE CATEGORIES (Asymmetric editorial grid, 4:3 imgs) │
│  Periodic · Brakes · AC · Tyres · Diagnostics · Bodywork │
├──────────────────────────────────────────────────────────┤
│ HOW IT WORKS (3-step horizontal timeline + visual)       │
├──────────────────────────────────────────────────────────┤
│ TRANSPARENT ESTIMATES & DIGITAL INSPECTIONS (Split 50/50)│
│  [Interactive Vehicle Inspection Preview / Sample DVI]   │
│  [Plain-language explanation + versioned approval mockup]│
├──────────────────────────────────────────────────────────┤
│ NEARBY WORKSHOP SPOTLIGHT (Location search + 3 cards)    │
├──────────────────────────────────────────────────────────┤
│ FOR INDEPENDENT WORKSHOPS (Editorial dark/slate band)    │
│  Key benefits + "Register Your Workshop" CTA             │
├──────────────────────────────────────────────────────────┤
│ TESTIMONIALS (Explicitly labeled "Sample / Demo Data")   │
├──────────────────────────────────────────────────────────┤
│ MAINTENANCE GUIDES (2–3 editorial articles) + FAQ        │
├──────────────────────────────────────────────────────────┤
│ CONTACT SECTION (Zod-validated form) + FULL FOOTER       │
└──────────────────────────────────────────────────────────┘
```

### B. Workshop Discovery (`/workshops`)
```text
┌──────────────────────────────────────────────────────────┐
│ Header + Breadcrumb                                      │
│ Search Bar (Location / Workshop Name) + Category Chips   │
│ [Filters: Open Now | Verified | Distance | Sort]         │
├──────────────────────────────────────────────────────────┤
│ Desktop: [Scrollable Workshop Cards] | [Sticky Map P07]  │
│ Mobile:  [Stacked Workshop Cards]    + [Map Toggle P07]  │
└──────────────────────────────────────────────────────────┘
```

### C. Workshop Detail (`/workshops/[slug]`)
```text
┌──────────────────────────────────────────────────────────┐
│ Hero Photo Gallery (16:9 main + 2 secondary thumbs)      │
│ Workshop Name · Verified Badge · Address · Hours         │
├──────────────────────────────────────────────────────────┤
│ [Left 8 cols]                       [Right 4 cols Sticky]│
│  Tabs: Services | About | Location   Booking Card:       │
│  Categorized service list w/         - Pick Service      │
│  transparent starting notes          - "Book Appointment"│
│  Operating hours & policies          - Call / Directions │
└──────────────────────────────────────────────────────────┘
```

### D. Customer Garage Overview (`/garage`)
```text
┌──────────────┬───────────────────────────────────────────┐
│ Sidebar      │ Greeting + Quick Action: "Book a Service" │
│ - Overview   ├───────────────────────────────────────────┤
│ - Vehicles   │ Active Repair Card (Live Progress Bar)    │
│ - Bookings   │ Pending Estimate Alert (Review & Approve) │
│ - Repairs    ├───────────────────────────────────────────┤
│ - Estimates  │ 2-col: [Upcoming Bookings] [My Vehicles]  │
│ - Profile    │                                           │
└──────────────┴───────────────────────────────────────────┘
```

### E. Workshop Operations (`/workshop/job-cards/[id]`)
```text
┌──────────────┬───────────────────────────────────────────┐
│ Role Sidebar │ Header: JC-1042 | Vehicle Plate | Status  │
│ - Overview   │         [Status Transition Action Button] │
│ - Appts      ├───────────────────────────────────────────┤
│ - Job Cards  │ Tabs: Summary | Inspection | Estimates |  │
│ - Inspect    │       Work Order | Invoice *(role-gated)* │
│ - Estimates  ├───────────────────────────────────────────┤
│ - Techs*     │ Main Tab Content + Right Activity Rail    │
│ - Settings*  │ (Customer complaint, assigned tech, log)  │
└──────────────┴───────────────────────────────────────────┘
* Technicians do not see Settings or financial invoice tabs.
```
