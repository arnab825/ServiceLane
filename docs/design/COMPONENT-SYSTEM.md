# Component System – ServiceLane

> **Status:** Draft v1.0 (Prompt 01 – UI/UX Research & Design System)  
> Built on **shadcn/ui** primitives + **Tailwind CSS v4** tokens + **Lucide React** icons. Every component works seamlessly in light/dark themes and respects the customizable accent color.

---

## 1. Foundations: Radius, Spacing & Elevation

- **Spacing Grid:** `4px` base unit (`4, 8, 12, 16, 20, 24, 32, 48, 64, 96, 128px`).
  - Public editorial sections: `py-20 lg:py-28` (`80px–112px`).
  - Operational portal (`/garage`, `/workshop`): tighter density (`p-4 md:p-6`, section gap `gap-6`).
- **Border Radius:**
  - Buttons & Inputs: `rounded-lg` (`8px`).
  - Cards & Panels: `rounded-xl` (`12px`).
  - Hero media frames / Feature spotlights: `rounded-2xl` (`16px`).
  - Modals / Drawers: `rounded-2xl` (`16px`).
  - Status badges / Accent dots: `rounded-full`.
- **Elevation (Hairline-First):**
  - Default cards rely on `1px solid var(--border)` with **no drop shadow** in dark mode and minimal shadow in light mode (`0 1px 2px rgba(15,20,28,0.04)`).
  - Floating surfaces (dropdowns, popovers, modals): `0 12px 32px rgba(15,20,28,0.12)` (light) / `0 16px 40px rgba(0,0,0,0.45)` (dark) + `1px solid var(--border)`.

---

## 2. Core UI Primitives

### Buttons
| Variant | Visual Style | Usage |
| :--- | :--- | :--- |
| `primary` | Solid `var(--accent)` background, contrast-checked `--accent-foreground`, subtle hover darken/lighten | Primary CTA per view (Book Service, Approve Estimate, Create Job Card) |
| `secondary` | `var(--surface-muted)` fill, `var(--foreground)` text, `1px` subtle border | Supporting actions (Reschedule, Save Draft) |
| `outline` | Transparent fill, `1px solid var(--border-strong)`, hover subtle fill | Cancel, Secondary filters, Compare |
| `ghost` | No fill/border until hover | Icon buttons, navbar items, table row actions |
| `destructive` | Solid semantic red (`#B42318` / `#DC2626`) or tinted outline | Delete vehicle, Cancel booking, Decline estimate |

- **Sizes:** `sm` (`36px`), `md` (`40px` default), `lg` (`48px` hero CTA & mobile touch), `icon` (`40×40px`, minimum `44×44px` on technician bay screens).
- **Focus Ring:** `2px` offset ring using `var(--accent)`.
- **States:** Default, Hover, Active (`scale(0.99)`), Focus-visible, Disabled (`opacity-50`), Loading (inline spinner + locked width).

### Inputs, Selects & Forms
- Height: `40px` default (`44px` on mobile/tablet touch flows).
- Label placed **above** input (`label` token), optional helper text below, inline error message in semantic urgent red paired with alert icon.
- Validation powered by **React Hook Form + Zod**—never rely on native browser tooltips alone.

### Modals, Drawers & Dropdowns
- **Modals:** Focused confirmations and quick forms (max width `480px–640px`), dimmed backdrop (`rgba(11,14,19,0.55)` + subtle blur), Escape-key close, trapped keyboard focus.
- **Drawers / Sheets:** Mobile navigation menu, workshop filter panel on mobile, quick job-card preview drawer.
- **Dropdowns / Popovers:** Theme + Accent Customizer panel, notification bell popover, row action menus.

### Navigation Shells
- **Public Navbar:** Sticky `68px` height, translucent glass on scroll (`backdrop-blur-md` + `1px` bottom border), logo left, primary links center, Theme/Accent switcher + Auth actions right. Collapses into a clean Sheet drawer below `1024px`.
- **Garage / Workshop Shell:** Persistent slim sidebar (`240px` desktop, collapsible rail on tablet, bottom/sheet nav on mobile) + compact `60px` topbar with page title/breadcrumbs, Notification bell, Theme/Accent toggle, and User menu.

---

## 3. Domain-Specific Reusable Components

### Service Card (`ServiceCategoryCard`)
- Clean editorial card with 4:3 photography (or sharp minimal header on compact views), category title, 1-line outcome summary, typical inclusion count/starting indicator, subtle hover image scale (`1.03`), and directional arrow link to `/services/[slug]`.

