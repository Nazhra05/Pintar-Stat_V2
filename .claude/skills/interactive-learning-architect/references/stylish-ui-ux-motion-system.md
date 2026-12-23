# Stylish UI/UX and Physics-Based Interactive Motion System

Consumer-grade interface engineering for interactive learning apps: calm, crisp, tactile, and focused without enterprise LMS clutter, noisy chrome, or repetitive visual templates.

## 1. Three Cohesive Visual Presets (Sky Azure Anchored)

Choose **one** preset per product and hold it consistently across every learning screen. All three obey the Sky Azure (`#009FE3`) color system in [./color-palette-system.md](./color-palette-system.md).

| Preset | Inspiration and Aesthetic | Surface and Border Spec | Button and Interaction Feel | Best For |
|---|---|---|---|---|
| **Preset A: Geometric Editorial** | Brilliant.org, Stripe Docs; calm, editorial, razor-sharp | `#FFFFFF` cards on `#F7FAFC` canvas, crisp `1px solid #DCE5EE`, `12px-16px` radius, minimal shadow | Solid `#0073A8` pill/rounded button with subtle press scale (`0.98`), `#009FE3` 2px active ring | Adult professionals, STEM/data analysis, technical literacy |
| **Preset B: Tactile Neo-Brutalist Clean** | Playful studio tools; confident, graphic, unmistakable affordance | `#FFFFFF` cards with `2px solid #0E1A2B` borders, `12px` radius, hard `3px 3px 0 #0E1A2B` shadow | Tactile press shifts button `translate(2px, 2px)` | High-energy labs, puzzle workshops |
| **Preset C: Soft Tactile Bento (Project Default)** | Modern consumer PWA; friendly, effortless on thumbs | `#FFFFFF` bento cards (`18px-24px` radius), `1.5px solid #DCE5EE`, soft elevation shadow | Tactile bottom-lip primary CTA (`#0073A8` with `4px` `#005A85` lip), collapses cleanly on press | Mobile-first microlearning PWAs, OPD staff |

**Anti-Mixing Rule:** Hold one UI chrome preset across screens. Inside editorial inline SVG illustrations on the Concept Summary Card, crisp `#0E1A2B` ink outlines and small hard-offset card depths are encouraged because the artwork lives inside its own rounded stage frame.

## 2. Typography and Minimal Focus Viewport

- **Display / Headings:** Clean geometric or humanist sans-serif at tight tracking (`-0.02em`), weights `600-700`.
- **Body / Prompts:** Ultra-legible sans-serif (16px minimum on mobile, 17-20px prompts, `line-height: 1.4-1.55`), primary ink `#0E1A2B`, secondary ink `#4A5B70`.
- **Dynamic Numbers and Tables:** Mandatory `font-variant-numeric: tabular-nums` (`tabular-nums`) on every live total, counter, and table column.
- **Centered Container:** `max-w-3xl` (760px) for single-column screens; `max-w-4xl` (896px) for side-by-side table/chart stages.
- **Minimal Topbar (Strict):** ONLY left Exit (`Keluar`), center lesson title, and thin `#009FE3` GPU `scaleX` progress bar (optional small dots). NO eyebrow pills, NO topbar `Petunjuk`/`Reset` buttons, NO step-counter badges.
- **Whitespace Target:** Keep **30-40%** of the viewport open `#F7FAFC` canvas or `#FFFFFF` breathing space.

## 3. Dock Navigation and Adaptive Feedback

