# Interface review: Langkah 0.3 "Dari mana datanya?" (R-01, 2026-12-19)

## Scope and coverage

- **Scope:** `/belajar/kelas-0/langkah-3`, all five screens (Kasus: three methods; Coba: four needs; Lihat: how the recap was made, plus the "Siapa memakai cara apa?" table; Namai; Simpan), as built on `main` after L-30. Files: `src/components/langkah/langkah-0-3.tsx`, `langkah-0-3.css`, shared blocks `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `finish-card.tsx`, content in `src/domain/learning/kelas-0.ts` and `docs/content/kelas-0/langkah-3.md`.
- **Evidence:** the code, and the screenshots and ARIA snapshot of the 2026-12-19 run (`.verify-runs/2026-12-19T02-25-51-443Z/langkah-0-3-desktop`, `2026-12-19T02-27-27-924Z/langkah-0-3-mobile`: Kasus with one method, Kasus complete, Coba wrong and right, Lihat, Namai wrong and right, Simpan, saved). Contrast from tokens.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md`, `docs/content/README.md`.
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion through `better-interface`, plus `emil-design-eng`.
- **Boundary:** read-only; no browser or dev server. Full-page screenshots show the sticky header mid-page (capture artifact). Page heights come from the screenshots at 390px (Namai after naming about 1086px).

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Choice states, `aria-pressed`/`aria-disabled`, result slots, focus after "Berikutnya" | 1 HIGH, 1 MEDIUM |
| Layout | Lihat reveal, Namai on phone, column widths at 390 | 2 MEDIUM |
| Writing | Strings in `langkah-0-3.tsx` | 2 LOW |
| Typography | Type tokens | Clear |
| Colors | Computed pairs | Counted in the HIGH (hue-only states) |
| UI | Shared roles, table CSS, class reuse | 2 LOW |
| Motion | None specific to 0.3 beyond shared | Clear |

## Findings

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Accessibility | `langkah.css:516-525` (shared `.lk-choice[data-state]`); used here at `langkah-0-3.tsx:90` (Kasus-needs, Lihat) and `:280` (Namai); useChoice keeps every miss in `wrong` | A missed method stays marked by hue only (border and shadow `--danger` vs `--ink`, 2.56:1). With three options a second miss leaves two marked options and no non-color cue (`03-coba-wrong.png` shows only a thin maroon underline). | Shared fix: `.lk-choice[data-state] { position: relative; }`, wrong: `background: var(--danger-soft)` plus `::after { content: "\2715" }`, right: `::after { content: "\2713" }`, at `inset-block-start: 6px; inset-inline-end: 10px`, `font-size: var(--lk-fs-meta)`. | WCAG 1.4.1 (A): earlier misses carry state by color alone, and nothing exposes them to assistive technology. Same row in 0.1, 0.2, 0.4, 1.x. |
| 2 | MEDIUM | Accessibility | `langkah-0-3.tsx:150-156`, `:148` (`disabled: !all`), `langkah-0-3.css:337` | Kasus needs all three methods tapped, but "Lanjut" stays disabled with no sign of which were seen. The selected method is only `border-color: var(--brand-blue)` (2.70:1 against the ink border, hue only): in `02-kasus.png` (mobile) no card looks selected. | Add `data-seen={seen.includes(m.id) || undefined}` and in CSS `.lk03-method[data-seen]::after { content: "\2713"; ... }` (same corner and size as finding 1); `.lk03-method[aria-pressed="true"] { background: var(--wash-sky); }` beside the blue border. | WCAG 1.4.1 for the selection, and checklist "Is everything that looks tappable tappable": the learner is stuck on a disabled button with no clue what remains. |
| 3 | MEDIUM | Layout | `langkah-0-3.tsx:214-235` | After the right answer the "Siapa memakai cara apa?" figure (about 245px plus the 24px gap, read from `05-lihat.png`) is added below the result slot; the stage is centered, so the choices and result move up by roughly half of that (about 135px, estimated, not measured live). | Reserve it: wrap the figure in a container with `min-height` equal to its height from the start, or render the table from the first paint (it maps no method to its name, so it does not give away the Kasus answer). | Checklist: "reserved slot, so nothing jumps". The learner has just pressed the choice that moves. |
| 4 | MEDIUM | Layout | `langkah-0-3.tsx:292-298` (plain `div.lk-result-slot`), `:255-265` | At 390px the three stacked term cards make the page about 1086px (`07-namai.png`): "Tepat!" and "Kenapa?" sit at y=900 to 980, under the sticky dock (dock top about 770), and nothing scrolls them in. | Replace the slots on screens 1 to 4 with `<ResultSlot signal={...}>` (`result-slot.tsx`, used in 0.4 and 1.x). | `ResultSlot` exists for screens taller than a phone; 0.3 does not use it. Geometry from screenshots only. |
| 5 | LOW | Writing | `langkah-0-3.tsx:296` | `rightReason={NAMES.C.definition}`: "Kenapa?" opens the definition that is already printed on the card above | A reason that adds something, or no reason (the card already says it) | The learner opens "Kenapa?" and reads the same text. |
| 6 | LOW | Writing | `langkah-0-3.tsx:202` | "Rekap kunjungan di Langkah sebelumnya didapat dengan cara apa?" | "Rekap kunjungan Puskesmas tadi didapat dengan cara apa?" | Couples the sentence to the path order; "Langkah" is a builder word. |
| 7 | LOW | UI | `langkah-0-3.tsx:271`, `langkah-0-3.css:340-350` | The Namai card caption is `<p className="lk03-need">`, the class of the Coba need box (padding, max-width, margin auto), inside a card that already has padding | Use `.lk03-term`-style text or a plain class | A class used for two roles. |
| 8 | LOW | UI | `langkah-0-3.css:356-359` | `.lk03-table` repeats `.lk02-table` with different borders (`--ink-12` vs `--border-soft`), padding (8px 12px vs 0 10px) and no min row height | One `.lk-table` in `langkah.css`, used by 0.2, 0.3 and later | Two looks for one role (data table); DESIGN.md signifiers "one look per behavior". |

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Reveal table pushes the stage 135px (finding 3) | Reserved space | Movement the learner did not cause pulls the eye off the answer. |
| Selected and seen methods have no mark (finding 2) | Check on seen, tint on pressed | The button the learner pressed should answer back. |

Already right, keep it: choices keep focus (`aria-disabled`, not `disabled`), wrong picks stay marked and the right one locks (no answer revealed), `aria-pressed` on the Kasus methods, the three-term row on desktop and stacked cards on phone, Coba order shuffled with the transfer need last, 56px-class touch targets, tint-plus-icon results with "Kenapa?".

## Verification

Passed (from the evidence, not a live browser):
- 14 screenshots at both viewports read. No horizontal overflow at 390px; the three methods fit one row (about 110px each).
- ARIA snapshot of Simpan matches the shared structure.
- Contrast from tokens: ink-secondary on white 6.52, danger on danger-soft 5.13, ok-ink on ok-soft 5.53, brand-blue vs ink 2.70, danger vs ink 2.56.

Not verified (no live browser):
- The 320px width (three columns of about 88px), scroll position of results on a phone, screen reader output of `aria-label="Cara: ..."` against the visible caption, reduced-motion, 200% zoom, keyboard walk.

## Verdict

`Block`: one HIGH (shared hue-only choice state). Three MEDIUM (no seen or selected mark on Kasus, reveal table shifts the stage, Namai result below the dock on a phone). Four LOW.
