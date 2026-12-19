# Interface review: Langkah 0.2 "Mengolah data jadi statistik" (R-01, 2026-12-19)

## Scope and coverage

- **Scope:** `/belajar/kelas-0/langkah-2`, all five screens (Kasus, Coba with the typed recap, Lihat, Coba with the bansos list, Simpan), as built on `main` after L-30. Files: `src/components/langkah/langkah-0-2.tsx`, `langkah-0-2.css`, shared blocks `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `finish-card.tsx`, content in `src/domain/learning/kelas-0.ts` and `docs/content/kelas-0/langkah-2.md`.
- **Evidence:** the code, and the screenshots and ARIA snapshot of the 2026-12-19 run (`.verify-runs/2026-12-19T02-25-35-564Z/langkah-0-2-desktop`, `2026-12-19T02-27-16-122Z/langkah-0-2-mobile`, 12 captures each: Kasus, Coba wrong and right, total, Lihat predict, wrong and month, bansos wrong and right, Simpan, saved). Contrast from tokens.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md`, `docs/content/README.md` (the "Angka contoh under every table" rule).
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion through `better-interface`, plus `emil-design-eng`.
- **Boundary:** read-only; no browser or dev server. Full-page screenshots show the sticky header mid-page, which is a capture artifact. Page heights come from the screenshots (390px wide: Kasus about 940px, Coba total about 1061px).

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Shared choice state, typed cells (`AnswerInput`), table names, focus handling, result slot | 1 HIGH, 2 LOW |
| Layout | Both viewports, recap column widths, result position on a phone, counter row | 1 MEDIUM, 2 LOW |
| Writing | All strings and the content file | Clear |
| Typography | Table text sizes, display number | 1 LOW |
| Colors | Computed pairs | Clear |
| UI | Table and caption markup, SampleNote use | 1 MEDIUM |
| Motion | Row counter, bars | 2 LOW |

