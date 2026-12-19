# Interface review: Langkah 1.3 "Satu nama untuk satu wilayah" (2026-12-19)

## Scope and coverage

- **Scope:** `/belajar/kelas-1/langkah-3`, all five screens (Kasus, Coba with six main names and three health names, Lihat, Namai, Simpan), as built in L-29 and as it stands on `main` (R-01 worktree). Files: `src/components/langkah/langkah-1-3.tsx`, `langkah-1-3.css`, `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `result-slot.tsx`, `use-drop-targets.ts`, `finish-card.tsx`, `src/domain/learning/kelas-1-3.ts`, `docs/content/kelas-1/langkah-3.md`.
- **Stack:** Next.js 16 App Router, React, plain CSS with tokens in `src/app/globals.css`, Motion for drag and the chart's layout animation.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md`.
- **Evidence:** screenshots and ARIA snapshot of the run of 2026-12-19 (`.verify-runs/2026-12-19T02-26-40-354Z/langkah-1-3-desktop`, `2026-12-19T02-28-14-033Z/langkah-1-3-mobile`), plus the code. Full-page captures show the sticky header mid-page; not a finding.
- **Boundary:** read-only review without a browser. Not verified: keyboard walk, focus ring, `prefers-reduced-motion` (the finding on the chart rests on code), 200% zoom, 320px width, screen reader output, the bar merge in motion (the mid-slide overlap of "Sangir" and "Sungai Pagu" in `07-lihat-right.png` is a capture of the animation, not a finding).
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion (through `better-interface`), and emil-design-eng.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Code buttons, `aria-disabled`, ResultSlot, reduced-motion gate on the chart | 2 findings |
| Layout | Kasus, Coba and Lihat boards at both viewports, `order` rules | 1 LOW, 1 LOW |
| Writing | `kelas-1-3.ts`, Kasus instruction, wrong reasons | 2 findings |
| Typography | Type tokens, quotes | 2 LOW |
| Colors | 6 pairs measured (below) | 1 finding |
| UI | `lk-choice` states, repeated "Angka contoh" | 1 finding, 1 LOW |
| Motion | `motion.li layout`, bar transition, reduced-motion | 1 finding, 1 LOW |

## Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | Motion, Accessibility | `langkah-1-3.tsx:106`; no `MotionConfig`, no `useReducedMotion` in this file | `<motion.li layout="position" transition={{ duration: 0.4 ... }}>` on every chart row | Wrap the player in `<MotionConfig reducedMotion="user">` (once, in `langkah-frame.tsx`) or pass `layout={reduce ? false : "position"}` | When Lihat merges the three Sangir rows the rows slide for 400ms on the main thread, and Motion layout animations do not follow `prefers-reduced-motion` by themselves. The CSS gate at `langkah-1-3.css:75-77` covers only the bar width. Already in the Inbox (L-29 note). Under `better-interface` rules this is an escalation trigger; ranked MEDIUM here only because the ticket scale reserves HIGH for a wrong outcome, a blocked task, or a WCAG A failure. |
| MEDIUM | Writing | `src/domain/learning/kelas-1-3.ts:81-116`, `:130-144` (used at `langkah-1-3.tsx:252`) | One `line` serves right and wrong picks and starts with the right code: "Sangir adalah 13.11.01. Kalau kodenya lain, ..." | For a wrong pick show a line about the wrong pick ("Kode itu milik Sangir Jujuan, kecamatan lain."), keep the current line for a right pick; add a `wrong` map or a `wrongLine(choice)` | `DESIGN.md` section 4: a wrong answer explains the mistake and never reveals the answer. `04-coba-first-wrong.png`: the wrong result tells the learner the code. The item returns once ("Soal ini muncul sekali lagi nanti"), so the returned card is answered from the text, not from recall. Seven options make the reveal matter. |
| MEDIUM | Writing | `kelas-1-3.ts:154` | Lihat wrong "Sangir, 205": "205 baru menjumlah 120 dan 85. Baris SANGIR (40) juga Sangir." | "Itu belum semua tulisan Sangir yang ada di tabel." | The sentence points at the missing row and thereby gives 245 by one addition. Free retries make it a one-tap solution. |
| MEDIUM | Writing | `kelas-1-3.ts:55-56`, `langkah-1-3.tsx:159` | Kasus instruction is three sentences, 4 lines at 1440 and 5 lines at 390: "Grafik ini punya enam batang, dan kabupaten punya tujuh kecamatan. Apakah enam batang ini enam kecamatan yang berbeda?" | Keep the question as the instruction ("Apakah keenam batang ini keenam kecamatan yang berbeda?") and put the counts in a `lk-material` line above the chart, as 1.2 and 1.4 do with `lk12-note` and `lk14-situation` | Checklist: "Is the instruction one short sentence?". Owner copy, so the card needs a decision; the split keeps every word. |
| MEDIUM | Colors | `langkah-1-3.css:54` | `tr[data-current] > * { background: color-mix(in srgb, var(--brand-orange) 26%, white) }` | `background: var(--wash-sky)` with the existing bold | `DESIGN.md` section 5: `--brand-orange` is illustration only; the current state uses the one accent. Also `langkah-1-2.css:38` and `langkah-1-4.css:45`. Ink on the tint is 11.21:1. |
| MEDIUM | Accessibility, UI | `langkah.css:516-526`, `langkah-1-3.tsx:171`, `:237`, `:305` | Right is a green border and fill, wrong is a red border only (danger against ink border 2.56:1) | Add `::before` glyphs "\2713" and "\2715" to `.lk-choice[data-state]` | Color is the only cue on the button (`04-coba-first-wrong.png`, `07-lihat-right.png`); the result line carries an icon. One shared fix. |
| MEDIUM | Accessibility, UI | `result-slot.tsx:11-13`, `answer-result.tsx:13-17` | The slot scrolls into view only when `signal` changes; "Kenapa?" grows the text in place | `AnswerResult` scrolls its own root into view when `open` turns true; `scroll-margin-bottom: 104px` on `.lk-feedback` | On a phone the Coba result sits above a long sheet and the dock covers the bottom; a 3-line reason can end under it. In the Inbox (L-30 note). Not verified live. |
| LOW | Layout | `langkah-1-3.css:8-9`, `langkah.css:569-571` | Kasus puts chart, choices and the 112px result slot first and the table last (`order: 9`); before the answer the slot is a 130px hole between the choices and the table (`01-kasus.png`, y=560 to 690) | Keep the order, and either let the table sit under the choices and the result below it, or drop the Kasus table (its six labels and counts are already the chart rows) | Checklist "balance". The table adds only the total 555, which Lihat shows again. |
| LOW | UI | `langkah-1-3.tsx:93`, `:116` | `<SampleNote />` is inside both `Sheet` and `Chart`, so Kasus and Lihat print "Angka contoh" twice (`07-lihat-right.png`) | One note per screen, after the last table or chart, as 1.1 and 1.2 do | A footnote repeated within one view reads as noise. |
| LOW | Motion | `langkah-1-3.css:73` | `transition: width 500ms` on `.lk13-bar` | `scaleX` with `transform-origin: left` (as `langkah-1-1.css:70-81`), 200 to 300ms | Layout property, longer than the 300ms guideline. Same in `langkah-1-2.css:57`. |
| LOW | Typography | `kelas-1-3.ts:60`, `:88` | `'Sangir'`, `'Kec.'` in straight single quotes | Curly quotes | Rendered text. |
| LOW | Typography | `langkah-1-3.css:55-58` | Phone table font `calc(var(--lk-fs-body) - 1px)` = 15px | Drop the rule | Fifth size beside the four in `DESIGN.md` section 6. Same rule in 1.1, 1.2, 1.4. |
| LOW | Layout | `langkah-1-3.tsx:349` | `wide={allNamed}`: the stage grows from 640px to 1040px on the summary | Always `wide` (as 1.4) or keep 640px | One screen, two widths. |
| LOW | Writing | `langkah-1-3.tsx:315`, `:412` | Lihat right and Namai right show text only, no "Kenapa?" | `AnswerResult` with a reason where one exists | Checklist: right answers offer "Kenapa?". Same LOW as the 0.1 review. |
| LOW | UI | Duplication (below) | Table, chart and Namai rules copied from 1.1 and 1.2 | A shared block | `DESIGN.md`: a Langkah's CSS holds layout only. |

