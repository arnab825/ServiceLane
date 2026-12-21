# Design References – ServiceLane

> **Status:** Draft v1.0 (Prompt 01 – UI/UX Research & Design System)  
> Real-world automotive and SaaS references studied strictly for **design principles and inspiration**—never copied directly.

---

## 1. Reference Analysis

### Porsche (`porsche.com`) — Editorial Automotive Authority
- **What Works Well:**
  - Restraint: deep dark hero bands contrasted with crisp, generous off-white sections.
  - Strong photography framing with clean aspect ratios and natural lighting.
  - Confident geometric typography with disciplined negative space—every section feels deliberate.
  - Subtle motion that respects vehicle weight and engineering precision.
- **How ServiceLane Adapts This:**
  - Dark "Night Bay" hero paired with calm "Showroom Paper" editorial sections below.
  - Large, clean automotive imagery without cluttered floating badges stamped on top of every corner.
  - Crisp hairline dividers instead of heavy box shadows.

### BMW (`bmw.com`) — Technical Clarity & Modular Information
- **What Works Well:**
  - Clear visual hierarchy pairing sharp uppercase kickers/eyebrows with concise headlines.
  - Modular configurator-style clarity when selecting options (model, trim, features).
  - Controlled cobalt/blue precision accents against neutral grays, blacks, and whites.
- **How ServiceLane Adapts This:**
  - Our default `Precision Cobalt` accent against steel/slate neutrals.
  - Step-by-step configurator feel inside the Customer Booking flow (`Vehicle → Service → Slot → Confirm`).
  - Clear separation between editorial storytelling and structured spec tables.

### AutoLeap (`autoleap.com`) — Workshop Workflow & DVI Clarity
- **What Works Well:**
  - Clear framing of Digital Vehicle Inspections (DVI) with color-coded statuses and customer-visible photos.
  - Straightforward presentation of shop benefits (estimates → approvals → invoices) for busy independent garage owners.
- **How ServiceLane Adapts This:**
  - Color + icon + label inspection rows (`PASS`, `ATTENTION`, `URGENT`) designed so a non-technical car owner understands them instantly.
  - Dedicated operational pages (`/workshop/appointments`, `/job-cards`, `/inspections`, `/estimates`) instead of squeezing everything onto one overwhelming dashboard.

### Tekmetric & Shopmonkey (`tekmetric.com`, `shopmonkey.io`) — Modern Shop-Management Ergonomics
- **What Works Well:**
  - Tabular numeric clarity on repair orders, line items, and totals.
  - Clean separation between customer communication, technician bay checklists, and front-desk billing.
  - Fast scannability using compact status badges and clear action states.
- **How ServiceLane Adapts This:**
  - `JetBrains Mono` with `tabular-nums` for Job IDs, plates, estimate versions (`v1`, `v2`), and price columns.
  - Role-scoped layouts so technicians get focused, large-touch-target bay screens without financial clutter.

---

## 2. Patterns We Deliberately Avoid

| Generic SaaS Pattern to Avoid | What ServiceLane Does Instead |
| :--- | :--- |
| Neon purple-to-cyan gradients everywhere | Neutral slate/paper surfaces + single controlled customizable accent |
| 6 identical rounded icon-in-circle cards in every section | Varied editorial splits, real 4:3 photography, interactive timelines, spec lists |
| Fake countdown timers / fake live booking popups | Calm, honest trust indicators; demo content explicitly labeled |
| Tiny gray low-contrast text on dark backgrounds | WCAG 2.1 AA contrast tokens verified for both light and dark modes |
| Overcrowded "command center" dashboard as the homepage | Clean consumer-first public discovery homepage connected to dedicated portal pages |
