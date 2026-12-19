# Interface review: Langkah 0.4 "Siapa yang memakai angkamu" (R-01, 2026-12-19)

## Scope and coverage

- **Scope:** `/belajar/kelas-0/langkah-4`, all five screens (Kasus: seven-bar chart, tap the lowest; Coba: typo cases; Lihat: four stops; Namai; Simpan), as built on `main` after L-30. Files: `src/components/langkah/langkah-0-4.tsx`, `langkah-0-4.css`, shared blocks `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `result-slot.tsx`, `use-drop-targets.ts`, `finish-card.tsx`, content in `src/domain/learning/kelas-0-4.ts` and `docs/content/kelas-0/langkah-4.md`.
- **Evidence:** the code, and the screenshots and ARIA snapshot of the 2026-12-19 run (`.verify-runs/2026-12-19T02-26-02-917Z/langkah-0-4-desktop`, `2026-12-19T02-27-37-352Z/langkah-0-4-mobile`: Kasus, Kasus answered, Coba, Coba wrong and right, Lihat wrong and right, Namai right drop, Namai, Simpan, saved). Contrast from tokens.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md` (checklist "one short sentence" instruction rule), `docs/content/README.md`.
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion through `better-interface`, plus `emil-design-eng`.
- **Boundary:** read-only; no browser or dev server. Full-page screenshots show the sticky header mid-page (capture artifact). The Namai right-drop screenshot was taken mid-animation (the pill is still sliding back over the blank); it is not judged as a layout defect.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Chart-as-choices buttons, `aria-label`, result slot and scroll, focus after "Berikutnya" | 1 HIGH |
| Layout | Kasus and Coba at 390px, Lihat stops, bars and gaps | 1 MEDIUM, 1 LOW |
| Writing | Instruction lengths, shared wording | 1 MEDIUM, 1 LOW |
| Typography | Type tokens | Clear |
| Colors | Computed pairs | Counted in the HIGH |
| UI | Duplicated Namai block, dead comments | 1 MEDIUM, 1 LOW |
| Motion | Namai drop | 1 LOW |

