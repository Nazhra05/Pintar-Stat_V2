# Interface review: Langkah 1.4 "Tidak melapor bukan nol" (2026-12-19)

## Scope and coverage

- **Scope:** `/belajar/kelas-1/langkah-4`, all five screens (Kasus, Coba with four December cases and the health case, Lihat beats 1 and 2, Namai, Simpan), as built in L-30 and as it stands on `main` (R-01 worktree). Files: `src/components/langkah/langkah-1-4.tsx`, `langkah-1-4.css`, `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `result-slot.tsx`, `use-drop-targets.ts`, `finish-card.tsx`, `src/domain/learning/kelas-1-4.ts`, `docs/content/kelas-1/langkah-4.md`.
- **Stack:** Next.js 16 App Router, React, plain CSS with tokens in `src/app/globals.css`, Motion for drag.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md`.
- **Evidence:** screenshots and ARIA snapshot of the run of 2026-12-19 (`.verify-runs/2026-12-19T02-26-52-825Z/langkah-1-4-desktop`, `2026-12-19T02-28-26-409Z/langkah-1-4-mobile`), plus the code. Full-page captures show the sticky header mid-page; not a finding.
- **Boundary:** read-only review without a browser. Not verified: keyboard walk, focus ring, `prefers-reduced-motion`, 200% zoom, 320px width, screen reader output.
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion (through `better-interface`), and emil-design-eng.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Live cells (`dl`), `?` placeholders, `aria-disabled`, ResultSlot | 2 findings, 2 LOW |
| Layout | Kasus, Coba, Lihat at both viewports, option layout, table in Coba | 2 findings, 1 LOW |
| Writing | `kelas-1-4.ts` instruction and wrong reasons | 2 findings |
| Typography | Type tokens, quotes | 2 LOW |
| Colors | 6 pairs measured (below) | 1 finding |
| UI | `lk-choice` states, shared CSS | 1 finding, 1 LOW |
| Motion | No custom motion beyond drag; reduced-motion gates | Clear |

## Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | Layout, Learning | `langkah-1-4.tsx:313-319` (Table), `:269-273` (rows), `:321-337` (choices) | The Coba table has no Catatan column, and the value cells stay empty for every row; "Kosongkan, tulis alasannya di catatan" changes nothing on screen, and right "Ketik 0" fills only a 0 | Pass `showNote` to the Coba `Table` and, when a case is solved with `EMPTY`, set `note: NOTE_UNREPORTED` ("belum lapor") on that row (the same word Lihat uses, `kelas-1-4.ts:20`) | `04-coba-first-wrong.png`: a blank value column over four names looks unloaded, the option talks about a column that is not there, and a right "Kosongkan" leaves nothing behind. Checklist: "the result shows". The consequence of the choice is the point of the Langkah. Inbox (L-30 note) records only the empty cells. |
| MEDIUM | Layout | `langkah-1-4.css:60-62` | `.lk14-choices--stack { flex-direction: column; align-items: stretch }` | Delete `--stack` (use the centered wrap row of `.lk14-choices`) | At 1440 the two options are 640px wide bars (`04-coba-first-wrong.png`). Checklist: "nothing stretched to full width". On a phone the row wraps into the same stacked column, so the rule is only needed on desktop, where it hurts. Deletion, not an addition. |
| MEDIUM | Writing | `src/domain/learning/kelas-1-4.ts:134`, `:143`, `:144` | Lihat wrong reasons show the working: "total 1.880 dibagi 6", "Dengan 190 ha, totalnya bertambah 190", "Totalnya 1.880 ditambah 190" | "Itu rata-rata dengan 0 tadi, dibagi 7. Sekarang yang melapor hanya sebagian." and "Itu total saat 0 masih dihitung." (say which mistake, not the calculation) | `DESIGN.md` section 4: the explanation covers the mistake in thinking and never reveals the answer. The two Lihat beats are predictions; behind "Kenapa?" the next tap is the arithmetic, and free retries make one tap enough. Same pattern in 1.1 and 1.3. |
| MEDIUM | Writing | `kelas-1-4.ts:50-51` | Kasus instruction is three sentences (about 150 characters): "Penyuluh Sangir Batang Hari belum mengirim laporan. Operator mengetik 0 supaya tabelnya penuh. Apakah 0 itu berarti tidak ada sawah yang ditanam?" Three lines at 1440, five at 390 | Ask the question as the instruction and move the story to a `lk-material` card above the table (as `lk14-situation` does in Coba, `langkah-1-4.css:65-67`) | Checklist: "Is the instruction one short sentence?". On a phone the question takes half the first screen (`02-kasus-answered.png` mobile). Owner copy: the card needs a decision; no word is lost. |
| MEDIUM | Colors | `langkah-1-4.css:45` | `tr[data-current] > * { background: color-mix(in srgb, var(--brand-orange) 26%, white) }` | `background: var(--wash-sky)` with the existing bold | `DESIGN.md` section 5: `--brand-orange` is illustration only; the current state uses the one accent. Same rule in `langkah-1-2.css:38` and `langkah-1-3.css:54`. Ink on the tint is 11.21:1. |
| MEDIUM | Accessibility, UI | `langkah.css:516-526`, `langkah-1-4.tsx:232`, `:327`, `:424` | Right is a green border and fill, wrong is a red border only (danger against ink border 2.56:1) | Add `::before` glyphs "\2713" and "\2715" to `.lk-choice[data-state]` | Color is the only cue on the button (`09-lihat-2-right.png`: two red pills, one green pill); the result line carries an icon. One shared fix for Kelas 1. |
| MEDIUM | Accessibility, UI | `result-slot.tsx:11-13`, `answer-result.tsx:13-17` | The slot scrolls into view only when `signal` changes; "Kenapa?" grows the text in place | `AnswerResult` scrolls its own root into view when `open` turns true; `scroll-margin-bottom: 104px` on `.lk-feedback` | Coba (`04-coba-first-wrong.png` mobile) puts the result between the choices and the table; a 4-line reason can reach under the dock after the tap. Named in the Inbox (L-30 note). Not verified live. |
| LOW | Accessibility | `langkah-1-4.tsx:130`, `:122-141` | `<span className="lk14-livenote">` is a direct child of a `<div>` inside `<dl>` | Use a `<dd>` for the note, or fold it into the `Total` value | A `<div>` in a `dl` may hold only `dt` and `dd`; assistive tech may drop the span. |
| LOW | Accessibility | `langkah-1-4.tsx:366`, `:368` | A hidden value shows as `?` | `<span aria-label="belum diketahui">?</span>` | A screen reader says "question mark" for the average or the total. Not verified with a screen reader. |
| LOW | Writing | `kelas-1-4.ts:152` | Lihat beat 2 right is "Tepat!" with no reason; the next line "Dengan 0 tadi, total kurang 190 ha." sits outside the result | Move `LATE_LINE` into the right result's reason so "Kenapa?" opens it | One result, one place. Checklist: right answers offer "Kenapa?". Namai right has none either (`langkah-1-4.tsx:561`). |
| LOW | Typography | `kelas-1-4.ts:87`, `:151` | `'belum tahu'`, `'tidak ada yang tanam'` in straight single quotes | Curly quotes | Rendered text. |
| LOW | Typography | `langkah-1-4.css:46-49` | Phone table font `calc(var(--lk-fs-body) - 1px)` = 15px | Drop the rule | Fifth size beside the four in `DESIGN.md` section 6. Same rule in 1.1, 1.2, 1.3. |
| LOW | Layout | `langkah-1-4.css:12-14`, `08-lihat-2.png` | Lihat beat 2 puts the slip and three small pills in the right column and leaves its lower half empty at 1440 | Center the right column vertically (`align-self: center` on the side) | Checklist "balance". |
| LOW | UI | `langkah-1-4.tsx:7` onward | The file is formatted differently from 1.1 to 1.3 (one prop per line) | Run the project formatter the same way over all four | Review noise only. |
| LOW | UI | Duplication (below) | Table, live cells and Namai rules copied from 1.1 to 1.3 | A shared block | `DESIGN.md`: a Langkah's CSS holds layout only. |

