# Interface review: Langkah 1.1 "Satu sel, satu nilai" (2026-12-19)

## Scope and coverage

- **Scope:** `/belajar/kelas-1/langkah-1`, all five screens (Kasus, Coba beats A to D, Lihat, Namai, Simpan), as built in L-27 and as it stands on `main` (R-01 worktree). Files: `src/components/langkah/langkah-1-1.tsx`, `langkah-1-1.css`, `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `result-slot.tsx`, `use-drop-targets.ts`, `finish-card.tsx`, `src/domain/learning/kelas-1-1.ts`, `docs/content/kelas-1/langkah-1.md`.
- **Stack:** Next.js 16 App Router, React, plain CSS with tokens in `src/app/globals.css`, Motion for drag and the count-up.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md` (screen anatomy, signifiers, feedback, color roles, type, motion, screen checklist).
- **Evidence:** screenshots and ARIA snapshot of the run of 2026-12-19 (`.verify-runs/2026-12-19T02-26-14-252Z/langkah-1-1-desktop` and `2026-12-19T02-27-48-194Z/langkah-1-1-mobile`, 17 files each), plus the code. Full-page captures show the sticky header mid-page; that is a capture artifact, not a finding.
- **Boundary:** read-only review without a browser. Not verified: keyboard walk, focus ring on the table cell buttons, `prefers-reduced-motion`, 200% zoom, 320px width, screen reader output, the drag return spring.
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion (through `better-interface`), and emil-design-eng for interaction feel.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Cell buttons (`aria-pressed`, `aria-label`), `aria-disabled` pattern, ResultSlot, focus hooks in `langkah-frame.tsx`, Simpan ARIA snapshot | 1 finding, 2 LOW |
| Layout | Coba beats A to D, Lihat, Namai at both viewports, measured table height before and after beat A | 2 findings (1 HIGH) |
| Writing | Strings in `langkah-1-1.tsx` and `kelas-1-1.ts` | 1 finding, 2 LOW |
| Typography | Type tokens, table font on a phone, quotes | 2 LOW |
| Colors | 6 pairs measured (below) | Clear, except the state cue counted under Accessibility |
| UI | `lk-choice` states, mini sheet, shared CSS | 1 LOW (duplication) |
| Motion | Bar grow, count-up, drag, reduced-motion gates | 1 LOW |

## Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Layout | `langkah-1-1.tsx:317-327` (frame, not `wide`), `:345` (`lk11-pair` stacked), `:362` (Chart), `:380-396` (beat C choices); `langkah-1-1.css:4-7` | Coba beats A to C stack sheet, then chart, then the note, then the choices in one 640px column | Pass `wide` to the Coba frame for beats A to C (`wide={beat !== TRANSFER_BEAT}`) and give the pair `lk11-pair--side` (rule already exists at `langkah-1-1.css:5-7`, as Lihat uses it) | At 1440x900 beat C is 1310px tall (screenshot `06-coba-c-wrong.png`): the three option cards start at y=897, below the dock (dock top is y=824), with a disabled "Berikutnya" and no cue that anything is below. A learner sees a question, a table and a chart but no way to answer. On 390 wide beat C is about 1550px tall and the options start near y=1000. `DESIGN.md` section 1: the choices belong close to the thumb, right under the question. The journeys pass because they scroll. |
| MEDIUM | Accessibility, UI | `langkah.css:516-526` (`.lk-choice[data-state]`), `langkah-1-1.tsx:94`, `:104-106` (cell state) | Right is a green border plus soft green fill, wrong is only a red border (`--danger` #c81e3a against `--ink` #0d2b45 is 2.56:1); no glyph; the cell buttons expose no right or wrong state to assistive tech | Add a second cue in the shared rule: `.lk-choice[data-state="right"]::before { content: "\2713 " }` and `[data-state="wrong"]::before { content: "\2715 " }`; for a checked cell append `, benar` or `, salah` to the `aria-label` | `DESIGN.md` section 4: color is never the only cue. The result line below does carry an icon and words, which is why this is not HIGH, but after "Periksa" the picked cells (`04-coba-a-wrong.png`) are told apart from each other by hue alone. Shared block: one fix serves all of Kelas 1. |
| MEDIUM | Layout | `langkah-1-1.css:55-56`, `langkah-1-1.tsx:353` | `.lk11-sheet:has(.lk11-cell) th, td { height: 42px }`; when beat A is solved the cells turn into plain text and rows drop to 34px | Keep 42px for the whole of beat A: pass a `tall` prop (or `data-tall`) on the Sheet for `beat === "A"` and key the rule on it instead of `:has` | Measured from `03-coba-a.png` and `07-coba-a-right.png`: the table is 335px tall before and 272px after, so everything under it jumps up 63px at the moment "Tepat!" appears. Checklist: "so nothing jumps". |
| MEDIUM | Writing | `src/domain/learning/kelas-1-1.ts:133` | Lihat wrong "6": "Baris 7 sudah dipecah menjadi dua baris, jadi ada tujuh kecamatan dan tujuh batang." | "Enam kecamatan memang sudah terlihat, tetapi baris 7 tadi memuat dua." (explain the mistake in thinking, do not say the count) | `DESIGN.md` section 4: wrong answers explain the mistake and never reveal the answer. Behind "Kenapa?" the sentence says "tujuh batang", which is the right option. Lihat allows free retries, so one tap solves it. Same pattern in 1.3 and 1.4. |
| MEDIUM | Accessibility, UI | `src/components/langkah/result-slot.tsx:11-13`, `answer-result.tsx:13-17` | The slot scrolls into view only when `signal` changes; "Kenapa?" grows the text in place | In `AnswerResult`, scroll its own root into view with `block: "nearest"` when `open` turns true, and put `scroll-margin-bottom: 104px` on `.lk-feedback` | A 3 to 5 line reason on a phone (beat A, `04-coba-a-wrong.png`) can end under the sticky dock after the tap. Already in the TODO Inbox (L-30 note). Not verified in a browser. |
| LOW | Typography | `kelas-1-1.ts:87`, `:108`, `:113` | `'13' murni angka`, `'13 dan 18'` in straight single quotes | Curly quotes | Rendered text. |
| LOW | Typography | `langkah-1-1.css:58-61` | `font-size: calc(var(--lk-fs-body) - 1px)` on a phone (15px) | Drop the rule; the table fits at 16px with the padding cut | A fifth size beside the four in `DESIGN.md` section 6. Same rule is copied in 1.2, 1.3, 1.4. |
| LOW | Layout | `langkah-1-1.css:44-56` | `.lk11-cell { min-height: 30px }` inside 42px rows | `min-height: 38px` | Row pitch is 42px, so a 38px button still leaves a gap and gives a larger thumb target on a phone (WCAG 2.5.8 passes at 30px; the project uses 44 to 48). |
| LOW | Layout | `langkah-1-1.css:93-95` | `.lk11-mini-row` is `1fr auto`; "Pauh Duo dan Koto Parik Gadang Diateh" with "13 dan 18" wraps to 5 lines in the first card of `06-coba-c-wrong.png` | `grid-template-columns: 1fr` with the value on its own line when the name is long, or `overflow-wrap: normal` | The three cards differ in height by 40px and the wrong one looks the most cramped. |
| LOW | Layout | `langkah-1-1.tsx:476` | `wide={allNamed}`: the stage grows from 640px to 1040px when the summary appears and the task line moves left by 200px (`13-namai-right-drop.png` to `14-namai.png`) | Always `wide`, as 1.4 does, or keep 640px and stack the two term cards | Same role, different width between the steps of one screen. 1.1 to 1.3 flip, 1.4 does not. |
| LOW | Writing | `langkah-1-1.tsx:252` | After a wrong Kasus pick the right choice turns green and gets `data-state="right"` | Mark only the picked choice, as 1.2, 1.3, 1.4 do | One Langkah of the four highlights the answer; the reveal sentence below already says it. |
| LOW | Writing | `langkah-1-1.tsx:541` (and `:448` Lihat) | Namai right and Lihat right show text only, no "Kenapa?" | `AnswerResult` with a reason where one exists | Checklist: "Does a right answer offer Kenapa?". Same LOW as the 0.1 review; the Lihat right sentence already holds the reason, so your call. |
| LOW | Accessibility | `langkah-1-1.tsx:46`, `:81` | Hidden total reads "..." and the row-number column header is an empty `<th>` | `<span aria-label="belum dihitung">...</span>` and `<th scope="col"><span class="lk-sr-only">Baris</span></th>` | A screen reader says "dot dot dot" and an empty column header. Not verified with a screen reader. |
| LOW | Motion | `langkah-1-1.tsx:301-306` | `animate(0, B_TOTAL, ...)` runs the count-up with `setState` every frame and ignores `prefers-reduced-motion` | Skip the `animate` and set the total when `useReducedMotion()` is true, as `langkah-0-2.tsx:114` does | The bars are gated in CSS; the number is not. |
| LOW | UI (deslop) | `langkah-1-1.tsx:48-51`, `langkah-1-1.css:136` | A JSDoc block about the result area sits above `type CellPick`; a dangling comment ends the CSS file | Delete both | Both describe a rule that moved into `ResultSlot` and `langkah.css`. |
| LOW | UI | Duplication (see below) | The sheet, chart and Namai rules are copied into every Langkah's CSS | A shared block | `DESIGN.md` "Building a new Langkah": a Langkah's CSS holds layout only. |

## Duplicated layout code that should be a shared block

Verified line by line (same declarations, only the prefix `lk11-`, `lk12-`, `lk13-`, `lk14-` changes):
- **Table:** `langkah-1-1.css:9-41` = `langkah-1-2.css:8-37` = `langkah-1-3.css:22-53` = `langkah-1-4.css:17-44`, and the phone rule `1-1.css:58-61` = `1-2.css:39-42` = `1-3.css:55-58` = `1-4.css:46-49`. Candidate: `.lk-sheet` in `langkah.css` plus one `Sheet` component.
- **Bar chart:** `langkah-1-1.css:63-84` = `1-2.css:44-71` = `1-3.css:60-80`, and `Chart` in `langkah-1-1.tsx:137-155`, `1-2.tsx:85-105`, `1-3.tsx:99-119`. They also differ for no reason: 1.1 grows bars with `scaleX` (a transform), 1.2 and 1.3 animate `width` for 500ms (a layout property).
- **Namai:** the pill, definition and term-card rules (`1-1.css:98-134`, `1-2.css:77-113`, `1-3.css:113-149`, `1-4.css:69-106`) and the whole screen (`1-1.tsx:457-548`, `1-2.tsx:340-429`, `1-3.tsx:330-419`, `1-4.tsx:462-571`) including the literal `"0 8px 0 #0d2b45"` in `whileDrag` (use `var(--ink)`). Candidate: one `NamaiScreen` taking the definitions.
- **Simpan screen** and the answer line (`"Belum tepat. Soal ini muncul sekali lagi nanti."`) are copied four times.

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Table jumps 63px when beat A is solved | Same row height before and after | A change the learner did not cause pulls the eye off the answer. |
| Count-up and bar grow ignore reduced motion (count-up only) | Gate the count-up | Movement and number changes both belong under the media query. |
| Choices below the fold with a disabled primary button | Side-by-side sheet and chart on desktop | The press target must be reachable without hunting. |

Already right, keep it: press feedback on `.lk-choice` and `.ps-btn`; hover gated by `(hover: hover) and (pointer: fine)`; bars grow with `transform: scaleX` over 400ms `cubic-bezier(0.2, 0, 0, 1)` under `no-preference`; `aria-disabled` keeps keyboard focus on an answered control; `aria-label` on each cell button ("Sangir: 28 sekolah"); result slot reserved so the answer never moves the choices; the drag pill snaps back calmly.

## Verification

Passed:
- Read of all code paths listed above and of 34 screenshots (17 per viewport) and the ARIA snapshot of Simpan (heading structure, buttons, `alert`).
- Measured from screenshots: table 335px (`03-coba-a.png`) vs 272px (`07-coba-a-right.png`); beat C page 1310px at desktop with options at y=897 and dock top y=824; mobile beat C about 1550px.
- Contrast (from tokens): ink on `--wash-sky` 13.18, ink-secondary on `--bg-stage` 6.01, ink-secondary on `--bg-card-muted` 6.21, danger on `--danger-soft` 5.13, ok-ink on `--ok-soft` 5.53, danger border against ink border 2.56 (the finding above).
- `result.json` of both runs: `ok: true`, no console or page errors.

Not verified:
- Anything that needs a live browser (see Boundary).

## Verdict

`Block`: one HIGH finding (beat C options below the fold at 1440x900). All seven domains were inspected from source and screenshots; live interaction was not.
