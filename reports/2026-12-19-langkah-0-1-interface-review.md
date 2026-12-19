# Interface review: Langkah 0.1 "Data atau statistik?" (R-01, 2026-12-19)

## Scope and coverage

- **Scope:** `/belajar/kelas-0/langkah-1`, all five screens (Kasus, Coba, Lihat, Namai, Simpan), as built on `main` after L-30. Files: `src/components/langkah/langkah-0-1.tsx`, `langkah-0-1.css`, shared blocks `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `use-drop-targets.ts`, `finish-card.tsx`, content in `src/domain/learning/kelas-0.ts`.
- **Evidence:** the code, and the screenshots and ARIA snapshot of the 2026-12-19 run (`.verify-runs/2026-12-19T02-25-05-548Z/langkah-0-1-desktop`, `2026-12-19T02-27-04-720Z/langkah-0-1-mobile`: Coba right drop, Coba all placed, Namai summary, Simpan, Simpan saved). Contrast ratios computed from the tokens in `src/app/globals.css`.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md` (anatomy, signifiers, feedback, checklist, no eyebrows). Findings cite it where a rule is broken.
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion principles through `better-interface`, plus `emil-design-eng`.
- **Boundary:** read-only; no browser or dev server was started (another reviewer works in parallel). The 2026-12-18 report is not repeated; its fixed items are not listed again.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Shared choice states, Kasus feedback role, tray buttons, focus handling in `langkah-frame.tsx`, ARIA snapshot of Simpan | 2 findings (1 HIGH) |
| Layout | Coba hold state (desktop screenshot, measured), Namai summary, Simpan at both viewports | 1 finding |
| Writing | Strings in `langkah-0-1.tsx` and `kelas-0.ts` | 2 LOW |
| Typography | Type tokens in `langkah-0-1.css` | 1 LOW |
| Colors | Computed pairs (below) | Clear except the hue-only state (counted under Accessibility) |
| UI | Role classes, chips, dead rules, duplicated Namai block | 1 MEDIUM, 2 LOW |
| Motion | Card exit, Namai drop, drag shadow values | 2 LOW |

## Open items from the 2026-12-18 report (re-checked)

| Item | Status |
| --- | --- |
| Straight quotes in Lihat | Fixed (curly quotes at `langkah-0-1.tsx:319`) |
| `.lk01-term` looked tappable | Fixed (now `.lk-material`) |
| Namai right answer has no "Kenapa?" | Still open (finding 8) |
| "Belum diringkas" vs "Belum diolah" | Still open (finding 9) |
| `.lk01-option-num` fifth size | Still open (finding 10) |
| Chip pill radius wraps at 390px | Still open (finding 11), visible in the mobile screenshot ("Grafik kunjungan" on two lines) |
| Card vanishes without an exit | Still open (finding 12) |
| Dead CSS `lk01-in`, `.lk01-count`, `.lk01-question` | Still open (finding 13) |

