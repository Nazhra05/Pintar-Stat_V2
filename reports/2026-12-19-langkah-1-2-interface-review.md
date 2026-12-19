# Interface review: Langkah 1.2 "Satuan yang sama" (2026-12-19)

## Scope and coverage

- **Scope:** `/belajar/kelas-1/langkah-2`, all five screens (Kasus, Coba cases A to C and the health case, Lihat beats 1 and 2, Namai, Simpan), as built in L-28 and as it stands on `main` (R-01 worktree). Files: `src/components/langkah/langkah-1-2.tsx`, `langkah-1-2.css`, `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `result-slot.tsx`, `use-drop-targets.ts`, `finish-card.tsx`, `src/domain/learning/kelas-1-2.ts`, `docs/content/kelas-1/langkah-2.md`.
- **Stack:** Next.js 16 App Router, React, plain CSS with tokens in `src/app/globals.css`, Motion for drag and the total count-up.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md`.
- **Evidence:** screenshots and ARIA snapshot of the run of 2026-12-19 (`.verify-runs/2026-12-19T02-26-27-646Z/langkah-1-2-desktop`, `2026-12-19T02-28-01-216Z/langkah-1-2-mobile`), plus the code. Full-page captures show the sticky header mid-page; not a finding.
- **Boundary:** read-only review without a browser. Not verified: keyboard walk, focus ring, `prefers-reduced-motion`, 200% zoom, 320px width, screen reader output, the Lihat count-up and the Pauh Duo bar pulse in motion.
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion (through `better-interface`), and emil-design-eng.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Options (`aria-disabled`), table markup, ResultSlot, scroll and focus after a beat change | 2 findings |
| Layout | Kasus, Coba A and Lihat at 1440x900 and 390x844, page heights measured from the captures | 2 findings (1 HIGH) |
| Writing | `kelas-1-2.ts`, the Coba instruction | 1 finding |
| Typography | Type tokens, number formats, quotes (none straight here) | Phone table font is 15px (`langkah-1-2.css:39-42`, a fifth size; same LOW as in the 1.1 report), otherwise clear |
| Colors | 6 pairs measured (below) | 1 finding |
| UI | `lk-choice` states, shared CSS | 1 finding |
| Motion | Bar width transition, count-up, pulse, reduced-motion gates | 2 LOW |

## Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Layout | Kasus `langkah-1-2.tsx:173-203` (table `:181`, chart `:187`), Coba case A `:228-247` (table `:236`, chart `:243`); `langkah-1-2.css:3-6` | Table, chart, note and options stack in one 640px column | `wide` on both frames and wrap table and chart in `<div className="lk12-pair">` (the two-column rule at `langkah-1-2.css:3-6` already exists and Lihat uses it at `langkah-1-2.tsx:300`) | At 1440x900 Kasus is 1193px tall (`01-kasus.png`): "Angka contoh" sits under the dock edge and the two options start at y=908, below the dock top (y=824), while "Lanjut" is disabled and nothing hints at a scroll. Coba case A is 1211px tall (`05-coba-second-right.png`), options at y=926. On 390 wide the Lihat options start at y=875 (`09-lihat-1.png`). The question cannot be answered where the learner looks. |
| MEDIUM | Layout, Learning | `langkah-1-2.tsx:241` | After case A is solved the table shows a fixed Pauh Duo (52.600) but the Total still reads 457.052,6 | Show the pending total as 1.1 does (`...`, `langkah-1-1.tsx:46`, `:127`) until Lihat counts it up | `05-coba-second-right.png`: a "Total" that no longer matches its own column is shown as fact. Lihat beat 1 then asks for the new total, so the old number is a distractor on the screen before the question. 1.1 solved the same idea with `...`. Already in the Inbox (L-28 note). |
| MEDIUM | Accessibility | `langkah-1-2.tsx:282-286` | `nextBeat()` sets the beat but does not scroll; `next()` at `:225` and 1.4 (`langkah-1-4.tsx:387`) call `window.scrollTo({ top: 0 })` | Add `window.scrollTo({ top: 0 })` in `nextBeat` | On a phone the page is scrolled to the beat-1 result above the dock. "Berikutnya" changes the question and the unit, but the learner stays at the bottom with the new instruction off screen, while focus moves to the (invisible) task line. Source finding, not verified in a browser. |
| MEDIUM | Writing, Colors | `src/domain/learning/kelas-1-2.ts:69-70`, `langkah-1-2.css:38` | "Baris oranye memakai satuan lain dari judul kolom, atau sudah sama? Berapa nilai yang benar untuk kolom ini?" (two sentences, names a color) | One sentence naming the row from the case data: `Berapa nilai yang benar untuk sel ${row.kecamatan}?`; keep the "satuan lain atau sudah sama" idea in the note card | `DESIGN.md` section 1.2 and the checklist: one short instruction. A color is the only name for the row in the instruction (the row is also bold), which fails for color-blind learners. Case C (`0,8` is already right) makes the first sentence a trap question. |
| MEDIUM | Colors | `langkah-1-2.css:38` | `tr[data-odd] > * { background: color-mix(in srgb, var(--brand-orange) 26%, white) }` | `background: var(--wash-sky)` with the existing bold | `DESIGN.md` section 5: `--brand-orange` is "illustration only, never on UI chrome" and the current state uses the one accent. Same rule in `langkah-1-3.css:54` and `langkah-1-4.css:45`. Ink on the tint is 11.21:1, so this is about roles, not legibility. |
| MEDIUM | Accessibility, UI | `langkah.css:516-526`, `langkah-1-2.tsx:127`, `:316` | Right is a green border and fill, wrong is a red border only (danger against ink border is 2.56:1) | Add `::before` glyphs "\2713" and "\2715" to `.lk-choice[data-state]` | Color is the only cue on the button itself (`04-coba-first-wrong.png`, `11-lihat-2-right.png`); the result line carries an icon, which is why this is not HIGH. One shared fix for all of Kelas 1. |
| MEDIUM | Accessibility, UI | `result-slot.tsx:11-13`, `answer-result.tsx:13-17` | The slot scrolls into view only when `signal` changes; "Kenapa?" grows the text in place | `AnswerResult` scrolls its own root into view (`block: "nearest"`) when `open` turns true; `scroll-margin-bottom: 104px` on `.lk-feedback` | On a phone a long reason can end under the dock after the tap. In the Inbox (L-30 note). Not verified live. |
| LOW | Motion | `langkah-1-2.css:57` | `transition: width 500ms` on `.lk12-bar` | `transform: scaleX()` with `transform-origin: left` as `langkah-1-1.css:70-81`, 200 to 300ms | `width` is a layout property; 1.1 already does it right. The data change is functional, so keep it short. |
| LOW | Motion | `langkah-1-2.tsx:269-276` | Count-up with `animate(...)` and `setState` per frame ignores `prefers-reduced-motion` | Set the final total at once when `useReducedMotion()` is true | The bar width is gated in CSS (`langkah-1-2.css:59-61`); the number is not. |
| LOW | Layout | `langkah-1-2.tsx:359` | `wide={allNamed}` flips the stage from 640px to 1040px on the summary | Always `wide` (as 1.4) or keep 640px | Same role, different width between steps of one screen. |
| LOW | Writing | `langkah-1-2.tsx:326`, `:422` | Lihat right and Namai right show text only, no "Kenapa?" | `AnswerResult` with a reason where one exists | Checklist: right answers offer "Kenapa?". Same LOW as the 0.1 review. |
| LOW | Writing | `langkah-1-2.tsx:187` | The Kasus chart pulses the Pauh Duo bar once (`lk12-pulse`, 900ms) | Keep, or delete if the owner prefers no decoration | The question is about that bar, so the pulse points at the premise; it is not decoration. Flagged only because `DESIGN.md` says "no decoration". |
| LOW | UI (deslop) | `langkah-1-2.tsx:29` | `// The option shuffle lives in Langkah 1.1's domain file ... see the ticket Report` above an unrelated import | Delete the comment | `shuffled` is imported from `practice-queue` on the next lines; the comment is stale. |
| LOW | UI | Duplication (below) | Table, chart and Namai rules copied from 1.1 | A shared block | `DESIGN.md`: a Langkah's CSS holds layout only. |

