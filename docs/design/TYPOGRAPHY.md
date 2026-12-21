# Typography – ServiceLane

> **Status:** Draft v1.0 (Prompt 01 – UI/UX Research & Design System)  
> Uses Google Fonts loaded via `next/font/google` in Phase 02 for zero layout shift, crisp rendering, and strong automotive editorial character.

---

## 1. Approved Font Pairing

| Role | Font Family | Weights | Why It Fits ServiceLane |
| :--- | :--- | :--- | :--- |
| **Display & Headings** | **Plus Jakarta Sans** | `500`, `600`, `700`, `800` | Modern geometric warmth with sharp automotive precision; feels editorial and trustworthy without looking sci-fi or generic. |
| **Body & UI Controls** | **Inter** | `400`, `500`, `600`, `700` | Exceptional legibility at compact table/form sizes on workshop tablets and mobile browsers. |
| **Data, IDs & Prices** | **JetBrains Mono** | `400`, `500`, `600` | Tabular clarity for VINs, registration plates, job-card IDs (`JC-1042`), estimate versions (`v2`), and aligned currency columns. |

### Optional Fallback Stack
- Display: `"Plus Jakarta Sans", system-ui, -apple-system, sans-serif`
- Body: `"Inter", system-ui, -apple-system, sans-serif`
- Mono: `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace`

---

## 2. Type Scale

Uses fluid `clamp()` sizing on hero/display levels so headings feel commanding on desktop and balanced on mobile without overflowing.

| Token | Size (Desktop / Mobile) | Line Height | Weight | Tracking | Usage |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `display-xl` | `clamp(2.5rem, 5vw, 4.25rem)` | `1.06` | `700` | `-0.035em` | Public hero headline |
| `display-lg` | `clamp(2rem, 3.6vw, 3rem)` | `1.10` | `700` | `-0.03em` | Major editorial section titles |
| `heading-1` | `2rem` (`32px`) / `1.625rem` (`26px`) | `1.18` | `700` | `-0.025em` | Page titles (`/garage`, `/workshop`, `/services`) |
| `heading-2` | `1.5rem` (`24px`) / `1.25rem` (`20px`) | `1.25` | `600` | `-0.02em` | Section headers, modal titles |
| `heading-3` | `1.125rem` (`18px`) | `1.35` | `600` | `-0.015em` | Card titles, panel headers |
| `body-lg` | `1.125rem` (`18px`) | `1.6` | `400` | `0` | Hero subcopy, editorial lead paragraphs |
| `body` | `0.9375rem` (`15px`) | `1.55` | `400` | `0` | Default body copy, forms, descriptions |
| `body-sm` | `0.8125rem` (`13px`) | `1.5` | `400–500` | `0` | Table cells, captions, secondary metadata |
| `label` | `0.75rem` (`12px`) | `1.3` | `600` | `0.02em` | Field labels, status badges, eyebrows |
| `eyebrow` | `0.75rem` (`12px`) | `1.2` | `600` | `0.08em` | Uppercase section kickers (used sparingly) |
| `mono-data` | `0.8125rem` (`13px`) | `1.4` | `500` | `0` | Job IDs, prices, license plates, timestamps |

---

## 3. Numeric & Formatting Rules

- Apply `font-variant-numeric: tabular-nums` to **all** prices, totals, tax amounts, odometer readings, dates in tables, and appointment times so vertical columns align cleanly.
- Keep reading measure comfortable: prose paragraphs cap at `max-w-[65ch]`.
- Limit uppercase text strictly to short eyebrow labels and compact status pills—never long sentences or headings.
- Minimum readable font size across the entire web app: `12px` (never render `10px` micro-text on workshop tablets).
