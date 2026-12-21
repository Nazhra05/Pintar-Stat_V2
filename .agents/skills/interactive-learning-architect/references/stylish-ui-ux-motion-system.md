# Stylish UI/UX and Physics-Based Interactive Motion System

Consumer-grade interface engineering for interactive learning apps: calm, crisp, tactile, and focused without enterprise LMS clutter, noisy chrome, or punitive feedback styling.

## 1. Three Cohesive Visual Presets (Sky Azure Anchored)

Choose **one** preset per product and hold it consistently across every learning screen. All three obey the Sky Azure (`#009FE3`) color system in [./color-palette-system.md](./color-palette-system.md).

| Preset | Inspiration and Aesthetic | Surface and Border Spec | Button and Interaction Feel | Best For |
|---|---|---|---|---|
| **Preset A: Geometric Editorial** | Brilliant.org, Stripe Docs; calm, editorial, razor-sharp | `#FFFFFF` cards on `#F7FAFC` canvas, crisp `1px solid #DCE5EE`, `12px-16px` radius, subtle hairline dividers, minimal shadow | Solid `#0073A8` pill/rounded button with subtle press scale (`0.98`), `#009FE3` 2px active ring on selected choices | Adult professionals, STEM/data analysis, technical literacy |
| **Preset B: Tactile Neo-Brutalist Clean** | Playful studio tools; confident, graphic, unmistakable affordance | `#FFFFFF` cards with crisp `2px solid #0E1A2B` ink borders, `12px` radius, hard `3px 3px 0 #0E1A2B` offset shadow; selective `#009FE3` and `#F59E0B` accents | Tactile press shifts button `translate(2px, 2px)` and shrinks offset shadow to `1px 1px 0` | High-energy labs, puzzle workshops, creative problem solving |
| **Preset C: Soft Tactile Bento (Project Default)** | Modern consumer PWA; friendly, effortless on thumbs | `#FFFFFF` generous bento cards (`18px-24px` radius), `1.5px solid #DCE5EE`, soft elevation shadow | Tactile bottom-lip primary CTA (`#0073A8` with `4px` `#005A85` lip), active press collapses bottom lip cleanly | Mobile-first microlearning PWAs, OPD staff |

**Anti-Mixing Rule:** Never mix Neo-Brutalist hard black shadows on one screen with soft glassmorphism on the next. (Inside editorial inline SVG illustrations on the Concept Summary Card, crisp `#0E1A2B` ink outlines and small hard-offset card depths are fine because the art lives inside its own rounded frame.)

## 2. Typography and Spatial Hierarchy

### Font Pairing Formula

- **Display / Headings:** Clean geometric or humanist sans-serif at tight tracking (`-0.02em`), weights `600-700`.
- **Body / Prompts:** Ultra-legible sans-serif (16px minimum on mobile, 17-20px prompts, `line-height: 1.4-1.55`), primary ink `#0E1A2B`, secondary ink `#4A5B70`.
- **Dynamic Numbers and Tables:** **Mandatory** `font-variant-numeric: tabular-nums` (`tabular-nums` in Tailwind) on every live total, counter, and table column so digits align vertically and never jitter.

### Minimal Focus Viewport Geometry

- **Centered Focus Container:** `max-w-3xl` (760px) for single-column screens; `max-w-4xl` (896px) when a table sits beside its chart on desktop.
- **Minimal Topbar (Strict):** Only three elements:
  1. Left: Exit link (`Keluar`).
  2. Center: Lesson title + thin `#009FE3` GPU `scaleX` progress bar (with optional small progress dots).
  3. Right: Empty spacer (balances centering).
  **Forbidden in the topbar:** eyebrow pills (`Eksplorasi Awal`, `Prediksi`, etc.), `Petunjuk` buttons, `Reset` buttons, or step-counter badges (`Bagian 1 / 5`).