- **Idle:** Feedback area stays completely empty (no helper text next to buttons). Right side holds **`Kembali`** (from screen 2 onward, preserving state) directly left of the primary CTA.
- **`direct_instant` mode (drag-and-drop / tap-to-bucket / live grouping):** No `Periksa` or `Coba lagi` button. Action immediately updates the dock to calm Soft Emerald **`Tepat!`** + **`Kenapa?`** (or calm Warm Amber **`Belum tepat.`** with **`Kenapa?`** after the 2nd miss on that same item). Wrong items glide smoothly back to origin so learners can retry immediately. Primary CTA (`Lanjut`) enables once the screen goal is finished.
- **`explicit_commit` mode (`Periksa` + lock):**
  - Wrong #1: Warm Amber dock (`#FFFBEB` / `#F59E0B`), plain **`Belum tepat.`** (no symbol, no `Kenapa?` yet), choices locked, primary CTA becomes **`Coba lagi`**.
  - Wrong #2+: Warm Amber dock, **`Belum tepat.`** + **`Kenapa?`** toggle button (inline white panel directly above dock bar), choices locked, primary CTA stays **`Coba lagi`**.
  - Right: Soft Emerald dock (`#ECFDF5` / `#10B981`), **`Tepat!`** + **`Kenapa?`** toggle button, primary CTA becomes **`Lanjut`** (or **`Lihat ringkasan`**).
- **Mobile (`<= 720px`):** Feedback (only when present) stacks cleanly above one horizontal row of `[Kembali]` + `[Primary CTA]`.

## 4. Concept-Varied Editorial Summary Card

End every module with one ultra-scannable centered flashcard (`max-width: 560px`) readable in 3-5 seconds:

- **Shared Style Language:** Rounded soft-gradient art stage holding custom **editorial ink-line inline SVG** artwork (inspired by `references/Asset Style References/`: crisp `#0E1A2B` ~1.8px rounded strokes, subtle hard-offset depth, faint dashed orbital arc or geometric accents in Sky Azure and Warm Amber). Never rely on default generic icons or flat plain rectangles.
- **Anti-Cloning Composition Rule:** **Do NOT reuse the same `left card -> center arrow -> right card` layout across every lesson.** Pick a visual metaphor that embodies the specific concept:
  - *Raw vs summary:* tall fanned stack of raw record slips overlapping behind one bold Sky Azure hero stat badge.
  - *Compression / processing:* vertical top-to-bottom funnel turning scattered slips through a lens into compact rising bars.
  - *Comparing methods:* asymmetric 3-tile showcase triad (full dot grid, sampled rings, elevated archive folder).
  - *Data-to-decision flow:* stepped diagonal desk-to-walidata-to-priority-pin pipeline connected by a curved ink path.
  - *Scale / unit consistency:* overlaid dual ruler or zoomed-in chart scale comparison.
  - *Any other concept:* invent a bespoke single-glance visual metaphor matching what the learner just built.
- **Heading:** Exact **official concept name** from `docs/kurikulum/` (never class/step numbers, never `"Yang perlu diingat"`).
- **Rule Box:** One short plain-language habit sentence inside a soft `#EBF8FE` / `#BAE6FD` inset box.
- **Concept Tie-In:** One concise sentence connecting the learner's own action to the official concept.
- **Actions:** Primary next-step link + secondary **`Ulangi`** button.
- **Strictly Forbidden on the Card:** `"Selesai"` badges, `"Kartu Saku"` tags, `"Progres tersimpan"` text (show retry notice only on save error), `·` middle-dot separators, and external `"Pelajari lebih lanjut"` / Deep Dive links.

## 5. Applied UX Laws & Motion Guardrails

- **Hick's / Miller's Law:** One focused decision per screen; split multi-step tasks into lightweight views.
- **Fitts's Law:** Minimum `44x44px` hit targets (`48px` primary CTA).
- **Doherty Threshold:** Immediate visual response (< 100ms); settle transitions within 120-350ms using springs from [../templates/motion-tokens.ts](../templates/motion-tokens.ts) (`springSnappy`, `springLayout`, `springCelebration`).
- **GPU-Only Properties:** Animate exclusively `transform`, `opacity`, and `clip-path`.
- **Smooth Return on Instant Miss:** In `direct_instant` drag-and-drop, glide rejected items smoothly back with `springSnappy` (zero jarring teleport or rigid bounce waiting for a button).
- **Reduced Motion:** Wrap shell in `<MotionConfig reducedMotion="user">` and provide a crisp **150ms opacity fade** fallback in CSS.
- **Keyboard Focus:** Visible `#0073A8` focus ring and `aria-live="polite"` on dock verdicts.
