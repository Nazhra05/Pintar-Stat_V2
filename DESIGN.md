# DESIGN: Langkah player

Last updated: 2026-12-31. Scope: **strictly the Langkah player** (`src/components/langkah/`, built on `IlaShell` and `IlaSummaryCard`). For App Shell pages (`/beranda`, `/belajar`, `/belajar/[kelas]`, `/profil`, `/pustaka`, `/peringkat`), see `DESIGN-APP.md` so player interaction grammar does not leak into the rest of the application. Tokens live in `src/app/globals.css` and `src/components/langkah/ila/ila-shell.css`; how a Langkah is thought out and written in the skill `interactive-learning-architect`. Each rule names where it comes from, so it is not taste.

## Sources
- Lesson apps observed: Duolingo and Brilliant. Both put a large instruction on top, the interactive exercise in the middle on an open stage, one primary button in a bottom dock, and turn that dock into a colored feedback panel after an answer with immediate explanation or "Kenapa?". ([usabilitygeek case study](https://medium.com/usabilitygeek/ux-case-study-duolingo-ade986ec7450), [Pratt design critique](https://ixd.prattsi.org/2021/09/design-critique-duolingo-web-app/), [Duolingo blog](https://blog.duolingo.com/explain-my-answer-now-free), [ustwo on Brilliant](https://ustwo.com/work/brilliant))
- Color budget: the 60-30-10 heuristic, read as visual weight: neutral canvas and surfaces about 60-75%, ink (primarily **typography and 2.5D illustration linework**, not borders wrapping every block) about 20-30%, one accent (`#009FE3` / `#0073A8`) about 10% for primary actions and active state. ([freeCodeCamp](https://www.freecodecamp.org/news/the-60-30-10-rule-in-design/), [UX Planet](https://uxplanet.org/the-60-30-10-rule-a-simple-way-to-creating-catchy-user-interfaces-e9e2cf957213))
- The color tokens are in `src/app/globals.css`, with their contrast values.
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
For the Langkah with the old telling. A Langkah that is new or rebuilt follows "Three moments" below instead.
1. **Header (`IlaShell` topbar):** Keluar, Langkah name, thin progress track and step dots. Nothing else.
2. **Instruction (rebuilt Langkah, D-47):** `instruction` of `IlaShell`, an overlay with the task as one question or order, one or two sentences on how, and "Mulai". The first time these come one after the other, within about a second. The stage then holds only the activity; a fact the learner needs while working stands beside it, not only in the overlay.
   **Langkah not rebuilt yet:** the first thing read. A heading at the top of the stage (`20px-23px`, bold), paired on Screen 1 with a borderless 2.5D step icon (`72px` directly on canvas). One short imperative sentence or question naming the action ("Geser objek ke tempat yang pas.", or the scenario question).
3. **Exercise:** the visual or real-world artifact sits directly on the open stage (~60-70% visual area), followed by the interactive controls closest to the thumb.
4. **Dock:** sticky at the bottom. Kembali and the primary button only; the primary button is always visible and disabled until usable. On completion, the primary button opens the Summary screen (`IlaSummaryCard`), which saves progress via `completeLangkah` and links to the next Langkah.

## Clear before hard (D-65)
In this order, the upper one wins: (1) the aim and what decides are clear before the first try; (2) everything needed to be right can be seen before it; (3) the careless way has a consequence that shows; (4) pressing at random does not get through.

For every text ask what happens when it is missed:
| When it is missed | Where it stands |
|---|---|
| the answer gets wrong | inside the thing that is tapped, as large as its data; never small, grey, or only in "?" |
| nobody knows what to do | one sentence that stays on the stage (`onStage`, at most 12 words): what to weigh or where to look, never what is wrong. It is read without the task, which has closed: it names what it is about and uses the word of the control (ketuk, pilih, isi) |
| nobody knows why | after the action, one sentence at what has changed |
| nothing | removed, or in Pustaka |

- No timer to make people read: long ones annoy, short ones do nothing.
- A button names what it does ("Tanyakan ke Dinas Perikanan", not "Kembalikan").
- Something that is missing must show as an empty place. Nobody notices a word that is not there.
- Tables follow what the app teaches: one row for one thing, one value in a cell, the unit in the head of the column, remarks in their own column. Untidy only when tidying is the task.

## Three moments (D-67; the way for every Langkah from now on, 0.1 and 0.2 so far)
`moments` of `IlaShell` replaces `instruction`, `onStage` and the result card; where this section and another one differ, this one wins for a Langkah that uses it.
- **Told, done, told what came of it.** Never two of them on the screen at once. `opening` is one or two beats, a new case one beat.
- **One line of sight:** title, text, the thing it is about, button, from top to bottom and close together. A thing comes in when it is named (`^` in the text).
- **The button waits for the last word**, about 5 to 10 seconds; a tap shows all of it. This is the exception to "No timer to make people read" above: here something happens while one waits.
- **Who speaks:** the people of the story (`spoken`), otherwise nobody. No guide character.
- **The sound** is switched off in the top bar while the story is told, in the place of "?"; "?" brings the story and with it the button back.
- **An official name** is stamped on the thing it names.
- **The pictures of what is told** come from `story-parts.tsx`: a person, a thing, a small paper, a stamp. A paper shows words one can read, not an empty sheet.
- **The work:** the heading, the thing to work on, and the button once it can be used. No frame around the whole, at most `640px` wide on desktop, what is compared stands side by side also on a phone. What stands below does not move when something above changes.
- **Colors of the result:** blue to go on, amber to try again, for the title, the frame of the text and the button together.
- **Small papers** have a head in light blue, or yellow for the second kind beside it; a board on the wall is dark blue.
- **The work stays in sight** for a moment (`after`) when what has changed on it has to be seen.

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
- **Where (rebuilt Langkah, D-47):** `resultCard` of `IlaShell`: a card that floats above the button bar with the result, the reason and the official name (`term`, with `lead` when "Cara ini namanya" does not fit), and a frame on the stage around the place it talks about; Kembali left, primary button right. Card and button share one color: amber to try again, blue to go on, no green. Only for screens that are sent with the primary button.
- **Where (Langkah not rebuilt yet):** in the `IlaShell` sticky bottom dock so the stage never jumps and the feedback sits right beside the primary action.
- **Wrong:** the item returns calmly; "Belum tepat." and, from the first mistake, what the chosen option leads to (D-45). Never name or highlight the correct answer on a miss.
- **Right:** the moved item settles in its target or the chosen option turns Emerald mastery tint. "Tepat!" with the reason, which opens by itself. The learner advances via the primary button ("Berikutnya" / "Lanjut") so there is time to read.
- **Right after a miss, with only two options:** the item comes back once at the end of the series ("Item ini muncul lagi nanti, untuk memastikan."), because a second try between two options proves little (`src/domain/learning/practice-queue.ts`).
- **Shared blocks:** `IlaChoiceList` for a choice question, `IlaNumberAnswer` for a number the learner types (`ila-answer.tsx`), `DatakuNotice` on every screen that uses Dataku (`dataku-notice.tsx`). Use them before writing a new one.
- **Focus ring:** only for the keyboard (`data-keyboard`, `keyboard-focus.tsx`, rule in `globals.css`). Without that rule the browser shows it now and then when the app moves the focus. Style a ring per component as usual; do not add rings for the pointer.
- **The result on a phone is a sheet (2026-12-26):** it grows out of the button bar, first only with its title, so that the picture is seen; the reason opens by itself after 1.5 seconds and folds with the arrow or a swipe. On a wide screen it stays a card. The bars of a browser take a fifth of a phone: look at a screen at `390x664`, not only at `390x844`.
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
The activity comes from the skill `interactive-learning-architect`: a design card that the owner approves, then the code. This document is about how it looks inside the shared shell:
- `IlaShell` (`src/components/langkah/ila/ila-shell.tsx`): top bar, progress, stage (`wide` for side by side), `instruction`, `resultCard`, `hint` (behind "Beri petunjuk" in the result card from the third wrong try on a screen, never opened by itself; read again through "?"), "?" draws the eye once after the first wrong try on a screen, the calculator behind its icon (`howToCount`, D-48), and `useLessonStepPersistence`.
- `IlaSummaryCard`: one card at the end, with its own picture, the rule, a retry when saving fails, the next Langkah and "Ulangi". It is told in steps the first time: title, one sentence of the rule after the other, the note, and after 2.3 seconds the buttons; a replay shows it at once. With `fill` the rule has gaps (every Langkah, D-60): the learner taps or drags the words in, all are looked at together and all go back when one is wrong, without a word about it; "Beri petunjuk" comes in the card after the third time. Then the names in the picture, the note and "Lanjut" come. Pustaka always shows the whole card. What it says and shows is in `src/components/langkah/cards/card-<K>-<L>.tsx`, because Pustaka shows the same card.
- Surface roles in `ila-shell.css`: `.ila-card` (Level 0), `.ila-card--inset` and `.ila-table-wrap` (Level 1), `.ila-choice-card`, `.ila-select-cell` and `.ila-cta` (Level 2).
- Langkah-specific CSS only for the stage itself.

## Screen checklist (yes or no; one "no" sends the screen back)
Three moments
- Read alone, does each text say who I am, what happened, or what to do?
- Is only one moment on the screen, with text, thing and button below each other without the eye travelling?
- Can somebody who sees a picture alone name it, and can the papers be read?
- After a mistake, does somebody say what it did to them, without the answer?

Reading order and weight
- Is what to do one task, and the first thing read?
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
- Does feedback appear without moving the stage or the buttons?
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
- **Durations (owner, 2026-12-25):** what comes onto the stage (people, vehicles, goods) takes about `560ms`, opening a Langkah and its instruction about `520ms`. What answers a tap (buttons, choices, tags, the result card) stays fast, `110ms` to `420ms`.
- **Sounds (D-57):** the shell plays them for every Langkah, a Langkah adds none of its own: `pick` and `put` for the hand on the stage, `right` and `wrong` with the result, `next` with a new screen, `done` with the summary. The more often one is heard, the softer it is. Nothing may depend on hearing them.

## 8. Illustrations & Step Icons
**On the stage of a Langkah (owner, 2026-12-26):** people, buildings, vehicles and things are finished WebP pictures made in Three.js, between clay and cartoon: soft light with two-step shading, a thin ink outline, large eyes. The app has no Three.js. `Person`, `personSrc` and `sceneSrc` are in `src/components/langkah/ila/pictures.tsx`, the files in `public/illustrations/people/` and `scenes/`. The mood of a person follows what the learner did. All 30 Langkah have them; a new or changed Langkah uses them too and never mixes in flat people or things. Tables, charts, buttons, papers and the icons of Kelas and Langkah stay flat.

**Everywhere else:** Editorial Flat-Vector 2.5D style: crisp `#0E1A2B` ink outline, solid connected 2.5D extrusion, two-tone flat cel-shading (`#009FE3`, `#0073A8`, `#BAE6FD`, `#EBF8FE`, `#FFFFFF`, sparing `#F59E0B` / `#10B981`), 100% transparent background, zero gradients or blur shadows. Langkah icons live in `public/illustrations/langkah/` (section 3 of `DESIGN-APP.md`).