- **Whitespace Target:** Keep **30-40%** of the viewport open `#F7FAFC` canvas or `#FFFFFF` breathing space.
- **Dock-Centered Navigation and Feedback:**
  - **Idle:** Left feedback area stays completely empty (no helper sentences like `"Pilih satu opsi"` or `"Siap dicek"`). Right side holds **`Kembali`** (secondary, visible from screen 2 onward and preserving state) immediately to the left of the primary CTA (`Periksa` / `Lanjut`).
  - **Wrong #1:** Dock tint turns calm Warm Amber (`#FFFBEB` / `#F59E0B`). Left shows plain **`Belum tepat.`** (no symbol, no `Kenapa?` yet). Primary CTA turns into **`Coba lagi`**.
  - **Wrong #2+:** Dock stays Warm Amber. Left shows **`Belum tepat.`** + **`Kenapa?`** toggle button (expands an inline white panel directly above the dock bar). Primary CTA remains **`Coba lagi`**.
  - **Right:** Dock tint turns calm Soft Emerald (`#ECFDF5` / `#10B981`). Left shows **`Tepat!`** + **`Kenapa?`** toggle button. Primary CTA turns into **`Lanjut`** (or **`Lihat ringkasan`**).
  - **Mobile (`<= 720px`):** Feedback (only when present) stacks cleanly above one horizontal row of `[Kembali]` + `[Primary CTA]`.

## 3. Compact Editorial Concept Summary Card

End every module with one ultra-scannable centered flashcard (`max-width: 560px`) designed to stick in memory in 3-5 seconds:

- **Top Art Frame:** Rounded soft-gradient art stage holding custom **editorial ink-line inline SVG** artwork (inspired by `references/Asset Style References/`: crisp `#0E1A2B` ~1.8px rounded strokes, tilted mini-card before/after with small hard-offset depth, subtle dashed orbital arc, tiny geometric cube/circle accents, strictly in Sky Azure and Warm Amber). Never rely solely on default icons or plain flat boxes.
- **Heading:** Exact **official concept name** from the curriculum module (e.g., `Interoperabilitas Data`, `Standar Data: Ukuran dan Satuan`). Never use class/step titles or generic titles like `"Yang perlu diingat"`.
- **Rule Box:** One short plain-language habit sentence inside a soft `#EBF8FE` / `#BAE6FD` inset box.
- **Concept Tie-In:** One concise sentence connecting the learner's own action during the lesson to the official concept.
- **Actions:** Primary next-step link + secondary **`Ulangi`** button.
- **Strictly Forbidden on the Card:** `"Selesai"` badges, `"Kartu Saku"` tags, `"Progres tersimpan"` text (show retry bar only when saving fails), `·` middle-dot separators, and external `"Pelajari lebih lanjut"` / Deep Dive links.

## 4. Applied UX Psychology Laws

| UX Law | Concrete Learning UI Implementation |
|---|---|
| **Hick's Law** | One focused decision per screen; typically 2-3 clear options or one selectable table. |
| **Fitts's Law** | Every tappable option, cell, and dock button has a hit target of at least `44x44px` (`48px` primary CTA). |
| **Jakob's Law** | Standard keyboard and touch behaviors (`Tab`, `Enter`, `Space`, arrows). |
| **Miller's Law** | Split multi-step tasks across separate lightweight screens instead of packing everything onto one view. |
| **Doherty Threshold (< 400ms)** | Immediate visual response (< 100ms) on every tap/sort/toggle; transitions settle within 120-350ms. |
| **Peak-End Rule** | Keep screen feedback calm and snappy, then deliver one memorable, clean Concept Summary Card at module end. |

## 5. Spring Physics Presets

Use the canonical presets exported from [../templates/motion-tokens.ts](../templates/motion-tokens.ts):

- `springSnappy` (`stiffness: 420, damping: 32, mass: 0.8`): Buttons, toggles, selection rings, `Kenapa?` panel reveal (~140-200ms).
- `springLayout` (`stiffness: 320, damping: 30, mass: 1`): Shared-element moves, bar chart transitions, screen transitions (~220-300ms).
- `springCelebration` (`stiffness: 280, damping: 20, mass: 0.9`): Compact Concept Summary Card entrance (~280-350ms).

## 6. Performance and Accessibility Guardrails

1. **GPU-Composited Properties Only:** Animate exclusively `transform` (`translate`, `scale`, `rotate`), `opacity`, and `clip-path`. Use `transform: scaleX(...)` for progress bars and chart bar animations.
2. **Mandatory `prefers-reduced-motion: reduce`:** Wrap the learning shell in `<MotionConfig reducedMotion="user">` and provide a crisp **150ms opacity fade** fallback in CSS.
3. **Always Interruptible and Non-Blocking:** Never disable `"Lanjut"` behind an animation timer.
4. **Clear Keyboard Focus:** Visible `#0073A8` focus ring and `aria-live="polite"` announcements on dock feedback.
