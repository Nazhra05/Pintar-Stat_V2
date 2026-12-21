---
name: interactive-learning-architect
description: >-
  Architect and build Brilliant-style interactive visual learning experiences,
  microlearning modules (2-5 min), Fun Theory gamified mechanics, cognitive
  pedagogy flows, Sky Azure (#009FE3) accessible color systems, and physics-based
  UI motion for web/PWA edtech apps. Activate when designing, implementing, or
  auditing interactive lessons, visual explainers, simulations, diagnostic
  quizzes, edtech design systems, or learning animations.
---

# Interactive Learning Architect

Design and engineer consumer-grade interactive learning experiences by fusing four disciplines into one coherent architecture without letting them collide:

1. **Material-First Interactive Pedagogy:** Understand the exact official module concept and workplace consequence before picking any mechanic. Use discovery before definition, no-spoiler prompts, concept-fitted manipulables, and consequence-based diagnostic feedback.
2. **Fun Theory, Microlearning, and Psychological Pedagogy:** Toy-like core mechanics, Cognitive Load Theory (Sweller), Mayer's six multimedia principles, Self-Determination Theory (Deci and Ryan), Flow Theory (Csikszentmihalyi), six evidence-based memory strategies (The Learning Scientists), BJ Fogg Behavior Model (`B = MAP`), White Hat Octalysis, and atomic 2-5 minute micro-lessons.
3. **Stylish Consumer-Grade UI/UX, Sky Azure Color System, and Physics-Based Motion:** Single-anchor Sky Azure (`#009FE3`) palette with WCAG AA split tokens, blue-tinted anti-fatigue neutrals, calm Warm Amber (`#FFFBEB` / `#F59E0B` / `#B45309`) for wrong verdicts (no red/rose error surfaces), `tabular-nums`, minimal topbar, dock-centered navigation/feedback, interruptible spring physics (120-350ms), GPU-only animation properties, and `prefers-reduced-motion`.
4. **Fusion Engineering and Compact Summary Cards:** Explicit conflict resolution rules, adaptive low-load learning arc, locked-on-wrong Interactive Problem Card FSM, ready-to-adapt TypeScript/CSS templates, and compact editorial Concept Summary Cards.

**Detected Repository Default Stack:** Next.js 16 (App Router) + React 19 + TypeScript 5 + Tailwind CSS v4 + Motion (`motion/react`) + Inline SVG. Adapt templates to whatever stack `package.json` declares when used in other repos.

## When to Use

Activate this skill whenever the task involves any of the following:

- Designing or building a new interactive microlearning module, lesson step, or visual explainer.
- Converting passive text, slides, or static quizzes into hands-on manipulables and diagnostic challenges.
- Designing ethical Fun Theory gamification, consistency systems, or behavioral onboarding for learners.
- Setting up or refactoring edtech color tokens, typography hierarchy, or learning card layouts.
- Adding physics-based micro-interactions, shared-element transitions, or celebratory feedback to a learning UI.
- Auditing an existing learning flow for cognitive overload, contrast traps, spoilers, passive walls, or animation fatigue.

## Modular Knowledge Routing Table

Keep context lean through progressive disclosure. Read only the local files required for the active phase before designing or writing code:

| Task Phase or Need | Local Reference or Template to Load |
|---|---|
| Material-first selection, visual manipulables, no-spoiler framing, locked-on-wrong diagnostic flow | [./references/brilliant-visual-pedagogy.md](./references/brilliant-visual-pedagogy.md) |
| Fun Theory, Cognitive Load, Mayer principles, SDT, Flow, memory strategies, Fogg `B = MAP`, Octalysis, micro-lesson sizing | [./references/fun-theory-microlearning-pedagogy.md](./references/fun-theory-microlearning-pedagogy.md) |
| Sky Azure (`#009FE3`) color ramp, WCAG AA split tokens, blue-tinted neutrals, calm Warm Amber wrong verdicts, dark mode | [./references/color-palette-system.md](./references/color-palette-system.md) |
| Visual presets, minimal topbar and dock layout, typography, `tabular-nums`, UX Laws, spring physics, GPU/A11y guardrails | [./references/stylish-ui-ux-motion-system.md](./references/stylish-ui-ux-motion-system.md) |
| 4-pillar fusion matrix, adaptive arc, locked-on-wrong FSM, Concept Summary Card rules, UX anti-pattern diagnostics | [./references/fusion-blueprint-and-templates.md](./references/fusion-blueprint-and-templates.md) |
| Verified external documentation URLs (for authors and developers only) | [./references/external-resources.md](./references/external-resources.md) |
| Strict TypeScript data structures for adaptive lessons, primitives, locked-on-wrong FSM, and Concept Summary Cards | [./templates/lesson-schema.ts](./templates/lesson-schema.ts) |
| Spring physics presets, error shake, stagger tokens, and `prefers-reduced-motion` resolver | [./templates/motion-tokens.ts](./templates/motion-tokens.ts) |
| Ready-to-paste Tailwind v4 `@theme` and `:root` / `.dark` Sky Azure CSS variables | [./templates/color-tokens.css](./templates/color-tokens.css) |

## 6-Step Core Fusion Workflow

Follow these six steps in order. Do not jump directly to component markup before grounding the official concept and selecting a concept-fitted mechanic.

### Step 1 - Ground the Official Concept and Atomic Objective

- Read the project's official curriculum/module source first. Use only official terms that exist in the source (never invent unofficial labels or textbook jargon the learner does not need).
- Define **one** observable learning objective focused on data thinking and workplace decisions, completable in **2-5 minutes**. Do not drift into teaching raw spreadsheet formula syntax or arithmetic drills unless the module explicitly requires it.
- List **1-3 specific learner misconceptions** that cause wrong decisions in real work. Every wrong option or failure state must map to one misconception and state its consequence in the data.
- Cut all background prose, history, and formal jargon not strictly needed to make the decision (Mayer's Coherence Principle).

### Step 2 - Select a Concept-Fitted Visual Mechanic (Remove-the-UI Test)

- The agent decides the best interactive mechanic for the specific concept. Do not default every lesson to generic multiple choice, and do not force sliders or token sandboxes onto concepts where a simpler decision works better.
- Choose from the visual primitives in [./references/brilliant-visual-pedagogy.md](./references/brilliant-visual-pedagogy.md): Direct Parameter Sliders, Spatial Construction Sandboxes / Card Sorts, Direct Register Tallies, Visual Proofs / Dissections, Dot-Grid / Step-Through Simulations, Visual Prediction Pickers, Direct Table Cell Detection, or Live Decision Boards.
- Apply the **Remove-the-UI Test**: if replacing the interaction with one sentence loses nothing, redesign or cut that screen.
- Enforce **Strict No-Spoiler Framing**:
  - Never pre-highlight wrong cells in warning colors before the learner investigates.
  - Never print conversion operators (`x1.000`, `/1.000`) or rule formulas on choice buttons.
  - Never repeat a raw table value verbatim as an option when a workplace decision phrasing is clearer (for example, `"Tetap 0,8, tidak perlu diubah"` instead of bare `"0,8"`).
- Separate **Open Discovery** (any guess accepted, no penalty) from **Commit Checks** (choices lock upon submit so learners cannot randomly flip options).

### Step 3 - Layer Fun Theory and Ethical Motivation

- Treat the **Core Mechanic as a Toy**: sorting, tallying, simulating, or inspecting a live visual must feel immediately responsive and clearly show cause and effect.
- Satisfy **Self-Determination Theory**: offer meaningful exploration (Autonomy), truthful visual feedback (Competence), and realistic daily-work scenarios (Relatedness).
- Apply **BJ Fogg (`B = MAP`) Ability-First**: make the opening screen one obvious, low-effort decision under 10 seconds.
- Prioritize **White Hat Octalysis** drives (Meaning, Accomplishment, Empowerment) and calm, shame-free feedback instead of punitive red alerts or fragile streak anxiety.

### Step 4 - Structure the Adaptive Low-Load Learning Arc

Organize every module along a concise discovery progression (no fixed beat quota; split any screen that holds two separate decisions to protect working memory, and cut filler beats):

1. **Discover (No Spoilers):** One concrete anomaly, puzzle, or comparison where the learner spots or predicts what is wrong before seeing any rule or highlight.
2. **Interact and See Consequence:** One concept-fitted action per screen (detecting cells, comparing mini-tables, tallying a register, simulating a sampling method, or judging typo impact) with immediate visual response.
3. **Transfer on a Fresh Case:** One clean case from a different work context with zero visual spoilers to verify understanding rather than memorization.
4. **Compact Concept Summary Card:** A scannable 3-5 second flashcard titled with the exact official concept learned from the module (never class/step numbers, never generic titles like `"Yang perlu diingat"`).

### Step 5 - Architect Minimal Chrome, Sky Azure Colors, and Dock Feedback

- **Color System:** Anchor on **Sky Azure (`#009FE3`)** using the WCAG AA token split in [./references/color-palette-system.md](./references/color-palette-system.md) and [./templates/color-tokens.css](./templates/color-tokens.css): `#009FE3` for visual elements/progress/bars, `#0073A8` for white-text primary CTAs (5.23:1), `#005A85` for hover/tactile bottom lips (7.50:1), `#F7FAFC` canvas, `#FFFFFF` cards, `#0E1A2B` primary ink, `#4A5B70` secondary ink.
- **Calm Verdict Surfaces (No Red, No Symbols, No Hatching):**
  - Wrong verdict: calm **Warm Amber** (`#FFFBEB` fill, `#F59E0B` border, `#B45309` text). Never use red/rose error banners.
  - Right verdict: calm **Soft Emerald** (`#ECFDF5` fill, `#10B981` border, `#047857` text).
  - Do NOT add checkmark/cross symbols (`✓` / `✕`) inside verdict text and do NOT add diagonal hatch patterns for color-blind compensation (out of scope for this project).
- **Minimal Topbar:** ONLY left Exit link (`Keluar`), center lesson title, and thin GPU `scaleX` `#009FE3` progress bar. **NO** eyebrow pills (`Eksplorasi Awal`, `Prediksi`), **NO** topbar `Petunjuk` / `Reset` buttons, **NO** step-counter text clutter.
- **Dock-Centered Navigation and Feedback:**
  - Idle: feedback area empty (no helper text next to buttons). Right side holds **`Kembali`** (from screen 2 onward, preserving previous screen state) immediately to the left of the primary CTA (`Periksa` / `Lanjut`).
  - Wrong attempt #1: **lock choices**; show **`Belum tepat.`** in Warm Amber (no `Kenapa?` button yet); primary CTA becomes **`Coba lagi`** (unlocks choices).
  - Wrong attempt #2+: keep choices **locked**; show **`Belum tepat.`** + **`Kenapa?`** toggle button revealing the **data consequence without spoiling the answer**; primary CTA remains **`Coba lagi`**.
  - Right attempt: show **`Tepat!`** in Soft Emerald + **`Kenapa?`** toggle button explaining why; primary CTA becomes **`Lanjut`** (or **`Lihat ringkasan`**).
- **Compact Editorial Concept Summary Card:** Centered flashcard (`max-width: 560px`) with a custom editorial ink-line inline SVG illustration (inspired by `references/Asset Style References/`: crisp `#0E1A2B` rounded ink outlines, subtle geometric offset depth, orbital/geometric accents in Sky Azure and Warm Amber; no default generic icons, no `·` middle-dot separators), exact official concept heading, one short habit rule box, one concise sentence tying the learner's own action to the concept, and `Next` + `Ulangi` actions. **NO** `"Selesai"`, **NO** `"Kartu Saku"`, **NO** `"Progres tersimpan"` noise (show retry banner only on save error), and **NO** external `"Pelajari lebih lanjut"` / Deep Dive links.
- **Motion and Basics:** `tabular-nums` on dynamic numbers, spring physics within **120-350ms**, GPU-only properties (`transform`, `opacity`, `clip-path`), `>= 44x44px` hit targets, and `<MotionConfig reducedMotion="user">`.

### Step 6 - Deliver and Verify

- Output concrete, runnable specs or code (pure domain projections/evaluators, unit tests, interactive React/SVG component) tailored to the repository's stack.
- Run every check in the **Verification Gate** before reporting completion.

## Fusion Conflict Resolution Rules

1. **Gamification vs. Cognitive Load -> Minimal Focus Viewport:** Topbar holds only Exit, title, and thin progress bar. No eyebrow pills, topbar Hint/Reset buttons, sidebars, leaderboards, or helper chatter inside the dock.
2. **Wrong-Attempt Learning vs. Random Clicking -> Lock on Wrong + Delayed `Kenapa?`:** First wrong check locks choices and shows calm amber `"Belum tepat."` with `"Coba lagi"`. From the second wrong check onward, `"Kenapa?"` unlocks to explain data consequences without giving away the answer.
3. **Catchy Animation vs. Repeatability -> Snappy and Interruptible:** Keep micro-transitions under 300ms using spring physics and never lock `"Lanjut"` behind a celebratory animation timer.
4. **Visual Drag-and-Drop vs. Mobile Usability -> Tap and Keyboard Parity:** Every drag-and-drop card sort or spatial interaction must also work via tap and keyboard with `>= 44x44px` hit targets.
5. **Summary Card vs. External Links -> Clean Self-Contained Flashcard:** Keep Concept Summary Cards free of outbound Deep Dive links, status badges, and `·` separators so learners scan them in 3-5 seconds.

## Verification Gate

Verify every item below before declaring any interactive learning design or implementation done:

- [ ] **Material-First & No Invented Terms:** Official module concept is verified from project curriculum docs; no invented jargon; focus is data thinking and workplace decisions (not formula syntax or math drills).
- [ ] **Concept-Fitted Mechanic (Remove-the-UI Pass):** Mechanic genuinely matches the concept and loses meaning if reduced to one sentence; no filler sliders or forced multiple-choice monotony.
- [ ] **Zero Spoilers:** No pre-highlighted wrong cells before inspection, no operators (`x1.000`, `/1.000`) on buttons, and decision phrasing replaces bare repeated table values.
- [ ] **Clean Chrome & Dock Rules:** Topbar has only `Keluar`, title, and thin progress bar (zero eyebrow pills, zero topbar Hint/Reset). Dock stays empty while idle, places `Kembali` to the left of primary CTA from screen 2 onward, locks choices on wrong with calm Warm Amber `"Belum tepat."` + `"Coba lagi"`, and reveals `"Kenapa?"` on attempt #2+ (and on `"Tepat!"`).
- [ ] **Calm Visuals & Scope:** No red/rose error surfaces, no `✓`/`✕` symbols in verdict text, no diagonal color-blind hatch patterns, and no `·` middle-dot separators inside cards.
- [ ] **Compact Editorial Summary Card:** Uses `max-width: 560px`, official concept heading, custom ink-line editorial SVG art, 1-line rule, 1-sentence tie-in to the learner's action, and zero status chatter (`"Selesai"`, `"Progres tersimpan"`) or external links.
- [ ] **Performance & Motion:** Only `transform`, `opacity`, and `clip-path` animate; `tabular-nums` applied to dynamic numbers; `prefers-reduced-motion` degrades cleanly to a 150ms fade; `>= 44x44px` touch targets.

## Gotchas

Avoid these recurring failure modes:

- **Chocolate-Covered Broccoli:** Turning every distinct lesson into identical text multiple-choice instead of matching mechanics (card sort, register tally, dot-grid sim, decision board) to the concept.
- **Math/Formula Drift:** Drifting from data literacy and workplace consequences into spreadsheet formula tutorials (`=SUM(...)`) or unit-conversion arithmetic drills.
- **Visual Spoilers:** Highlighting flawed rows in yellow before the learner investigates or printing `x1.000` / `/1.000` cues on answer choices.
- **Over-Engineered Chrome:** Adding eyebrow pills, topbar Hint/Reset buttons, dock helper sentences, `"Selesai"` / `"Progres tersimpan"` badges, and external Deep Dive links that learners skip.
- **Punitive Red & Random Flipping:** Showing alarming red error banners or letting learners click different options immediately while a wrong verdict is still on screen.
- **Invented Curriculum Terms:** Naming unofficial labels on the final card instead of grounding the heading in the official module concept (such as `Interoperabilitas Data` or `Standar Data: Ukuran dan Satuan`).
- **WCAG Contrast Trap on Sky Azure:** Putting white text directly on `#009FE3` (2.97:1 contrast fails). Always use `#0073A8` (5.23:1) for white-text CTAs or `#0E1A2B` dark ink on `#009FE3`.