## Findings

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Accessibility | `langkah.css:516-525` (shared `.lk-choice[data-state]`); used here at `langkah-0-2.tsx:353` (Lihat choices) | A wrong pick differs from an untouched choice by hue only (border and shadow `--danger` vs `--ink`, 2.56:1); a right pick is a pale green fill with no glyph. | Shared fix, one edit: `.lk-choice[data-state] { position: relative; }`, wrong gets `background: var(--danger-soft)` and `::after { content: "\2715" }`, right gets `::after { content: "\2713" }`, placed `inset-block-start: 6px; inset-inline-end: 10px`, `font-size: var(--lk-fs-meta)`. | WCAG 1.4.1 (A), state by color alone; DESIGN.md section 4 "never the only cue". Same row in 0.1, 0.3, 0.4, 1.x. |
| 2 | MEDIUM | UI | `langkah-0-2.tsx:217` (Kasus), `:345` (`{month ? <SampleNote /> : null}`) | Screen 1 shows the register with no "Angka contoh" (confirmed in `01-kasus.png`); screen 3 shows the recap numbers without it until the month view. Screens 2 and 4 do show it. | Put `<SampleNote />` inside `Register` (so every register carries it) and render it unconditionally on screen 3. | `docs/content/README.md:12`: 'The UI shows "Angka contoh" under every table.' Invented figures on screen read as real. |
| 3 | MEDIUM | Layout | `langkah-0-2.tsx:225`, `:303`, `:361`, `:414` (plain `div.lk-result-slot`) | Result slots are plain divs, never scrolled into view. At 390px the Kasus page is about 940px and the Coba page about 1061px: the Kasus hint sits at y=740 to 810, under the sticky dock (dock top about 770), so "Tebakanmu ... Kita buktikan dari buku." is cut (`01-kasus.png`); the long Coba total result sits below the dock on `04-coba-total.png`. | Replace the four divs with `<ResultSlot signal={...}>` (as `langkah-0-4.tsx:161`), signal = result counter or `null`. | DESIGN.md checklist: the result "closes the learning area". `result-slot.tsx` exists for exactly this and is used in 0.4 and 1.x, not in 0.1 to 0.3. Geometry from screenshots, not a live scroll. |
| 4 | LOW | Layout | `langkah-0-2.css:67-69` | `.lk02-col-name { width: 38% }`: "Sangir Balai Janggo" and "Sangir Batang Hari" wrap to two lines inside a 52px row at 1440 (`02-coba-wrong.png`), touching the row borders. | `width: 44%` on desktop (keep 38% on phone) or `min-width: 11em`. | Cramped two-line cells beside a one-line row. |
| 5 | LOW | Layout | `langkah-0-2.tsx:404-412` | The bansos input sits right under "Angka contoh" with no label of its own; the question lives only in Pandu's line. | Give the field a visible label ("Penerima dari Sangir") or a gap of 16px between the note and the field. | The footnote reads as the field's label. |
| 6 | LOW | Accessibility | `langkah-0-2.tsx:83-101` (`AnswerInput`) | After a wrong count the cell looks the same and has no `aria-invalid`. | `aria-invalid={wrong || undefined}` for the active cell when the last result is wrong. | The result is far from the cell on a phone; the cell should carry its own state. |
| 7 | LOW | Accessibility | `langkah-0-2.tsx:48-49`, `:386-387` | Table titles are `<h2 className="lk02-h">` next to the task `h2`, and the register table has no name. | `<caption className="lk02-h">` inside each `<table>`. | One heading per task; table gets an accessible name. |
| 8 | LOW | Typography | `langkah-0-2.css:56` | `font-size: calc(var(--lk-fs-body) - 1px)` on phone (15px) | `var(--lk-fs-meta)` (14px) or keep 16px | A fifth size; DESIGN.md section 6 allows four. |
| 9 | LOW | Motion | `langkah-0-2.tsx:145-153`, `langkah-0-2.css:168-172` | The row counter runs `setBookRows` every frame for 1.2s and re-renders the whole Langkah; the number grows from 1 to 3 digits in a centered row, so the row jitters sideways. | Give `.lk02-book-num` `display: inline-block; min-width: 3ch;`; optionally drive the text through a motion value instead of state. | Layout shift while counting; per-frame state is avoidable. |
| 10 | LOW | Motion | `langkah-0-2.css:139-141` | `.lk02-bar { transition: inline-size 320ms ... }` animates a layout property. | `transform: scaleX(var(--r))` with `transform-origin: left` (keep the border by drawing it on the track) | Emil: animate transform and opacity only. Small element, low impact. |

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Result under the dock on phone (finding 3) | `ResultSlot` scroll | The learner's eyes are on the cell or choice; the answer must arrive where they look. |
| Choice state by hue (finding 1) | Tint plus glyph | Press feedback must read without color. |

Already right, keep it: typed cells open one at a time and wait for "Berikutnya" (nothing jumps), focus moves to the next input (`pendingFocus`), Enter submits, `inputMode="numeric"`, bars grow only for counts the learner typed, Lihat asks for a prediction before the 412-row animation, the count-up is skipped under reduced motion.

## Verification

Passed (from the evidence, not a live browser):
- 24 screenshots at both viewports read; no horizontal overflow, the register and recap fit at 390px.
- ARIA snapshot of Simpan matches the shared structure.
- Contrast from tokens: ink-secondary on bg-stage 6.01, ok-ink on ok-soft 5.53, danger on danger-soft 5.13, danger vs ink (choice state) 2.56.

Not verified (no live browser):
- Real scroll position on a phone after a result, virtual keyboard overlap on the typed cell, screen reader output for the typed cells, reduced-motion, 200% zoom, the count-up feel.

## Verdict

`Block`: one HIGH (shared hue-only choice state). Two MEDIUM (missing "Angka contoh", results under the dock on a phone). Seven LOW.