## Duplicated layout code that should be a shared block

Same declarations, only the prefix changes (verified):
- **Table:** `langkah-1-2.css:8-37` = `langkah-1-1.css:9-41` = `langkah-1-3.css:22-53` = `langkah-1-4.css:17-44`; phone rule `1-2.css:39-42` = `1-1.css:58-61` = `1-3.css:55-58` = `1-4.css:46-49`.
- **Bar chart:** `langkah-1-2.css:44-71` = `langkah-1-1.css:63-84` = `langkah-1-3.css:60-80`; component `langkah-1-2.tsx:85-105` = `langkah-1-1.tsx:137-155` = `langkah-1-3.tsx:99-119`.
- **Namai:** CSS `langkah-1-2.css:77-113`; screen `langkah-1-2.tsx:340-429` = the same blocks in 1.1, 1.3, 1.4 (`whileDrag={{ boxShadow: "0 8px 0 #0d2b45" }}` literal four times; use `var(--ink)`).
- **Simpan screen and the shared answer line** `"Belum tepat. Soal ini muncul sekali lagi nanti."` (`langkah-1-2.tsx:252`) in all four.
- Choices rule: `langkah-1-2.css:73-74` = `1-1.css:86-87` = `1-3.css:82-83` = `1-4.css:60-62`.

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Options below the fold at 1440x900 | Table beside chart | A press target the learner cannot see is not a target. |
| `width` transition 500ms | `scaleX` 200 to 300ms | Compositor-only, shorter, consistent with 1.1. |
| Beat change keeps the old scroll | Scroll to top | The new instruction must be in view when it changes. |

Already right, keep it: the odd row is marked by bold as well as tint; table numbers right-aligned with tabular figures; distinct wrong reasons that explain the unit mistake without stating the answer (`kelas-1-2.ts:86-90`, `:105-108`); `aria-disabled` on answered options keeps focus; hover gated by `(hover: hover) and (pointer: fine)`.

## Verification

Passed:
- Read of the code and of 30 screenshots (desktop 16, mobile 16) and the ARIA snapshot of Simpan.
- Measured from captures: Kasus page 1193px with options at y=908 (viewport 900, dock top 824); Coba A page 1211px with options at y=926; phone Lihat options at y=875.
- Contrast (from tokens): ink on the orange tint 11.21, ink-secondary on `--bg-stage` 6.01, danger on `--danger-soft` 5.13, ok-ink on `--ok-soft` 5.53, danger border against ink border 2.56.
- `result.json` of both runs: `ok: true`, no console or page errors.

Not verified: see Boundary.

## Verdict

`Block`: one HIGH finding (Kasus and Coba A options below the fold at 1440x900). All seven domains were inspected from source and screenshots; live interaction was not.