## Findings

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Accessibility | `langkah.css:516-525` (shared `.lk-choice[data-state]`); used here at `langkah-0-4.tsx:96-97` (Kasus bars), `:214` (Coba), `:252` (Lihat stops) | A missed bar, case or stop stays marked by hue only (border and shadow `--danger` vs `--ink`, 2.56:1); the right one is a pale green fill with no glyph. On Kasus all seven bars are the same chunky button, so a maroon edge is the only difference (`02-kasus-answered.png`). | Shared fix: `.lk-choice[data-state] { position: relative; }`, wrong: `background: var(--danger-soft)` plus `::after { content: "\2715" }`, right: `::after { content: "\2713" }`, at `inset-block-start: 6px; inset-inline-end: 10px`, `font-size: var(--lk-fs-meta)`. For the grid rows (`.lk04-row`) put the glyph in the value column's left (`inset-inline-end: 3em`). | WCAG 1.4.1 (A), state carried by color alone; DESIGN.md section 4. Same row in 0.1, 0.2, 0.3, 1.x. |
| 2 | MEDIUM | Writing | `src/domain/learning/kelas-0-4.ts:112` (Kasus), `:116-117` (Coba), `langkah-0-4.tsx:153`, `:195` | Two-sentence instructions: Kasus is 6 lines at 390px (`01-kasus.png` mobile) and pushes the chart half below the dock; Coba is 5 lines ("Angka ini salah ketik. Setelah rekap dipakai, apakah kecamatan penerima tambahan jadwal tetap yang semula?"). | Kasus: "Kecamatan mana yang mendapat tambahan jadwal posyandu?" (the rule is already the first line of the chart, `dataset.rule`). Coba: "Setelah angka salah ketik ini dipakai, apakah kecamatan penerimanya tetap sama?" | Checklist: "Is the instruction one short sentence at the top?" The task line is the first thing read; here it is longer than the chart. Content is router-approved under D-36, owner to check. |
| 3 | MEDIUM | Layout | `langkah-0-4.tsx:246-267`, `langkah-0-4.css:64-70`, `kelas-0-4.ts:123-124` | Lihat asks "Sebelum angka itu pergi dari mejamu, siapa yang masih bisa ..." and the content file calls it "the path as four stops in order", but the stops are four equal buttons with no arrow, number or line between them; on desktop "Kamu, di Dinas Kesehatan" wraps to three lines (`07-lihat.png`). | Add a connector between stops: `.lk04-stops li:not(:last-child)::after { content: "\203A"; }` (desktop, in the gap) and `"\2193"` on phone, `aria-hidden` by being generated content, in `--ink-secondary`. Keep the `ol`. | The word "before" in the question only works if the order is visible; without it the learner guesses by wording. Not verified with a learner. |
| 4 | MEDIUM | UI | `langkah-0-4.css:73-108`, `langkah-0-4.tsx:320-353` | Namai (definition with blank, pills, term cards) is the same block as 0.1, restyled in `.lk04-def`, `-def-join`, `-pills`, `-pill`, `-terms`, `-term-name`, `-term-def`, and its drag logic is copied. Six copies exist (0.1, 0.4, 1.1 to 1.4). | One set of `.lk-def`, `.lk-pill`, `.lk-terms` role classes in `langkah.css`; each Langkah keeps only its own layout. | DESIGN.md "Building a new Langkah": "never restyle them in a Langkah's CSS". |
| 5 | LOW | Layout | `langkah-0-4.css:16-17`, `:28` | `.lk04-bars { gap: 4px }` with `button.lk04-row` carrying a 4px hard shadow: the shadow touches the next row, so the seven bars read as one dark stack (`01-kasus.png`). | `gap: 8px` for the buttons (keep 4px for the plain rows). | A stack of heavy buttons loses the "chart" read; the bars should be the heaviest thing in each row. |
| 6 | LOW | Writing | `langkah-0-4.tsx:228` | "Belum tepat. Kasus ini muncul sekali lagi nanti." | The shared wording used by 1.x: "Belum tepat. Soal ini muncul sekali lagi nanti." | One concept, three phrasings across Langkah ("Kartu ini", "Kasus ini", "Soal ini"). |
| 7 | LOW | Motion | `langkah-0-4.tsx:341-348` | After a right drop the pill springs back to its origin (`dragSnapToOrigin`) and sits at 50% opacity, the same movement as a wrong drop. | `dragSnapToOrigin={defPause === null}`; hide the dropped pill while the blank fills. | DESIGN.md section 4: "a moved object disappears into its target". The blank turning green is the only cue that the drop counted. |
| 8 | LOW | UI | `langkah-0-4.tsx:41-45`, `langkah-0-4.css:116` | A JSDoc block about "the reserved result area" sits above `Chart` with no code (the component is in `result-slot.tsx`); the CSS file ends with a comment about the sticky dock and no rule. | Delete both comments. | Dead text (AGENTS.md rule 3: delete what becomes dead). |

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Stops with no order cue (finding 3) | Chevron or arrow between stops | A path is a direction; show it. |
| Six-line instruction (finding 2) | One sentence | The first thing read should be read in one breath. |

Already right, keep it: `ResultSlot` scrolls each new result above the dock, rows are real buttons with `aria-disabled` after a pick (focus kept), the chart is one object from Kasus to Coba with only the orange bar changing, wrong Coba picks lock the case and the case returns once, the transfer case stays last, the dashed target line and its label share a column, `--target` is drawn from data.

## Verification

Passed (from the evidence, not a live browser):
- 24 screenshots at both viewports read. No horizontal overflow at 390px; chart rows wrap long names ("Koto Parik Gadang Diateh") without clipping.
- ARIA snapshot of Simpan matches the shared structure.
- Contrast from tokens: ink-secondary on white 6.52, warn-ink on warn-soft 5.88, danger on danger-soft 5.13, ok-ink on ok-soft 5.53, danger vs ink (choice state) 2.56.

Not verified (no live browser):
- Whether `scrollIntoView` lands the result clear of the dock on a real phone, keyboard walk through the seven bar buttons, the Namai drop at 390px (only a mid-animation capture exists), screen reader reading of `aria-label="Sangir, 88%"` against the visible row, reduced-motion, 200% zoom.

## Verdict

`Block`: one HIGH (shared hue-only choice state). Three MEDIUM (two-sentence instructions, Lihat path without order cue, duplicated Namai block). Four LOW.
