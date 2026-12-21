# Brand Guidelines – ServiceLane

> **Status:** Draft v1.0 (Prompt 01 – UI/UX Research & Design System)  
> **Scope:** Brand identity, visual language, logo direction, imagery, iconography, and tone of voice across the unified responsive web app (`/`, `/garage/*`, `/workshop/*`).

---

## 1. Brand Positioning & Personality

ServiceLane is **precision automotive engineering translated into calm, trustworthy web software**. It bridges two worlds that rarely share a cohesive visual language:
- **Consumer side:** Refined, editorial automotive confidence (clear, photographic, reassuring—not loud discount coupons).
- **Workshop side:** Crisp, legible operational clarity designed for bright reception desks and dim repair bays alike.

### Brand Archetype & Voice Traits
| Trait | Means | Does NOT Mean |
| :--- | :--- | :--- |
| **Precise** | Clear measurements, itemized breakdowns, exact status labels | Cold robotic jargon |
| **Transparent** | Real photography, visible evidence, honest demo labels | Over-promising or fake urgency badges |
| **Crafted** | Deliberate whitespace, automotive proportions, calm contrast | Flashy neon "AI SaaS" gradients or clutter |
| **Approachable** | Plain-language explanations alongside technical facts | Patronizing or overly casual slang |

### Tone Examples
- **Good:** *"Brake pad inspection complete. Front pads measure 3 mm — replacement recommended soon."*
- **Avoid:** *"ALERT! Your car might be unsafe! Click now to unlock a HUGE repair deal!"*

---

## 2. Logo Direction & Wordmark

### Concept: "The Precision Lane"
- **Symbol (Mark):** A compact, geometric monochrome mark depicting **two parallel angled service-bay guide lines tapering gently into a forward chevron / open lane**, suggesting both an automotive service lane and forward progress/alignment.
- **Construction Grid:** Designed on a `24×24px` (icon) and `32×32px` (header) square viewBox with consistent `2px` optical stroke weight and rounded-crisp `2px` joins.
- **Wordmark:** `ServiceLane` set in **Plus Jakarta Sans** (or **Space Grotesk** — see `TYPOGRAPHY.md`), tight tracking (`-0.025em`), with subtle weight contrast: `Service` (SemiBold 600) + `Lane` (Medium 500 or accent-tinted in hero/marketing contexts; single-color in compact navbars).
- **Clear Space:** Minimum clear space equal to the height of the uppercase `S` on all four sides.
- **Minimum Sizes:** Full lockup ≥ `120px` wide; standalone mark ≥ `20px`.
- **Forbidden Uses:** No heavy drop shadows, no rainbow gradients across the mark, no stretching/skewing, no placing low-contrast variants over busy photography without a scrim.

---

## 3. Visual Language & Anti-Generic Principles

To avoid generic AI-generated SaaS templates:
1. **Editorial Asymmetric Layouts:** Favor balanced two-column splits, generous vertical breathing room, full-bleed dark/light photography moments, and structured lists over endless identical 3-column icon card grids.
2. **Authentic Automotive Photography:**
   - Real workshop bays, calibrated tools, close-ups of brake rotors, oil pours, engine bays, clean vehicle silhouettes, and real technician craftsmanship.
   - Consistent neutral-cool or warm-studio color grading with soft natural shadows—avoid oversaturated stock "happy mechanic giving thumbs up on white background" photos.
   - Always include explicit aspect ratios (`16:9`, `4:3`, `3:2`) and descriptive `alt` text.
3. **Controlled Gradients Only:**
   - Gradients are restricted to subtle **ambient surface depth** (e.g., dark charcoal radial wash behind the hero car) and **edge scrims** for text legibility over photography.
   - Never apply loud purple-to-pink or neon multi-stop gradients to buttons, cards, or headlines.
4. **Hairline Architecture:** Use crisp `1px` structural borders (inspired by automotive spec sheets and precision instrument clusters) instead of heavy floating drop shadows.

---

## 4. Iconography System

- **Library:** **Lucide React** (consistent `1.75px` stroke weight for UI controls, `1.5px` for larger empty-state/feature icons).
- **Sizing Scale:** `14px` (inline metadata), `16px` (buttons/inputs), `18px` (navigation), `20px` (card headers), `24px` (section accents), `40px` (empty states).
- **Status Icons:** Always pair color with an icon + text label (never rely on color alone for `PASS` / `ATTENTION` / `URGENT`).

---

## 5. Photography Direction by Page Area

| Surface | Subject Direction | Framing & Lighting |
| :--- | :--- | :--- |
| **Hero (`/`)** | Three-quarter vehicle silhouette or precision workshop bay (or lazy-loaded 3D vehicle scene) | Low-key studio/workshop light, deep slate background, subtle rim highlight |
| **Services (`/services`)** | Real close-ups: brake calipers, suspension coils, diagnostic scanner, AC vents, clean oil | Macro / 4:3 editorial, shallow depth of field |
| **Workshops (`/workshops`)** | Authentic independent garage interiors, organized bays, lifts, tool walls | Natural daylight + clean overhead bay lighting, 16:10 cards |
| **Inspections Explanation** | Tablet displaying clean inspection report next to a real wheel/brake component | Over-the-shoulder documentary style |
| **About / Workshop Benefits** | Craftsmanship portraits of advisors/technicians working thoughtfully | Warm-neutral documentary tones, no staged stock poses |