## Findings

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH | Accessibility | `langkah.css:516-525` (shared `.lk-choice[data-state]`); used here by `langkah-0-1.tsx:327-333` (Lihat) | A wrong pick differs from an untouched choice only by hue: border and shadow turn `--danger` (#c81e3a) instead of `--ink` (#0d2b45), contrast between the two 2.56:1. A right pick gets a pale green fill and a green border (ok-ink against ink 2.36:1), no glyph. | In `langkah.css`: `.lk-choice[data-state] { position: relative; }`, `.lk-choice[data-state="wrong"] { background: var(--danger-soft); }`, and `::after { content: "\2715"; }` (wrong, danger) and `"\2713"` (right, ok-ink) at `inset-block-start: 6px; inset-inline-end: 10px; font-size: var(--lk-fs-meta); font-weight: 700`. One CSS edit fixes every Langkah. | WCAG 1.4.1 (A): state carried by color alone. The adjacent result line says "Belum tepat" for the last pick only; an earlier missed option (any screen with more than two choices) shows hue only. DESIGN.md section 4: "The dock tint is never the only cue". Systemic, same row in 0.2, 0.3, 0.4, 1.x. |
| 2 | MEDIUM | Accessibility | `langkah-0-1.tsx:230` | Kasus result is `<Feedback tone=...>` with the default `live`, so a hint is mounted with `role="alert"` together with its text, outside a `.lk-result-slot`. Every other Langkah passes `live={false}` inside a `role="status"` slot. | Wrap it in `<div className="lk-result-slot" role="status">` and pass `live={false}`. | WCAG 4.1.3: a region inserted with its text is often not announced, and `alert` for a prediction hint interrupts the screen reader. Same role in every other Langkah. Not verified in a browser (no Kasus screenshot in the run). |
| 3 | MEDIUM | Layout | `langkah-0-1.tsx:257-263` and `:273-274` | While a right card waits for "Kartu berikutnya" the card is replaced by an empty held box and Pandu still says "Seret kartu ke kotak yang pas." Measured on the 1440x900 screenshot (`01-coba-right-drop.png`): heading bottom y=175, trays top y=441, a 266px void with an instruction that has no object. | Pandu line while `settled && !allPlaced`: "Tekan Kartu berikutnya." (keep the held height so the trays do not jump). | Checklist: "Does every element on screen belong to the current item?" The instruction asks for an action that cannot be done; the 0.1 report fixed the "all placed" case only. |
| 4 | MEDIUM | UI | `langkah-0-1.css:151-203`, `langkah-0-1.tsx:360-440`; same block in `langkah-0-4.css:73-108`, `langkah-1-1.css:99-134`, `langkah-1-2.css:78-113`, `langkah-1-3.css:114-149`, `langkah-1-4.css:71-106` | The Namai screen (definition with blank, term pills, term cards) is restyled in six Langkah CSS files (`.lkNN-def`, `-def-join`, `-pills`, `-pill`, `-terms`, `-term-name`, `-term-def`), and the drag, answer-once and pause logic is repeated six times. | Move the rules to `langkah.css` as `.lk-def`, `.lk-pill`, `.lk-terms` (role classes, one copy) and have each Langkah keep only its own layout. | DESIGN.md "Building a new Langkah": "never restyle [shared blocks] in a Langkah's CSS". Six copies drift (they already differ in wrap and gap). |
| 5 | LOW | Motion | `langkah-0-1.tsx:428`, `:435` | After a right drop the pill springs back to its origin (`dragSnapToOrigin`) and stays at 50% opacity, the same movement as a wrong drop. | Right drop: no spring back; hide or leave the pill in place while the blank fills (`dragSnapToOrigin={defPause === null}`). | DESIGN.md section 4: "a moved object disappears into its target". Today the only cue that the drop worked is the blank turning green. |
| 6 | LOW | UI | `langkah-0-1.tsx:292-293`, `:430` | `whileDrag={{ boxShadow: "0 10px 0 #0d2b45", outline: "3px solid #0b6fb0" }}` and `"0 8px 0 #0d2b45"` | `var(--ink)` and `var(--brand-blue)` (Motion accepts CSS variables) | Hard-coded copies of two tokens. |
| 7 | LOW | Writing | `langkah-0-1.tsx:134` | "Tepat! Kartu ini muncul sekali lagi nanti untuk memastikan, jadi belum masuk kotak." | Use the shared wording of 1.x: "Tepat! Soal ini muncul sekali lagi nanti." | One concept, three phrasings across Langkah ("Kartu ini", "Kasus ini", "Soal ini"); long for a right answer. |
| 8 | LOW | Writing | `langkah-0-1.tsx:450` | Namai right: `<Feedback tone="right" live={false}>Tepat! Ini definisi ...</Feedback>` with no "Kenapa?" | `AnswerResult` with a reason if one exists, or leave as is on purpose (the definition is on screen) | Screens 2 and 3 offer "Kenapa?" after a right answer (DESIGN.md section 4). Owner's call. |
| 9 | LOW | Writing | `src/domain/learning/kelas-0.ts:48`, `:54` | `why: "... Belum diringkas."` | `"... Belum diolah."` | The tray is named "Belum diolah". |
| 10 | LOW | Typography | `langkah-0-1.css:146` | `font-size: calc(var(--lk-fs-display) * 1.75)` (49px phone, 56px desktop) | `var(--lk-fs-display)`, or add the size to DESIGN.md section 6 | A fifth size beside the documented four. |
| 11 | LOW | UI | `langkah-0-1.css:54` | `.lk01-chip { border-radius: var(--r-pill) }`; "Grafik kunjungan" wraps to two lines at 390px (mobile screenshot) | `border-radius: var(--r-sm)` | A pill shape with two lines of text looks broken. |
| 12 | LOW | Motion | `langkah-0-1.tsx:275-300` | A right card unmounts in one frame; only the chip pops. | Wrap the card in `AnimatePresence` with an exit (`opacity: 0`, `scale: 0.96`, 150ms, `cubic-bezier(0.2, 0, 0, 1)`), skipped under reduced motion. | No path for the eye from card to tray (Emil: nothing disappears from nowhere). |
| 13 | LOW | UI | `langkah-0-1.css:55-59`, `:69-74`, `:108-113` | `lk01-in` animation (overridden by `lk01-pop` under no-preference, cut under reduce), `.lk01-count`, `.lk01-question` | Delete the three | No user in the code (YAGNI, AGENTS.md rule 3). |

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Wrong and right choice differ by hue only (finding 1) | Tint plus glyph | The press result must read without color; it is also faster to scan. |
| Right drop springs back (finding 5) | Stay in place | A drop that looks like a miss teaches the wrong cause and effect. |

Already right, keep it: `.lk-choice` press (sinks 3px), hover gated by `(hover: hover) and (pointer: fine)`, tray buttons use `aria-disabled` so keyboard focus is kept, card enter 8px and 250ms skipped under reduced motion, intro 300ms in and 150ms out, `aria-label="Taruh kartu di: ..."` on trays, the Simpan screen (action in the dock, "Tersimpan di Pustaka." takes focus, `role="status"`).

## Verification

Passed (from the evidence, not a live browser):
- Screenshots at 1440x900 and 390x844: Coba right drop, all placed, Namai summary, Simpan, Simpan saved. Both viewports are balanced; the dock buttons do not overlap content (the Next.js "N" badge over "Kembali" at 390px is dev-only).
- ARIA snapshot of Simpan: one `h1`, task `h2`, takeaway `article`, dock buttons.
- Contrast from tokens: ink-secondary on bg-stage 6.01, ink-secondary on white 6.52, danger on danger-soft 5.13, ok-ink on ok-soft 5.53, danger on white 5.67, white on brand-blue 5.36. Pairs that fail the non-text test as the only cue: danger vs ink 2.56, brand-blue vs ink 2.70, ok-ink vs ink 2.36.

Not verified (no live browser in this pass):
- Kasus screen and Lihat at both viewports (no screenshot in the run), keyboard walk, focus after "Kartu berikutnya", screen reader output, reduced-motion, 200% zoom, drag feel.

## Verdict

`Block`: one HIGH (hue-only choice state, shared, one CSS fix). Three MEDIUM (Kasus live region, stale instruction while a card is held, six-times duplicated Namai block). Thirteen rows in total, 9 of them LOW.
