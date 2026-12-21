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

1. **Material-First, Bias-Free Pedagogy:** Design strictly from official curriculum modules and competency boundaries (never untrusted draft storyboards or legacy lesson code). Use discovery before definition, no-spoiler prompts, naive-learner clarity checks, and consequence-based diagnostic feedback.
2. **Fun Theory, Microlearning, and Psychological Pedagogy:** Toy-like core mechanics, Cognitive Load Theory (Sweller), Mayer's six multimedia principles, Self-Determination Theory (Deci and Ryan), Flow Theory (Csikszentmihalyi), six evidence-based memory strategies (The Learning Scientists), BJ Fogg Behavior Model (`B = MAP`), White Hat Octalysis, and atomic 2-5 minute micro-lessons.
3. **Stylish Consumer-Grade UI/UX, Sky Azure Color System, and Physics-Based Motion:** Single-anchor Sky Azure (`#009FE3`) palette with WCAG AA split tokens, blue-tinted neutrals, calm Warm Amber (`#FFFBEB` / `#F59E0B` / `#B45309`) for wrong verdicts (no red/rose error surfaces), `tabular-nums`, minimal topbar, dock-centered navigation/feedback, interruptible spring physics (120-350ms), GPU-only properties, and `prefers-reduced-motion`.
4. **Adaptive Interaction Physics & Varied Summary Cards:** Open mechanic catalog matched to each concept, frictionless evaluation (`direct_instant` vs `explicit_commit`), and compact editorial Concept Summary Cards with bespoke per-concept vector artwork.

**Detected Repository Default Stack:** Next.js 16 (App Router) + React 19 + TypeScript 5 + Tailwind CSS v4 + Motion (`motion/react`) + Inline SVG. Adapt templates to whatever stack `package.json` declares when used in other repos.

## When to Use

Activate this skill whenever the task involves:

- Designing or building a new interactive microlearning module, lesson step, or visual explainer.
- Converting passive text, slides, or static quizzes into hands-on manipulables and diagnostic challenges.
- Setting up or refactoring edtech color tokens, typography hierarchy, or learning card layouts.
- Auditing an existing learning flow for bias, spoilers, interaction friction, cognitive overload, or misleading wording.

## Modular Knowledge Routing Table

Keep context lean through progressive disclosure. Load only the local file needed for the active phase:

| Task Phase or Need | Local Reference or Template |
|---|---|
| Source isolation, open mechanic catalog, prompt-clarity checks, instant vs commit feedback | [./references/brilliant-visual-pedagogy.md](./references/brilliant-visual-pedagogy.md) |
| Fun Theory, Cognitive Load, Mayer principles, SDT, Flow, memory strategies, Fogg `B = MAP`, Octalysis | [./references/fun-theory-microlearning-pedagogy.md](./references/fun-theory-microlearning-pedagogy.md) |
| Sky Azure (`#009FE3`) ramp, WCAG AA split tokens, calm Warm Amber verdicts, dark mode | [./references/color-palette-system.md](./references/color-palette-system.md) |
| Visual presets, minimal topbar and dock layout, varied summary card art, motion guardrails | [./references/stylish-ui-ux-motion-system.md](./references/stylish-ui-ux-motion-system.md) |
| 4-pillar fusion matrix, adaptive blueprint, dual-mode FSM, UX anti-pattern diagnostics | [./references/fusion-blueprint-and-templates.md](./references/fusion-blueprint-and-templates.md) |
| Verified external documentation URLs (for authors and developers only) | [./references/external-resources.md](./references/external-resources.md) |
| TypeScript schema for open primitives, dual interaction modes, and summary cards | [./templates/lesson-schema.ts](./templates/lesson-schema.ts) |
| Spring physics presets and `prefers-reduced-motion` resolver | [./templates/motion-tokens.ts](./templates/motion-tokens.ts) |
| Tailwind v4 `@theme` and `:root` / `.dark` Sky Azure CSS variables | [./templates/color-tokens.css](./templates/color-tokens.css) |

## 6-Step Core Fusion Workflow

Follow these six steps in order before writing UI markup.

### Step 1 - Source Isolation, Official Concept, and Naive-Learner Clarity

- **Source Isolation Gate (Anti-Bias):** When designing or rebuilding a lesson, read ONLY:
  1. Official curriculum modules (`docs/kurikulum/`).
  2. The topic list and competency boundary in `docs/curriculum-blueprint.md`.