## Duplicated layout code that should be a shared block

Same declarations, only the prefix changes (verified):
- **Table:** `langkah-1-4.css:17-44` = `langkah-1-1.css:9-41` = `langkah-1-2.css:8-37` = `langkah-1-3.css:22-53`; phone rule `1-4.css:46-49` = the other three.
- **Namai:** CSS `langkah-1-4.css:69-106` (plus a `.lk14-namai` wrapper the others lack); screen `langkah-1-4.tsx:462-571` and the same block in 1.1, 1.2, 1.3 (`whileDrag={{ boxShadow: "0 8px 0 #0d2b45" }}` literal four times; use `var(--ink)`). 1.4 is also the only one that is always `wide` on Namai, so the summary screen differs by Langkah.
- **Mobile order:** `.lk14-late` and `.lk14-liveblock` (`langkah-1-4.css:7-10`) repeat the `.lk13-late` idea (`langkah-1-3.css:5-9`); 1.1 and 1.2 lack it.
- **Choices rule:** `langkah-1-4.css:60-62` = `1-1.css:86-87` = `1-2.css:73-74` = `1-3.css:82-83`.
- **Simpan screen** and `"Belum tepat. Soal ini muncul sekali lagi nanti."` (`langkah-1-4.tsx:347`) in all four.

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Empty value column in Coba | Catatan column that fills | The result of a press should land where the eye already is. |
| 640px option bars on desktop | Centered pills | The press target matches its label. |
| Reason shows the sum | Reason names the mistake | The learner does the arithmetic, not the text. |

Already right, keep it: the live cells show what SUM, AVERAGE and COUNT show, with `?` while predicting (the prediction gets a visible blank); the sheet and live cells go below the choices on a phone (`.lk14-late`, `.lk14-liveblock`); `aria-disabled` keeps focus; Kasus wrong uses the hint tone and shows the result right under the choices; no custom animation to review; hover gated by `(hover: hover) and (pointer: fine)`.

## Verification

Passed:
- Read of the code and of 28 screenshots (desktop 14, mobile 14) and the ARIA snapshot of Simpan.
- Measured from captures: Coba option bars span x=400 to 1040 at 1440 (`04-coba-first-wrong.png`); Kasus instruction is 5 lines at 390.
- Arithmetic of the Lihat answers checked against `sheetStats`: 1.880 / 6 = 313,3 and 1.880 + 190 = 2.070.
- Contrast (from tokens): ink on the orange tint 11.21, ink-secondary on `--bg-stage` 6.01, warn-ink on `--warn-soft` measured in the 0.1 review (5.88), danger on `--danger-soft` 5.13, ok-ink on `--ok-soft` 5.53, danger border against ink border 2.56.
- `result.json` of both runs: `ok: true`, no console or page errors.

Not verified: see Boundary.

## Verdict

`Fix first`: no HIGH. Seven MEDIUM findings, two of them (colour-only states, result scroll) in shared blocks. All seven domains were inspected from source and screenshots; live interaction was not.