### Workshop Card (`WorkshopCard`)
- 16:10 authentic workshop photo, verified badge (only when genuinely verified in backend!), workshop name, area/distance chip (Phase 07), supported service tags (max 3 visible + `+N`), open/closed status pill, optional transparent starting-price note, and primary action (`View Workshop`).

### Booking Flow Components (`BookingStepper`, `SlotPicker`, `VehicleSelector`)
- **VehicleSelector:** Compact radio-card list showing make/model, year, fuel type, and monospace plate badge (`MH 12 AB 1234`), with inline "+ Add Vehicle" action.
- **SlotPicker:** Date strip + grouped time-slot buttons (`Available`, `Limited`, `Booked/Disabled`, `Selected` in `--accent`). Displays honest server-conflict refresh message if a slot fills during checkout.
- **BookingStepper:** Crisp 4-step indicator (`1. Vehicle` → `2. Service & Issue` → `3. Date & Slot` → `4. Confirm`) with summary rail on desktop.

### Inspection & Estimate Components
- **InspectionItemRow:** Color + icon + label status badge (`PASS`, `ATTENTION`, `URGENT`, `N/A`), technician note, thumbnail photo strip opening a clean lightbox viewer.
- **EstimateLineTable:** Tabular-nums columns (`Item`, `Type`, `Qty`, `Unit Price`, `Tax`, `Total`), version pill (`v1`, `v2`, `SUPERSEDED`), per-item approve/decline toggles (when partial approval is enabled), and locked server-calculated summary block.
- **RepairTimeline:** Vertical/horizontal step progress bar mirroring exact backend states (`OPEN` → `INSPECTING` → `ESTIMATE_PENDING` → `APPROVED` → `IN_PROGRESS` → `QUALITY_CHECK` → `READY_FOR_PICKUP` → `DELIVERED`).

### Feedback & Async States
- **LoadingState:** Structured skeletons matching final card/table dimensions (no full-page spinning wheels).
- **EmptyState:** Clean muted Lucide icon, helpful 1-line explanation, and single next-step CTA (e.g., *"No vehicles saved yet — Add your first vehicle"*).
- **ErrorState:** Honest failure message, retry button, and optional reference ID without exposing raw stack traces.

---

## 4. Component Inventory (Implementation Blueprint for Phase 02+)

| Category | Components | Target Location | Phase |
| :--- | :--- | :--- | :---: |
| **UI Primitives** | Button, Input, Textarea, Label, Select, Checkbox, RadioGroup, Switch, Badge, Card, Dialog, Sheet, DropdownMenu, Popover, Tabs, Tooltip, Table, Skeleton, Separator, Avatar, Toast/Sonner | `src/components/ui/` | 02 |
| **Theme & Brand** | `ServiceLaneLogo`, `ThemeToggle`, `AccentColorPicker`, `ThemeProvider` | `src/components/shared/` | 02 |
| **Layout & Nav** | `PublicHeader`, `PublicFooter`, `PortalSidebar`, `PortalTopbar`, `MobileNavSheet`, `Breadcrumbs` | `src/components/shared/` | 02 |
| **Async States** | `LoadingSkeleton`, `EmptyState`, `ErrorState`, `DemoContentBanner` | `src/components/shared/` | 02 |
| **Public Discovery** | `HeroSection`, `WorkshopSearchBar`, `ServiceCategoryCard`, `WorkshopCard`, `HowItWorksSteps`, `FaqAccordion`, `ContactForm` | `src/components/features/public/` | 03 |
| **Customer Garage** | `VehicleCard`, `VehicleForm`, `BookingStepper`, `SlotPicker`, `RepairTimeline`, `EstimateApprovalCard`, `NotificationPopover` | `src/components/features/garage/` | 05 |
| **Workshop Ops** | `AppointmentTable`, `JobCardForm`, `InspectionChecklist`, `InspectionPhotoUploader`, `EstimateBuilder`, `EstimateVersionBadge`, `WorkOrderList`, `InvoicePanel`, `StaffRoleBadge` | `src/components/features/workshop/` | 06 |
| **Maps (Phase 07)** | `WorkshopMap`, `MapMarkerPopup`, `LocationSearchInput`, `MapListSplitView` | `src/components/features/maps/` | 07 |
| **AI (Phase 08)** | `EnquiryChatWidget`, `IntakeSummaryCard`, `InspectionAiSummaryBox`, `OpsAlertBanner` | `src/components/features/ai/` | 08 |