- **Forbidden as design input:** Do NOT read draft storyboards (`docs/content/`) or existing lesson implementations (`src/components/langkah/langkah-*.tsx`, `src/domain/learning/kelas-*.ts`) for scenarios, mechanics, data, or copy. Check only minimal integration signatures (route props and completion action) when wiring code.
- Use only official terms verified in `docs/kurikulum/`; focus on data thinking and workplace decisions (not spreadsheet formula syntax or arithmetic drills).
- Define **one** atomic objective (2-5 minutes) and **1-3 specific misconceptions** mapped to concrete data consequences.
- **Naive-Learner Prompt Clarity Check:** Read every prompt as a first-time learner who does not know the answer key. Eliminate perspective ambiguity between *what is true in reality* and *what a misled reader or system actually concludes from flawed data* (state whose viewpoint is being judged explicitly).

### Step 2 - Select a Concept-Fitted Mechanic (Open Catalog)

- Treat the primitives list in [./references/brilliant-visual-pedagogy.md](./references/brilliant-visual-pedagogy.md) as an **open starter catalog**, never a closed menu. Invent or combine any mechanic that best mirrors the mental act of the concept (card sort, swipe triage, live tap-to-bar grouping, dot-grid simulation, interactive map, timeline placement, chart-axis stretcher, rule toggle, handover flow, live decision board, direct cell detection, inline table repair).
- Apply the **Remove-the-UI Test**: if one sentence replaces the screen with zero loss of insight, redesign or cut that screen.
- Enforce **Zero Spoilers**: never pre-highlight flawed cells before investigation, never print operators (`x1.000`, `/1.000`) on buttons, and prefer workplace decision phrasing over bare repeated table values.

### Step 3 - Layer Fun Theory and Ethical Motivation

- Treat the **Core Mechanic as a Toy** with immediate, tactile visual feedback.
- Satisfy **SDT** (Autonomy, Competence, Relatedness), **BJ Fogg Ability-First** (low-effort opening action under 10 seconds), and **White Hat Octalysis** (shame-free framing, no punitive red alarms or fragile streak traps).

### Step 4 - Structure the Adaptive Low-Load Arc

Use only as many lightweight screens as the concept requires (no fixed beat quota; split any screen holding two separate decisions):

1. **Discover (No Spoilers):** One concrete anomaly or comparison before any rule or highlight.
2. **Interact and See Consequence:** One concept-fitted action per screen with immediate visual response.
3. **Transfer on a Fresh Case:** One uncued case from a different work sector.
4. **Compact Concept Summary Card:** A 3-5 second flashcard titled with the exact official concept from the module.

### Step 5 - Minimal Chrome, Adaptive Evaluation Physics, and Varied Summary Cards

- **Color System:** Sky Azure (`#009FE3` visuals/bars, `#0073A8` white-text CTAs 5.23:1, `#005A85` hover/lip 7.50:1) + blue-tinted neutrals. Calm **Warm Amber** (`#FFFBEB` / `#F59E0B` / `#B45309`) for wrong verdicts (NO red/rose). **Soft Emerald** (`#ECFDF5` / `#10B981` / `#047857`) for right verdicts. **NO** `✓`/`✕` symbols in verdict text, **NO** diagonal color-blind hatch patterns.
- **Minimal Topbar:** ONLY left Exit (`Keluar`), center lesson title, and thin GPU `scaleX` `#009FE3` progress bar. NO eyebrow pills, NO topbar `Petunjuk`/`Reset` buttons, NO step-counter text.
- **Dock Navigation & Two Interaction-Physics Evaluation Modes:**
  - Feedback slot stays empty while idle (no helper text next to buttons). **`Kembali`** sits left of the primary CTA from screen 2 onward (preserving previous screen state).
  - **`direct_instant` (Direct Manipulation: drag-and-drop, swipe, tap-to-bucket, drag-to-slot, live toggle/simulation):** The physical action evaluates immediately with **ZERO `Periksa` button**. Valid drops snap cleanly into place with calm Soft Emerald `"Tepat!"` + `"Kenapa?"`. Wrong drops glide smoothly back to origin (no jerky bounce, no `Coba lagi` wall) with calm Warm Amber `"Belum tepat."`; `"Kenapa?"` unlocks after the 2nd miss on that same item without spoiling the answer.
  - **`explicit_commit` (Multi-select, multi-field tallies, consequential choice/prediction prompts):** Uses **`Periksa`**. Wrong attempt #1 **locks choices** + calm Warm Amber `"Belum tepat."` (no `Kenapa?` yet) + **`Coba lagi`**. Wrong attempt #2+ keeps choices locked + `"Belum tepat."` + **`Kenapa?`** (data consequence without answer spoiler) + **`Coba lagi`**. Right shows Soft Emerald `"Tepat!"` + `"Kenapa?"` + **`Lanjut`**.
