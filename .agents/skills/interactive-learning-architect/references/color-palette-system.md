# Sky Azure Cognitive Color Palette System

Engineering-grade color architecture anchored strictly on **Sky Azure (`#009FE3`)**, calibrated for cognitive calm, optical harmony, and WCAG 2.1 AA text contrast.

> **Color Override Rule:** Ignore legacy high-saturation multi-color chrome tokens if they conflict with this system. Keep UI chrome calm and neutral so color carries clear pedagogical meaning.

## 1. Anchor Color Analysis: Sky Azure (`#009FE3`)

- **Psychological Profile:** Intelligent, fresh, approachable, clear, and credible for data, STEM, and civic/professional learning without feeling sterile or childish.
- **The WCAG AA Contrast Trap:** Pure `#009FE3` on white (`#FFFFFF`) has a contrast ratio of **2.97:1**, which **fails WCAG AA** for normal text (4.5:1).
- **Mandatory Token Split Solution:** Never place small white text on `#009FE3` and never use `#009FE3` for body links on white. Split the brand role cleanly across five purpose-built tokens:

| Token | Hex | Verified Contrast | Permitted Uses |
|---|---|---|---|
| `--color-brand-core` (`brand-500`) | `#009FE3` | `5.88:1` with `#0E1A2B` ink (`2.97:1` vs `#FFFFFF` - NO white text) | Progress bar fill, active borders, chart bars, focus halos, dark-ink (`#0E1A2B`) pill badges |
| `--color-brand-action` (`brand-600`) | `#0073A8` | `5.23:1` vs `#FFFFFF` (AA); `4.83:1` vs `#EBF8FE` (AA) | Primary CTA buttons with `#FFFFFF` text, clickable links, active tab labels, SVG emphasis |
| `--color-brand-deep` (`brand-700`) | `#005A85` | `7.50:1` vs `#FFFFFF` (AAA) | Button hover/pressed fill, tactile bottom-lip shadow, high-emphasis active icons |
| `--color-brand-soft` (`brand-50`) | `#EBF8FE` | Base tint surface | Selected option card background, info reveal dock surface, summary rule box |
| `--color-brand-border` (`brand-200`) | `#BAE6FD` | Subtle tint stroke | Selected card outline, callout box border, secondary active dividers |

## 2. Blue-Tinted Neutrals (Anti Eye-Fatigue)

Pure grays look muddy beside a vivid cyan-blue anchor. Infuse every neutral with a subtle cool navy/slate undertone (Hue ~210-220):

| Token | Hex | Verified Contrast | Role |
|---|---|---|---|
| `--color-canvas` | `#F7FAFC` | Base viewport | Page backdrop; softer glare than pure white |
| `--color-surface` | `#FFFFFF` | Elevated card | Problem card, visual stage background, Concept Summary Card |
| `--color-surface-muted` | `#EEF3F8` | Inset container | Secondary tray, table header, inactive track, data inset |
| `--color-border-subtle` | `#DCE5EE` | Hairline divider | Card outlines, table rules, subtle separators |
| `--color-ink-primary` | `#0E1A2B` | `17.48:1` vs `#FFFFFF` / `16.68:1` vs `#F7FAFC` (AAA) | Headings, primary copy, interactive labels, editorial SVG ink outlines |
| `--color-ink-secondary` | `#4A5B70` | `6.95:1` vs `#FFFFFF` / `6.63:1` vs `#F7FAFC` (AA+) | Supporting descriptions, captions, secondary metadata |
| `--color-ink-muted` | `#7B8CA0` | `3.44:1` vs `#FFFFFF` (non-body only) | Non-essential placeholders and inactive icons only |

## 3. Warm Amber Accent & Calm Wrong-Verdict Surface (`#F59E0B`)

Warm Amber sits opposite the cool blue-cyan spectrum, delivering instant visual contrast without feeling alarming or punitive. In this project, **Warm Amber replaces red/rose completely** for wrong-attempt feedback:

