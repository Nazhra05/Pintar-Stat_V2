# DESIGN: Langkah player

Last updated: 2026-12-22. Scope: **strictly the Langkah player** (`src/components/langkah/`, built on `IlaShell` and `IlaSummaryCard`). For App Shell pages (`/beranda`, `/belajar`, `/belajar/[kelas]`, `/profil`, `/pustaka`, `/peringkat`), see `DESIGN-APP.md` so player interaction grammar does not leak into the rest of the application. Tokens live in `src/app/globals.css` and `src/components/langkah/ila/ila-shell.css`; content rules in `docs/content/README.md` ("Screen pattern"). Each rule names where it comes from, so it is not taste.

## Sources
- Lesson apps observed: Duolingo and Brilliant. Both put a large instruction on top, the interactive exercise in the middle on an open stage, one primary button in a bottom dock, and turn that dock into a colored feedback panel after an answer with immediate explanation or "Kenapa?". ([usabilitygeek case study](https://medium.com/usabilitygeek/ux-case-study-duolingo-ade986ec7450), [Pratt design critique](https://ixd.prattsi.org/2021/09/design-critique-duolingo-web-app/), [Duolingo blog](https://blog.duolingo.com/explain-my-answer-now-free), [ustwo on Brilliant](https://ustwo.com/work/brilliant))
- Color budget: the 60-30-10 heuristic, read as visual weight: neutral canvas and surfaces about 60-75%, ink (primarily **typography and 2.5D illustration linework**, not borders wrapping every block) about 20-30%, one accent (`#009FE3` / `#0073A8`) about 10% for primary actions and active state. ([freeCodeCamp](https://www.freecodecamp.org/news/the-60-30-10-rule-in-design/), [UX Planet](https://uxplanet.org/the-60-30-10-rule-a-simple-way-to-creating-catchy-user-interfaces-e9e2cf957213))
- Sky Azure Cognitive Color System (`.claude/skills/interactive-learning-architect/references/color-palette-system.md`).
- Subtractive Open-Canvas audit of 2026-12-22.

## Subtractive & Borderless by Default (3-Level Surface Hierarchy)
Every screen inside the Langkah player starts borderless on `#F7FAFC`. Add a surface or border only when it clarifies interaction or represents a real-world artifact:

| Level | Look | Use exclusively for |
|---|---|---|
| **Level 0 (Open Canvas)** | No box, no border, no shadow directly on `#F7FAFC`. Group by Law of Proximity (`24px-48px` whitespace), alignment, and type scale. | Instructions, reading text, subprompts, step icons, diagrams, charts, simulations, passive explanations. |
| **Level 1 (Hairline / Soft Zone)** | `1px solid #DCE5EE` divider or flat `#FFFFFF` / `#EEF3F8` fill with zero shadow. | Real-world data artifacts (tables, ledger slices, forms, registers), inset trays, row dividers. |
| **Level 2 (Tactile Interactive Surface)** | Crisp `#0E1A2B` or tinted interactive border + tactile bottom lip / offset shadow. | Primary CTAs, `.ila-choice-card`, draggable items, selectable cells, or at most **1 Active Focus / Summary tile** (`IlaSummaryCard`) per viewport. |

Rules:
- **Zero box-in-a-box:** never place a bordered/tinted icon box inside a bordered tile inside another framed stage.
- **On-demand detail:** supporting hints, extra references, and explanations stay hidden behind a trigger (`Kenapa?`) or appear calmly in the dock after an action. The reason of a right answer is the exception: `IlaShell` shows it by itself once the screen is solved.

## 1. Screen anatomy (top to bottom, in reading order)
1. **Header (`IlaShell` topbar):** Keluar, Langkah name, thin progress track and step dots. Nothing else.
2. **Instruction (rebuilt Langkah, D-47):** `instruction` of `IlaShell`, an overlay with the task as one question or order, one or two sentences on how, and "Mulai". The stage then holds only the activity; a fact the learner needs while working stands beside it, not only in the overlay.
   **Langkah not rebuilt yet:** the first thing read. A heading at the top of the stage (`20px-23px`, bold), paired on Screen 1 with a borderless 2.5D step icon (`72px` directly on canvas). One short imperative sentence or question naming the action ("Geser objek ke tempat yang pas.", or the scenario question).
3. **Exercise:** the visual or real-world artifact sits directly on the open stage (~60-70% visual area), followed by the interactive controls closest to the thumb.
4. **Dock:** sticky at the bottom. Kembali and the primary button only; the primary button is always visible and disabled until usable. On completion, the primary button opens the Summary screen (`IlaSummaryCard`), which saves progress via `completeLangkah` and links to the next Langkah.

## Signifiers (a look means one behavior, in every Langkah)
| Role | Look | Means |
|---|---|---|
| Material to read | **borderless directly on the open stage** (`1px` hairline container only for real-world tables, documents, or forms) | information |
| Object to move | white tactile tile lifted by crisp `#0E1A2B` edge and offset lip, slight tilt on drag, grab cursor | pick me up |
| Destination (the target) | recessed `#EBF8FE` zone with dashed `#009FE3` edge; turns solid on hover or drag-over | put it here |
| Choice | tactile button (`.ila-choice-card` / `.ila-choice`) with bottom lip, sinks on press | tap me |
| Direct control | live slider, stepper, or toggle directly modifying the open visual | adjust me |
| Input / selectable cell | white field or cell with crisp border and active focus state | type or pick here |
| Result | dock tint, clear status label, and immediate explanation or `Kenapa?` | what my action did |

## 2. Stage width and balance
- Default column: max width **760px**, for single-object tasks, diagrams, or choice sets.
- Wide column (`wide`): max width **896px**, only when two objects or table and chart are compared side by side.
- Group spacing: `8px-12px` inside a group, `24px-36px` between groups.
- Empty containers are not drawn. A target tray with nothing yet shows a concise prompt at compact height, not a tall empty box.

## 3. Non-Card Learning Primitives
Prefer direct manipulation and visual intuition over wrapping every lesson mechanic in boxes:
- **Open Visual Stage:** SVG diagrams, balance beams, dot plots, timelines, and charts drawn directly on `#F7FAFC` with no decorative outer frame.
- **Direct Controls:** live sliders, steppers, and toggles that update the diagram and numbers immediately.
- **Inline Artifact Manipulation:** tapping or filling cells directly inside a table slice, register, form, or chart artifact.

## 4. Feedback
Sources: Brilliant treats a wrong answer as a clue to the learner's thinking and keeps explanations available even after a right answer; a highlighted "try again" raised persistence by 9% (CMU, 2026); hints work best on demand and aimed at the specific mistake ([Brilliant](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/), [CMU](https://www.cmu.edu/news/stories/archives/2026/may/design-tweaks-that-keep-students-learning), [feedback patterns](https://www.academia.edu/80046941/Feedback_Design_Patterns_for_Math_Online_Learning_Systems)).
- **Where (rebuilt Langkah, D-47):** `resultCard` of `IlaShell`: a card that floats above the button bar with the result, the reason and the official name (`term`), and a frame on the stage around the place it talks about; Kembali left, primary button right. Card and button share one color: amber to try again, blue to go on, no green. Only for screens that are sent with the primary button.
- **Where (Langkah not rebuilt yet):** in the `IlaShell` sticky bottom dock so the stage never jumps and the feedback sits right beside the primary action.
- **Wrong:** the item returns calmly; "Belum tepat." and, from the first mistake, what the chosen option leads to (D-45). Never name or highlight the correct answer on a miss.
- **Right:** the moved item settles in its target or the chosen option turns Emerald mastery tint. "Tepat!" with the reason, which opens by itself. The learner advances via the primary button ("Berikutnya" / "Lanjut") so there is time to read.
- **Right after a miss, with only two options:** the item comes back once at the end of the series ("Item ini muncul lagi nanti, untuk memastikan."), because a second try between two options proves little (`src/domain/learning/practice-queue.ts`).
- **Shared blocks:** `IlaChoiceList` for a choice question, `IlaNumberAnswer` for a number the learner types (`ila-answer.tsx`), `DatakuNotice` on every screen that uses Dataku (`dataku-notice.tsx`). Use them before writing a new one.
- **Focus ring:** only for the keyboard (`data-keyboard`, `keyboard-focus.tsx`, rule in `globals.css`). Without that rule the browser shows it now and then when the app moves the focus. Style a ring per component as usual; do not add rings for the pointer.
- **Nothing widens the page:** `.ila-viewport` cuts off what flies out sideways, because a phone zooms out as soon as the page gets wider.
- The dock tint is never the only cue: words and semantic tone markers always state right, wrong, or info.

## Writing
Everyday, polite Indonesian a staff member would say out loud: short sentences, concrete words ("dihitung", "satu per satu"), no stiff constructions. The instruction is one imperative or one question. Clues and reasons are one sentence each. Avoid repeating "kartu" unless the interaction is genuinely a physical slip or pocket reference item.

## 5. Color roles (60-30-10, Sky Azure `#009FE3`)
| Role | Token | Where |
|---|---|---|
| Neutral (~60-75%) | `--color-canvas` (`#F7FAFC`), `--color-surface` (`#FFFFFF`), `--color-surface-muted` (`#EEF3F8`) | open page canvas, data artifacts, inactive tracks |
| Ink (~20-30%) | `--color-ink-primary` (`#0E1A2B`), `--color-ink-secondary` (`#4A5B70`), `--color-border-subtle` (`#DCE5EE`) | **primarily typography and 2.5D illustration linework**, plus hairline dividers and Level 2 tactile interactive borders |
| Brand Core / Action (~10%) | `--color-brand-core` (`#009FE3`), `--color-brand-action` (`#0073A8`), `--color-brand-deep` (`#005A85`) | `#009FE3` for SVGs, progress bars, active focus; `#0073A8` mandatory for white-text CTAs and links (WCAG AA >= 4.5:1); the Kelas buttons on Beranda and the Kelas page follow `DESIGN-APP.md` instead |
| Delight Accent (micro) | `--color-accent-solid` (`#F59E0B`), `--color-accent-text` (`#B45309`), `--color-accent-soft` (`#FFFBEB`) | diagnostic emphasis, outlier markers, "Aha!" sparks, hints |
| Semantic Feedback only | Mastery `#10B981` (`#047857` / `#ECFDF5`), Diagnostic `#F43F5E` (`#BE123C` / `#FFF1F2`) | right/wrong feedback only, never decorative chrome |

Note: the 30% ink proportion comes from sharp typography and crisp illustration outlines, NOT from drawing dark boxes around every passive section of the page.

## Building a new Langkah
Start from the Langkah's learning target, not from another Langkah's screens. Each Langkah teaches something different, so its mechanism, visual, and target differ; only the principles and shared shell below are shared.

1. **Write the screen table first** (one row per screen: instruction, visual/object, target/control, how the result shows, what the learner must recall).
2. **Build inside the shared shell**, keeping Langkah-specific CSS strictly scoped to layout:
   - `IlaShell` (`src/components/langkah/ila/ila-shell.tsx`): topbar, progress bar and step dots, centered open stage (`wide` for side-by-side comparison), borderless step icon on Screen 1, sticky feedback dock, and `useLessonStepPersistence` (with in-memory fallback).
   - `IlaSummaryCard`: single Level 2 takeaway card on completion with borderless visual art, left-accent rule callout, save error retry, next Langkah link, and replay action.
   - Surface roles in `ila-shell.css`: `.ila-card` (Level 0 open canvas), `.ila-card--inset` (Level 1 flat zone), `.ila-table-wrap` (Level 1 data artifact), `.ila-choice-card` / `.ila-select-cell` / `.ila-cta` (Level 2 tactile interactive controls).
3. **Run the checklist** on every screen at `1440x900` and `390x844` with real interaction before shipping.

## Screen checklist (yes or no; one "no" sends the screen back)
Reading order and weight
- Is the instruction one short sentence at the top, and the first thing read?
- Is the visual stage, artifact, or question clearly larger than the controls?
- Does every element on screen belong to the current item (nothing left over from the previous one)?
- Are there no eyebrows (no tags, no stage pills, no counters above content)?

Open-canvas & roles
- Are reading copy, instructions, and charts borderless directly on `#F7FAFC` with zero unnecessary boxes?
- Is there zero box-in-a-box nesting?
- Does each element look like what it does (material, object, control, target), and is everything that looks tappable tappable?
- Is there only one element per meaning (no image plus a duplicate button for the same choice)?

Interaction
- Does every drag have a tap alternative, and does a drop near the target still count?
- Does a wrong move return calmly (no shaking alarm)?
- Does feedback appear in the sticky dock without layout jump?
- Does the screen wait for "Berikutnya" / "Lanjut" after an answer, so there is time to read?

Learning
- Does a wrong answer explain the thinking mistake without revealing or highlighting the answer?
- Does a right answer offer the concise reason?
- Is the key idea recalled by the learner (filled, named, predicted), not only read?
- Is every term and definition in the source's wording, and every sentence everyday polite Indonesian?

Balance
- Is the stage balanced on desktop (`1440x900`) and phone (`390x844`), with generous whitespace and zero horizontal overflow?

## No eyebrows
No small labels above content: no stage tags ("KASUS", "COBA"), no redundant counters ("Sisa 6 item", "Kebutuhan 1 dari 4"). Context that matters goes into the instruction sentence. Footnotes required by content rules ("Angka contoh") are not eyebrows.

## 6. Type
Poppins body (`14px-16px` copy, `20px-26px` prompts), Anton display reserved for big numbers and display headings where appropriate. Numeric figures always use `font-variant-numeric: tabular-nums`.

## 7. Motion
Transitions use `motion/react` spring presets from `src/domain/learning/ila-motion.ts` wrapped in `<MotionConfig reducedMotion="user">`. Movement and blur degrade cleanly under `prefers-reduced-motion: reduce`.

## 8. Illustrations & Step Icons
Editorial Flat-Vector 2.5D style: crisp `#0E1A2B` ink outline, solid connected 2.5D extrusion, two-tone flat cel-shading (`#009FE3`, `#0073A8`, `#BAE6FD`, `#EBF8FE`, `#FFFFFF`, sparing `#F59E0B` / `#10B981`), 100% transparent background, zero gradients or blur shadows. Langkah icons live in `public/illustrations/langkah/` (section 3 of `DESIGN-APP.md`).
