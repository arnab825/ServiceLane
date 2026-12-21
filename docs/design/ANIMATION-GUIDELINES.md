# Animation, Motion & 3D Guidelines – ServiceLane

> **Status:** Draft v1.0 (Prompt 01 – UI/UX Research & Design System)  
> Motion should clarify spatial continuity and craftsmanship—never slow down workshop operations or bloat initial page load.

---

## 1. Core Motion Principles

- **Automotive Precision (No Bouncy Toys):** Use confident, damped easing curves inspired by precision dials and soft-close doors rather than exaggerated spring bounces.
  - Primary easing: `[0.22, 1, 0.36, 1]` (crisp deceleration).
  - Micro-interactions (hover, press, toggle): `150ms–220ms`.
  - Panel/drawer transitions & modals: `240ms–320ms`.
  - Scroll/hero reveals: `450ms–650ms` (with subtle `12px–20px` translate—never distracting fly-ins).
- **Performance First:** Animate only GPU-friendly properties (`transform`, `opacity`). Avoid animating layout properties (`height`, `width`, `top/left`) directly on dense lists.
- **Reduced Motion Compliance:** Wrap root app in `<MotionConfig reducedMotion="user">` so users preferring reduced motion receive instant state changes without parallax or spinning 3D loops.
- **Operational Restraint:** Keep `/workshop/*` and `/garage/*` fast and quiet; reserve richer editorial motion for `/` and `/how-it-works`.

---

## 2. Technology Evaluation: 3D & Animation Stack

| Technology | Verdict | Where to Use | Why / Trade-offs |
| :--- | :---: | :--- | :--- |
| **Motion** (`motion/react`) | **Approved (Primary)** | All UI transitions, page/section reveals, stepper progress, modal/drawer motion, micro-interactions, layout indicator pills | Lightweight, declarative React integration, native reduced-motion support, ideal for TypeScript + Next.js App Router. |
| **Spline** | **Conditional / Evaluate** | Optional atmospheric 3D automotive hero showcase on `/` | Fastest way to embed a polished designer-built 3D vehicle scene, **but** runtime bundles can be heavy on mobile 4G. If used, must lazy-load dynamically, pause off-screen, and display a crisp static hero photograph immediately as LCP fallback. |
| **React Three Fiber (R3F)** | **Approved (Targeted)** | Interactive vehicle-inspection visual (clickable/hoverable vehicle zones: Brakes, Tyres, Engine, Battery, Suspension, AC) | Full TypeScript control over hotspots, camera angles, React state sync, and lighting—perfect for tying 3D/model zones directly to real `InspectionItems` status colors (`PASS`/`ATTENTION`/`URGENT`). Better than Spline for data-driven interactivity. |
| **GSAP** | **Avoid Unless Justified** | Only if a specific pinned scroll-storytelling section on `/how-it-works` exceeds Motion's capabilities | Strong timeline/ScrollTrigger power, but adds extra bundle weight and overlapping paradigms if Motion already covers 95% of needs. Default to Motion first. |

---

## 3. Planned 3D Automotive Experiences

### Experience A: Hero Automotive Visual (`/`)
- **Primary Priority:** Protect **LCP ≤ 2.5s** with a high-resolution, color-graded studio automotive photograph rendered immediately on first paint.
- **Progressive 3D Enhancement (Optional Layer):**
  - On capable desktop viewports (non-reduced-motion, non-data-saver), dynamically load a lightweight GLB/Spline automotive silhouette with slow ambient lighting and subtle pointer-responsive camera tilt (`±4°`).
  - Provide a graceful static image fallback on mobile, low-power devices, or WebGL failure.

### Experience B: Interactive Vehicle-Inspection Visual (`/how-it-works` & Optional Inspection Detail)
- **Purpose:** Visually demonstrate how ServiceLane replaces confusing mechanic jargon with transparent, zone-based inspections.
- **Implementation Plan:**
  - Use **React Three Fiber** (with a clean, low-poly/stylized optimized GLB sedan/SUV shell, target `< 1.5–2 MB` Draco-compressed) OR an interactive layered vector/image hotspot diagram as the fast fallback.
  - Interactive hotspots map to inspection zones: **Brakes**, **Tyres & Alignment**, **Engine & Fluids**, **Battery & Electrical**, **Suspension**, **AC & Cabin**.
  - Clicking a zone highlights it softly and opens an adjacent detail card displaying sample/real status (`PASS` / `ATTENTION` / `URGENT`), measurement notes, and photo preview.
  - **Key Rule:** Must stay 100% keyboard-accessible—every 3D hotspot has an equivalent selectable pill/button list right beside the canvas.

---

## 4. Micro-Interaction Catalog

| Interaction | Animation Spec |
| :--- | :--- |
| Primary Button Press | Subtle `scale(0.985)` + slight tint shift (`120ms`) |
| Card Hover (Discovery) | Border shifts to `--border-strong`, internal photo scales `1.03` (`300ms`), arrow nudges `x: 3px` |
| Active Nav Tab Indicator | Shared-element `layoutId` pill or hairline underline (`220ms`, damped curve) |
| Booking Step Transition | Horizontal slide `x: 16px → 0` + opacity fade (`240ms`) |
| Estimate Item Toggle | Instant checkbox/toggle state + smooth tabular total highlight pulse (`180ms`) |
| Workshop Status Change | Crisp color badge crossfade + subtle toast confirmation |
| Inspection Photo Lightbox | Scale `0.96 → 1` + backdrop fade (`200ms`) |
