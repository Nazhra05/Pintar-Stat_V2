# DESIGN-APP: App Shell Pages

Last updated: 2026-12-22. Scope: **all App Shell pages outside the Langkah player** (`/beranda`, `/belajar`, `/belajar/[kelas]`, `/profil`, `/pustaka`, `/peringkat`). For the interactive Langkah player inside `IlaShell` (`src/components/langkah/`), see `DESIGN.md`. For Landing Page marketing routes, see `src/components/landing/`.

## 1. Visual Philosophy: Brilliant-Inspired Editorial Learning
PINTAR-Stat should feel colorful without chaos, clean without emptiness, playful without looking childish, and illustrative without overwhelming content. Sky Azure (`#009FE3`) remains the brand anchor, complemented by a disciplined 7-hue editorial palette so every learning subject, progress visual, and page feels alive and purposeful.

Surfaces and color-blocked panels are encouraged whenever they clarify hierarchy, group related concepts, or frame illustrations. Keep these anti-bloat guardrails:
- Avoid unnecessary box-in-a-box nesting (never wrap a bordered box inside another bordered box inside a framed card).
- Do not place every plain paragraph in a separate card.
- Avoid redundant badges and tiny labels when illustration, color, or layout already communicates meaning.
- Never fabricate statistics, dummy achievements, or fake progress.

## 2. Expanded Color System & Class Identities
| Token | Hex | Role |
|---|---|---|
| Brand Sky | `#009FE3` / deep `#0073A8` / soft `#E6F6FE` / border `#99DCF8` | Brand anchor, CTAs (`#0073A8` for white-text WCAG AA >= 4.5:1), Kelas 0 |
| Teal | `#36B9A0` / deep `#0F766E` / soft `#E6FAF5` / border `#9CE7D6` | Hygiene, clarity, completion momentum, Kelas 1 |
| Violet | `#6758E8` / deep `#4C3EC4` / soft `#F0EEFE` / border `#C7C0FA` | Analytical synthesis, conceptual discovery, Kelas 2 |
| Coral | `#FF7970` / deep `#C23B32` / soft `#FFF0EE` / border `#FFC4BF` | Visual storytelling, warmth & contrast, Kelas 3 |
| Indigo | `#5869E8` / deep `#3B4BC2` / soft `#EDF0FE` / border `#BCC5FA` | Governance, institutional workflow, Kelas 4 |
| Warm Yellow | `#FFC857` / deep `#9A6000` / soft `#FFF8E6` / border `#FDE29B` | Standards, rank spotlight, achievement warmth, Kelas 5 |
| Cyan | `#62D3E8` / deep `#0E7490` / soft `#ECFAFD` / border `#A5E7F5` | Dataku studio, informational accents, #2 podium |
| Neutrals | Canvas `#F7FAFC`, Surface `#FFFFFF`, Muted `#EEF3F8`, Hairline `#DCE5EE`, Ink `#0E1A2B` / `#4A5B70` | Light breathing backdrop and crisp typography/outlines |
| Semantic Feedback | Mastery `#10B981` (`#047857`/`#ECFDF5`), Diagnostic `#F43F5E` (`#BE123C`/`#FFF1F2`) | Correct/incorrect learning state only |

## 3. Illustration Separation (Mandatory)
Class illustrations and Langkah illustrations are two distinct visual systems with separate assets and scales:
1. **Class Illustrations** (`public/illustrations/kelas/kelas-0.webp` .. `kelas-5.webp`, rendered via `ClassIllustration`): Rich multi-object editorial flat-vector 2.5D compositions representing an entire class subject in its signature palette. Sizes: `96px-116px` in catalogs/cards, `120px-152px` in Class Detail heroes.
2. **Editorial Spot Illustrations** (`public/illustrations/editorial/*.webp`, rendered via `EditorialIllustration`): Dedicated scenes for Beranda completion (`beranda-complete`), Peringkat #1 podium (`peringkat-podium`), and Dataku OPD blueprint (`pustaka-dataku`).
3. **Langkah Illustrations** (`src/components/icons/step-icons*.tsx`, `viewBox="0 0 128 128"`): Concept-specific multi-color 3-layer editorial 2.5D vector illustrations tailored to each of the 23 individual Langkah (`0.1`-`5.4`). Sizes: `72px-96px` in lists/library, `112px-144px` on active steps and heroes.
4. **Utility UI Icons**: `18px-24px` line icons strictly for navigation, arrows, search, close, check, lock, and settings.

All illustrations use `flex-shrink: 0` and explicit dimensions so parent flex/grid layouts never compress or clip them.

## 4. Navigation Architecture
- **Desktop (`>= 960px`):** Sticky **Left Rail** (`236px`) on crisp `#FFFFFF` surface with `1px solid #DCE5EE` right border, brand logo, 5 vertical nav links (active link highlighted with `--color-sky-soft` and `3.5px` left Sky bar), and offline pill only when offline.
- **Mobile (`< 960px`):** Slim top mobile bar (`54px`) + fixed labeled **Bottom Bar** (`ikon + teks`).

## 5. Distinct Page Compositions
- **Beranda (`/beranda`):** Split 2-column color-blocked learning hero (active class theme + large `172px-196px` floating art), Progress Pulse Band (6-color proportional curriculum journey bar + Gold OPD rank spotlight), and 2-column Illustrated Class Showcase (`96px` `ClassIllustration` + segmented step pips).
- **Belajar (`/belajar`):** Catalog header with SVG circular completion ring; **Bagian A** as full-width horizontal editorial feature cards (`116px` `ClassIllustration` + goal + step pills); **Bagian B** as a 2-column tall poster grid (`132px` `ClassIllustration` inside top color-blocked stage).
- **Detail Kelas (`/belajar/[kelas]`):** Class-themed split hero (`152px` `ClassIllustration` + Gelar badge + chunky segmented track) over a connected illustrated progression path (active step `128px` expanded hero card; done/locked steps as horizontal illustrated stations with `88px` distinct `StepIcon`, step index, title, and takeaway snippet).
- **Profil (`/profil`):** Expressive Indigo-Sky identity banner with monogram medallion, Warm Yellow Gelar badge, and Gear trigger; asymmetric Visual Stats Trio (SVG donut + stacked Teal/Violet metric tiles + Gold rank spotlight); 3-column colored Trophy Achievement grid (`92px` `ClassIllustration`).
- **Pustaka (`/pustaka`):** Segmented pill switcher (`Aturan Statistik` / `Dataku OPD`). Rules tab groups items under colored Kelas headings with subject-colored filters (when `> 8` items) and 2-column editorial reference cards (`80px` `StepIcon` + 2-line rule excerpt). Dataku tab features a Cyan blueprint banner (`116px` `pustaka-dataku` art) and numbered 2-column specification cards.
- **Peringkat (`/peringkat`):** Stepped Top-3 Editorial Podium (`#2` Cyan left, `#1` elevated Gold center with `88px` `peringkat-podium` art, `#3` Coral right) above a clean ranked standings board (`#4`-`#10`) with proportional colored bars and `#E6F6FE` highlight on the user's OPD row.

## 6. Protected Areas
- `src/components/langkah/**` (`IlaShell`, `IlaSummaryCard`, and all 23 Langkah players) follow `DESIGN.md` only.
- `src/components/landing/**` and Landing Page styles in `globals.css` remain untouched.
