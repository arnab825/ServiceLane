# Color System – ServiceLane

> **Status:** Draft v1.0 (Prompt 01 – UI/UX Research & Design System)  
> Designed around **neutral automotive steel/slate surfaces**, **semantic status clarity**, **full light & dark mode parity**, and **customizable accent color presets + custom picker** with WCAG contrast protection.

---

## 1. Color Architecture

ServiceLane separates **neutral structural tokens** from the **brand accent token** so switching between light/dark themes or customizing the accent color never breaks hierarchy, readability, or semantic status colors (`PASS`, `ATTENTION`, `URGENT`).

Tokens will be implemented as CSS custom properties (`:root` / `.dark`) mapped cleanly into Tailwind CSS v4 `@theme inline`.

---

## 2. Neutral Surface & Text Tokens

### Light Theme ("Showroom Paper")
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--background` | `#F7F8FA` | Page canvas (soft neutral off-white, not harsh pure white) |
| `--surface` | `#FFFFFF` | Cards, panels, modals, dropdowns, forms |
| `--surface-elevated` | `#FFFFFF` | Popovers, active sheets (paired with hairline border + subtle shadow) |
| `--surface-muted` | `#EEF0F4` | Table headers, secondary panels, subtle code/tag backgrounds |
| `--border` | `#DDE1E8` | Structural `1px` dividers and card outlines |
| `--border-strong` | `#C5CBD6` | Focused/active input borders, high-clarity dividers |
| `--foreground` | `#0F141C` | Primary headings and body text |
| `--foreground-secondary` | `#434D5E` | Descriptions, metadata labels, helper copy |
| `--foreground-muted` | `#667085` | Placeholders, timestamps, tertiary info |

### Dark Theme ("Night Bay")
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--background` | `#0B0E13` | Deep charcoal-slate canvas (richer than flat `#000000`) |
| `--surface` | `#121720` | Primary cards, panels, navigation rails |
| `--surface-elevated` | `#19202B` | Modals, dropdowns, hover surfaces |
| `--surface-muted` | `#1E2633` | Table headers, input backgrounds, pill tracks |
| `--border` | `#263040` | Crisp `1px` structural separators |
| `--border-strong` | `#36445A` | Active borders, interactive outlines |
| `--foreground` | `#F1F4F9` | Primary headings and body text |
| `--foreground-secondary` | `#B2BCCB` | Secondary copy and labels |
| `--foreground-muted` | `#7E8A9E` | Placeholders, timestamps, disabled text |

---

## 3. Secondary & Semantic Status Colors (Fixed — Never Overridden by Accent)

Digital Vehicle Inspections (DVIs) and repair statuses rely on unambiguous, universally understood semantic colors. Customizing the accent color **never** alters these tokens.

| Semantic Role | Light FG / BG | Dark FG / BG | Usage |
| :--- | :--- | :--- | :--- |
| **Pass / Success** | `#157347` / `#E8F6EE` | `#4ADE80` / `#0F2A1D` | Inspection `PASS`, Approved, Paid, Completed |
| **Attention / Warning** | `#B45309` / `#FEF3E2` | `#FBBF24` / `#2D210B` | Inspection `ATTENTION`, Pending Approval, Waiting for Parts |
| **Urgent / Destructive** | `#B42318` / `#FEECEB` | `#F87171` / `#2E1211` | Inspection `URGENT`, Declined, Cancelled, Form Errors |
| **Info / Active** | `#1D4ED8` / `#EAF1FF` | `#60A5FA` / `#10203B` | Checked In, In Progress, Informational notices |

---

## 4. Customizable Accent-Color System

### Preset Accents (Default: Precision Cobalt)
Users can switch accents cleanly from the Theme/Accent menu (persisted client-side via `localStorage` + Zustand in Phase 02, applied via CSS custom properties on `<html>`).

| Preset ID | Name | Primary (Light) | Primary (Dark) | Hover Shade | Soft Tint (Light / Dark) |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `cobalt` *(default)* | Precision Cobalt | `#1D5EFF` | `#4C82FF` | `#1648CC` | `#EAF0FF` / `#122042` |
| `racing-amber` | Signal Amber | `#C25900` | `#F59E0B` | `#9A4600` | `#FFF3E6` / `#2C1C0A` |
| `emerald-line` | British Racing Green | `#0F766E` | `#2DD4BF` | `#0B5B55` | `#E6F6F4` / `#0D2826` |
| `crimson-brake` | Caliper Red | `#C81E1E` | `#F87171` | `#9B1C1C` | `#FDECEC` / `#2F1414` |
| `graphite` | Titanium Slate | `#2D3748` | `#CBD5E1` | `#1E2532` | `#EDF0F5` / `#1F2633` |

### Custom Color Picker Specification
In addition to presets, the customizer includes a native/accessible hex color picker (`<input type="color">` + hex text input validated with regex/Zod):
- **Derived Tokens:** Setting `--accent-hex` dynamically computes:
  - `--accent` (base interactive color)
  - `--accent-hover` (slightly darkened in light mode / lightened in dark mode)
  - `--accent-subtle` (8–12% alpha tint for active nav items, badges, focus halos)
  - `--accent-foreground` (automatically picks `#FFFFFF` or `#0F141C` based on relative luminance so button labels always meet **WCAG ≥ 4.5:1** contrast)
- **Contrast Guardrail:** If a user selects an extremely pale color in light mode (or near-black in dark mode), the customizer displays a gentle warning and automatically adjusts button foreground/text usage—never rendering invisible buttons.
- **Reset Action:** Always provides a one-click **Reset to Default (`Precision Cobalt`)** button.

---

## 5. Controlled Gradient Recipes

Only two subtle gradient patterns are approved:
1. **Hero Atmospheric Depth (Dark):** `radial-gradient(60% 50% at 70% 35%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 75%), linear-gradient(180deg, #0B0E13 0%, #0F1520 100%)`
2. **Photo Legibility Scrim:** `linear-gradient(180deg, rgba(11,14,19,0.10) 0%, rgba(11,14,19,0.72) 100%)`

No loud multi-hue gradients on body copy, primary buttons, or dashboard cards.
