# DESIGN: Langkah player

Last updated: 2026-12-18. Scope: the Langkah player (`src/components/langkah/`). Tokens live in `src/app/globals.css`; content rules in `docs/content/README.md` ("Screen pattern"). Each rule names where it comes from, so it is not taste.

## Sources
- Lesson apps observed: Duolingo and Brilliant. Both put a large instruction on top, the exercise in the middle, one primary button in a bottom bar, and turn that bar into a colored feedback panel after an answer (green right, red wrong) with "Continue". The mascot speaks at the start and reacts to answers. ([usabilitygeek case study](https://medium.com/usabilitygeek/ux-case-study-duolingo-ade986ec7450), [Pratt design critique](https://ixd.prattsi.org/2021/09/design-critique-duolingo-web-app/), [Duolingo blog](https://blog.duolingo.com/explain-my-answer-now-free), [ustwo on Brilliant](https://ustwo.com/work/brilliant))
- Color budget: the 60-30-10 heuristic, read as visual weight: neutrals about 60%, ink (text, borders) about 30%, one accent about 10%, kept for the primary action and the current state. ([freeCodeCamp](https://www.freecodecamp.org/news/the-60-30-10-rule-in-design/), [UX Planet](https://uxplanet.org/the-60-30-10-rule-a-simple-way-to-creating-catchy-user-interfaces-e9e2cf957213))
- UX critique and `better-interface` review of 2026-12-18 (`.impeccable/critique/`, HANDOFF).

## 1. Screen anatomy (top to bottom, in reading order)
1. **Header:** Keluar, Langkah name, five rhythm segments. Nothing else.
2. **Instruction:** the first thing read. A heading at the top of the stage (`--lk-fs-task`, 21px phone, 26px desktop, bold), Pandu's face beside it. One short imperative sentence that names the action ("Seret kartu ke kotak yang pas."), or the Kasus question. This is where Duolingo and Brilliant put the instruction, with the heaviest weight after the material itself.
3. **Exercise:** the object of the task first (the card to sort, the need to read), then where it goes or what to pick, closest to the thumb.
4. **Dock:** fixed at the bottom. Kembali and the primary button only; the primary button is always visible and disabled until it can be used. On Simpan the primary button saves, then becomes the link to the next Langkah (`useFinishLangkah` with `FinishSummary`; 0.2 and 0.3 keep `FinishCard`, with the button in the stage, until they are rebuilt). When a pressed primary button turns disabled (the next item is on screen), keyboard focus moves to the instruction heading.

The whole stage (instruction and exercise) is centered in the space between header and dock, so a short task never leaves an empty bottom half.

## Signifiers (a look means one behavior, in every Langkah)
| Role | Look | Means |
|---|---|---|
| Material to read | flat, soft background, no shadow | information |
| Object to move | white card lifted by a deep hard shadow, slight tilt, grip bar on top, grab cursor | pick me up |
| Destination (the target) | the largest element: recessed tinted container with a solid ink edge, big icon and name; lights up blue when the object is over it or as help | put it here |
| Choice | button shape with hard shadow, sinks on press | tap me |
| Input | white field with a solid border and caret | type here |
| Result | dock tint and Pandu's face | what my action did |

## 2. Stage width and balance
- One column, max width **640px**, for one-object tasks (a card, a question, a set of choices).
- Two columns, max width **1040px**, only when two objects are compared or worked side by side (0.2 register and recap, 0.1 Lihat). Each column is centered on its content.
- Controls are sized to their content and grouped, never stretched to the full stage width on desktop. Choice buttons sit in a row or a 2x2 grid with a max width of 520px.
- Group spacing: 8px inside a group, 24px between groups (twice or more, `better-layout`).
- Empty containers are not drawn. A tray or recap that has nothing yet shows its label and an outline at its final size, not a tall empty box.

## 3. Pandu
- **Faces carry meaning:** `pointing.webp` for a task or a hint, `thinking.webp` after a wrong answer, `stop.webp` is not used in the player.
- **Instruction:** 44px face on phone, 56px on desktop, beside the heading. **Dock:** the face appears only with feedback.
- **Intro overlay:** only when Kasus and Coba start, on the first visit (not again after Kembali). It is a full-screen layer, not a card: the page stays visible through a light, blurred veil (stage color at 72% opacity, 6px blur). Pandu at 160px (phone 120px) with the line beside him on desktop, under him on phone, at display-adjacent size (24px desktop, 20px phone). One "Mulai" button sits where the dock's primary button is, so the hand does not move. Tapping anywhere outside the button also closes it.

## 4. Feedback
Sources: Brilliant treats a wrong answer as a clue to the learner's thinking and keeps explanations available even after a right answer; a highlighted "try again" raised persistence by 9% (CMU, 2026); hints work best on demand and aimed at the specific mistake ([Brilliant](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/), [CMU](https://www.cmu.edu/news/stories/archives/2026/may/design-tweaks-that-keep-students-learning), [feedback patterns](https://www.academia.edu/80046941/Feedback_Design_Patterns_for_Math_Online_Learning_Systems)).
- **Where:** the result closes the learning area: under the targets (trays, choices), never between the object and its target, and never beside an item it is not about.
- **Wrong:** the object slides back; "Belum tepat. Coba lagi." with "Kenapa?", which explains the mistake in thinking (why that choice looks right but is not). The answer is never revealed or highlighted: the learner learns from the mistake, not from escalating clues.
- **Right:** a moved object disappears into its target (its space stays empty, nothing jumps); a chosen option turns green. "Tepat!" with "Kenapa?", which opens the one-line reason. The next item waits for a "next" button ("Kartu berikutnya", "Berikutnya"), so there is time to read.
- **Right after a miss, with only two options:** the item comes back once at the end of the series ("Kartu ini muncul lagi nanti, untuk memastikan."), because a second try between two options proves little (`src/domain/learning/sort-step.ts`).
- Typed cells (0.2 recap, bansos): feedback stays under the cell, because the learner's eyes are on the cell they typed in.
- The dock tint is never the only cue: an icon (check, cross) and the words say right or wrong.

## Writing
Everyday, polite Indonesian a staff member would say out loud: short sentences, concrete words ("dihitung", "satu per satu"), no stiff constructions. The instruction is one imperative or one question. Clues and reasons are one sentence each.

## 5. Color roles (60-30-10)
| Role | Token | Where |
|---|---|---|
| Neutral, about 60% | `--bg-stage` page, `--white` surfaces | stage, cards, trays, tables |
| Ink, about 30% | `--ink`, `--ink-secondary`, `--border-ink` | text, borders, hard shadows |
| Accent, about 10% | `--brand-blue` | the primary button, the selected or current state, focus |
| Feedback | `--ok-*`, `--danger*`, `--warn-*` | dock tint and cell feedback only |
| Illustration only | `--brand-orange`, `--brand-sky`, `--accent-yellow`, `--brand-green` | inside illustrations and charts, never on UI chrome |
| Brand moment | `--accent-yellow` | the takeaway card at the end of a Langkah |

Rules: one accent per view; no colored tag or chip backgrounds; a summary tile in a lesson is white with ink, the number carries the weight, not a yellow fill.

## Building a new Langkah
Start from the Langkah's learning target, not from another Langkah's screens. Each Langkah teaches something different, so its mechanism, visual and target differ; only the principles and the building blocks below are shared.

1. **Write the screen table first** (one row per screen: instruction, object, target, how the result shows, what the learner must recall). The owner approves the table before code.
2. **Build from the shared blocks**, never restyle them in a Langkah's CSS (a Langkah's CSS holds layout only):
   - `LangkahFrame`: header, centered stage (`wide` for two columns), instruction heading with Pandu, dock with Kembali and the primary action (`disabled` until usable).
   - Role classes in `langkah.css`: `.lk-material` (read), `.lk-object` (drag; add `is-dragging` and `onPointerDown={markGrabPoint}`), `.lk-choice` (tap; `data-state="right" | "wrong"`), `.lk-target` and `.lk-blank` (drop; `data-over`), `.lk-result-slot` (reserved result area; give it `role="status"`, it is the live region, so the result inside carries no role).
   - `useDropTargets` (any object onto any named targets, by overlap) and `AnswerResult` (verdict plus "Kenapa?" reason, placed in a `.lk-result-slot`).
   - A control that is answered but stays on screen (a tray while the result waits, a picked choice, a named pill) uses `aria-disabled`, not `disabled`, and its handler ignores it, so keyboard focus is not lost.
3. **Run the checklist** on every screen, at `1440x900` and `390x844`, with real interaction (a real mouse drag, real taps), before showing it.

## Screen checklist (yes or no; one "no" sends the screen back)
Reading order and weight
- Is the instruction one short sentence at the top, and the first thing read?
- Is the question or the target the largest element, and the options smaller than it?
- Does every element on screen belong to the current item (nothing left over from the previous one)?
- Are there no eyebrows (no tags, no counters above content)?

Roles
- Does each element look like what it does (material, object, choice, target), and is everything that looks tappable tappable?
- Is there only one element per meaning (no image plus a button for the same choice)?

Interaction
- Does every drag have a tap alternative, and does a drop near the target still count?
- Does a wrong move return calmly (no shaking, no alarm)?
- Does the result sit at the bottom of the learning area, in a reserved slot, so nothing jumps?
- Does the screen wait for a "next" button after each answer, so there is time to read?

Learning
- Does a wrong answer say only "Belum tepat. Coba lagi." with "Kenapa?" explaining the mistake in thinking, without revealing or highlighting the answer?
- Does a right answer offer "Kenapa?" with the reason?
- Is the key idea of the Langkah recalled by the learner (filled, named, predicted), not only read?
- Is every term and definition in the source's wording, and every sentence everyday polite Indonesian?

Balance
- Is the stage balanced on desktop and on a phone, with no empty half and nothing stretched to full width?

## No eyebrows
No small labels above content: no stage tags ("KASUS", "COBA"), no counters ("Sisa 6 kartu", "Kebutuhan 1 dari 4"). Context that matters goes into the instruction sentence. Footnotes required by the content rules ("Angka contoh") are not eyebrows.

## 6. Type
Four sizes (`--lk-fs-meta` 14, `--lk-fs-body` 16, `--lk-fs-key` 18/20, `--lk-fs-display` 28/32), Poppins body, Anton display for terms and big numbers only.

## 7. Motion
Overlay veil and content fade in over 300ms with `cubic-bezier(0.2, 0, 0, 1)`, out over 150ms; the dock tint changes with a 150ms color transition. Movement and blur only under `prefers-reduced-motion: no-preference`.

## 8. Illustrations
Ink style: navy outline, flat fills from the illustration roles above, hard offset shadow, few details. Files in `public/illustrations/`; drafts and the generator output in `references/asset-drafts/`. Charts are drawn from data in the same style.