## Duplicated layout code that should be a shared block

Same declarations, only the prefix changes (verified):
- **Table:** `langkah-1-3.css:22-53` = `langkah-1-1.css:9-41` = `langkah-1-2.css:8-37` = `langkah-1-4.css:17-44`; phone rule `1-3.css:55-58` = the other three.
- **Bar chart:** `langkah-1-3.css:60-80` = `langkah-1-1.css:63-84` = `langkah-1-2.css:44-71`; component `langkah-1-3.tsx:99-119` = `langkah-1-1.tsx:137-155` = `langkah-1-2.tsx:85-105`.
- **Namai:** CSS `langkah-1-3.css:113-149`; screen `langkah-1-3.tsx:330-419` and the same block in 1.1, 1.2, 1.4 (`whileDrag={{ boxShadow: "0 8px 0 #0d2b45" }}` literal four times; use `var(--ink)`).
- **Mobile reordering solved twice, differently:** `.lk13-late { order: 9 }` (`langkah-1-3.css:5-9`) and `.lk14-late` (`langkah-1-4.css:7-10`) put the sheet last so the choices stay under the question; 1.1 and 1.2 did not (HIGH in their reports). One `lk-board` rule in `langkah.css` would give all four the same order.
- **Simpan screen** and `"Belum tepat. Soal ini muncul sekali lagi nanti."` (`langkah-1-3.tsx:251`) in all four.

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Layout animation on every chart row, no reduced-motion handling | `MotionConfig reducedMotion="user"` | Movement belongs under the user's preference; the bar width already respects it. |
| "Angka contoh" twice on one view | Once | Fewer repeated words on a screen the learner reads in seconds. |
| Result slot as an empty 130px hole in Kasus | Content under the choices | A reserved space should not look like a missing element. |

Already right, keep it: the sheet last on a phone so the codes stay next to the question; the `data-current` row is bold as well as tinted; the Kode column fills as the learner solves rows (the consequence is visible); code buttons are 48px with name and code; `aria-disabled` keeps focus; mid-merge row slide uses `cubic-bezier(0.2, 0, 0, 1)` at 400ms.

## Verification

Passed:
- Read of the code and of 24 screenshots (12 per viewport) and the ARIA snapshot of Simpan.
- Measured from captures: Kasus desktop hole between the choices (y=555) and the table title (y=704); two "Angka contoh" lines in `07-lihat-right.png`.
- Contrast (from tokens): ink on the orange tint 11.21, ink-secondary on `--bg-stage` 6.01, danger on `--danger-soft` 5.13, ok-ink on `--ok-soft` 5.53, danger border against ink border 2.56.
- `result.json` of both runs: `ok: true`, no console or page errors. Journeys pass at 1440x900 because they scroll; in this Langkah Kasus (about 1110px tall, choices at y=505 to 550), Coba and Lihat fit with the choices in view.

Not verified: see Boundary.

## Verdict

`Fix first`: no HIGH. Seven MEDIUM findings, two of them (colour-only states, result scroll) in shared blocks. All seven domains were inspected from source and screenshots; live interaction was not.