- **Compact Editorial Concept Summary Card (`max-width: 560px`):**
  - Crisp editorial ink-line SVG art (`references/Asset Style References/` style: `#0E1A2B` ~1.8px rounded strokes, subtle offset depth, geometric/orbital accents in Sky Azure and Warm Amber). **Do NOT clone one `left card -> arrow -> right card` template across lessons.** Tailor the SVG composition to the concept (fanned stack + hero badge, vertical compression funnel, asymmetric 3-tile triad, stepped diagonal pipeline, dual ruler overlay, etc.).
  - Official module concept title (never class/step numbers, never `"Yang perlu diingat"`), 1-line rule box, 1-sentence tie-in to the learner's own action, next CTA + `Ulangi`. **NO** `"Selesai"`, `"Kartu Saku"`, `"Progres tersimpan"` chatter (show retry only on save error), **NO** `·` separators, **NO** external links.
- **Motion & Basics:** `tabular-nums` on dynamic numbers, spring physics (120-350ms), GPU-only properties (`transform`, `opacity`, `clip-path`), `>= 44x44px` hit targets, `<MotionConfig reducedMotion="user">`.

### Step 6 - Deliver and Verify

- Build pure domain logic with unit tests (red-green TDD) and clean UI components.
- Verify every item in the **Verification Gate** before reporting completion.

## Fusion Conflict Resolution Rules

1. **Speed vs. Preventing Random Guesses -> Match Interaction Physics:** Never force a `Periksa` button on direct drag-and-drop or tap-to-bucket actions (`direct_instant`). Reserve `Periksa` + lock-on-wrong (`explicit_commit`) for multi-part checks and consequential predictions.
2. **Design Freshness vs. Old Codebase -> Strict Source Isolation:** Never read `docs/content/` drafts or legacy `langkah-*.tsx` when designing a lesson.
3. **Gamification vs. Cognitive Load -> Minimal Focus Viewport:** Topbar holds only Exit, title, and thin progress bar. Dock stays empty while idle.
4. **Visual Variety vs. Brand Cohesion -> Same Ink, Different Composition:** Share the Sky Azure editorial ink-line aesthetic while giving every summary card a distinct visual metaphor.
5. **Summary Card vs. External Links -> Self-Contained Flashcard:** No outbound links, status badges, or `·` separators on summary cards.

## Verification Gate

- [ ] **Source Isolation Pass:** Only `docs/kurikulum/` and `docs/curriculum-blueprint.md` topics/boundaries were used as design input (zero bias from `docs/content/` or legacy lesson code).
- [ ] **Naive-Learner Clarity Pass:** Every prompt states clearly whose perspective is judged (no reality-vs-typo ambiguity, no misconception-inducing wording).
- [ ] **Interaction-Physics Pass:** Direct manipulation (`direct_instant`) evaluates immediately without `Periksa` friction; multi-part checks (`explicit_commit`) lock on wrong with `Coba lagi` and delayed `Kenapa?`.
- [ ] **Zero Spoilers & Clean Copy:** No pre-highlights, no `x1.000`/`/1.000` button cues, no invented terms, no formula/math drill drift.
- [ ] **Minimal Chrome & Calm Verdicts:** Only `Keluar`, title, progress bar in topbar; `Kembali` left of primary CTA from screen 2; Warm Amber wrong verdicts (no red, no `✓`/`✕`, no diagonal hatching, no `·`).
- [ ] **Varied Compact Summary Card:** `max-width: 560px`, official concept title, bespoke editorial SVG composition (not cloned `left -> arrow -> right`), 1-line rule, 1-sentence tie-in, zero status badges or external links.
- [ ] **Performance & Motion:** GPU-only properties, `tabular-nums`, `prefers-reduced-motion` 150ms fade, `>= 44x44px` hit targets.

## Gotchas

- **Legacy Bias Loop:** Reading `docs/content/` drafts or copying prior `langkah-*.tsx` flows clones stale mechanics and ambiguous questions.
- **Wrong-Mode Friction:** Adding a `Periksa` + bounce-back cycle to drag-and-drop card sorting turns an intuitive toy into a clunky form.
- **Ambiguous Typo Questions:** Asking "Is the recipient still the same?" without clarifying "based only on the typo'd table the leader sees" confuses reality with misinformed decisions.
- **Template Cloning:** Giving every summary card the same `left box -> arrow -> right box` diagram makes concepts blur together visually.
- **WCAG Contrast Trap on Sky Azure:** Never put white text on `#009FE3` (2.97:1); use `#0073A8` (5.23:1) for white-text CTAs.