| Token | Hex | Verified Contrast | Role |
|---|---|---|---|
| `--color-accent-solid` | `#F59E0B` | `8.14:1` with `#0E1A2B` ink | Wrong-verdict dock border, highlight callouts, editorial SVG contrast accents |
| `--color-accent-text` | `#B45309` | `5.02:1` vs `#FFFFFF` / `4.84:1` vs `#FFFBEB` (AA) | `"Belum tepat."` label, `"Kenapa?"` button on wrong verdict, locked wrong selection text |
| `--color-accent-soft` | `#FFFBEB` | Soft highlight surface | Wrong-verdict dock fill, locked wrong choice fill, before-state editorial SVG accents |

## 4. Strict Semantic Isolation (No Red Error Surfaces)

Reserve semantic feedback colors strictly for the dock verdict and submitted choice state. Never spray green or amber across idle navigation chrome, and **never use red/rose error surfaces** on learning feedback:

| Semantic State | Solid Fill | AA Text Token | Soft Surface | Verified Text Contrast | Usage |
|---|---|---|---|---|---|
| **Right Verdict** | `#10B981` | `#047857` | `#ECFDF5` | `5.48:1` vs `#FFFFFF` / `5.21:1` vs `#ECFDF5` (AA) | `"Tepat!"` dock bar, right choice state, completed result highlight |
| **Wrong Verdict (Calm, Non-Punitive)** | `#F59E0B` | `#B45309` | `#FFFBEB` | `5.02:1` vs `#FFFFFF` / `4.84:1` vs `#FFFBEB` (AA) | `"Belum tepat."` dock bar, locked wrong choice state (replaces harsh red/rose) |
| **Info / Open Discovery Reveal** | `#009FE3` | `#0073A8` | `#EBF8FE` | `5.23:1` vs `#FFFFFF` / `4.83:1` vs `#EBF8FE` (AA) | Non-graded discovery reveal after open prediction |

## 5. Cognitive Color Budget

Control visual density across every viewport using a strict area ratio:

- **75-80% Blue-Tinted Neutrals:** Canvas (`#F7FAFC`), cards (`#FFFFFF`), muted trays (`#EEF3F8`), and crisp ink (`#0E1A2B`).
- **~15% Sky Azure Brand Ramp:** Progress bar, primary CTA (`#0073A8`), active selection border (`#009FE3`), and chart bars.
- **5-10% Accent and Verdict States:** Appears only *after* learners submit a decision (`#FFFBEB` / `#B45309` for wrong, `#ECFDF5` / `#047857` for right) or inside editorial summary card accents. **Never pre-highlight wrong cells before the learner checks.**

## 6. Dark Mode Adaptation Guidelines

When a product supports dark mode (`.dark` class or `prefers-color-scheme: dark`), invert luminance cleanly while keeping the cool navy undertone:

| Dark Token | Hex | Verified Contrast | Notes |
|---|---|---|---|
| Canvas | `#0B1320` | Base dark viewport | Deep slate-navy, avoids pure `#000000` halation |
| Surface / Card | `#132033` | Elevated dark card | Subtle luminance lift instead of heavy drop shadows |
| Border Subtle | `#23354F` | Crisp 1px divider | Clean card framing |
| Ink Primary | `#F1F5F9` | `16.99:1` vs `#0B1320` / `14.95:1` vs `#132033` (AAA) | Primary headings and body copy |
| Ink Secondary | `#94A3B8` | Readable supporting copy | Descriptions and captions |
| Brand Highlight (Dark) | `#38BDF8` / `#009FE3` | `8.69:1` (`#38BDF8`) and `6.27:1` (`#009FE3`) vs `#0B1320` | Use `#38BDF8` for links/text and `#009FE3` for fills/strokes |

## 7. Project Scope: Clean Verdicts Without Redundant Symbols or Hatching

- **No Verdict Symbols:** Communicate results cleanly through plain language (`"Tepat!"` and `"Belum tepat."`) paired with soft emerald or warm amber surfaces. Do **not** prepend `✓` or `✕` glyphs inside verdict text.
- **No Diagonal Color-Blind Hatching:** Do **not** add diagonal SVG hatch patterns (`<pattern>`) for color-blind compensation; color-blind pattern work is explicitly out of scope for this project. Keep chart bars crisp and solid.
- **Keyboard Focus Visibility:** Keep a visible focus ring (`2.5px solid #0073A8` with `2px` offset) on every keyboard-focusable control.

Ready-to-use CSS variables and Tailwind v4 `@theme` tokens live in [../templates/color-tokens.css](../templates/color-tokens.css).
