# Interface review: Langkah 0.1 "Data atau statistik?" (2026-12-18)

## Scope and coverage

- **Scope:** `/belajar/kelas-0/langkah-1`, all five screens (Kasus, Coba sort, Lihat, Namai, Simpan), at commit `1d012db` (0.1 as approved in `eff1a69`). Files: `src/components/langkah/langkah-0-1.tsx`, `langkah-0-1.css`, `langkah-frame.tsx`, `langkah.css`, `answer-result.tsx`, `use-drop-targets.ts`, `finish-card.tsx`, `src/domain/learning/kelas-0.ts`.
- **Stack:** Next.js 16 App Router, React, plain CSS with tokens in `src/app/globals.css`, Motion 14.14 for drag.
- **Project conventions read:** `AGENTS.md`, `DESIGN.md` (screen anatomy, signifiers, feedback, color roles, type, motion, screen checklist). Findings that break a `DESIGN.md` rule cite it.
- **Boundary:** "Selesai Langkah 0.1" was not pressed (it writes progress to the database). Screens 3 to 5 were checked at 1440x900 only.
- **Reviews loaded:** better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion, and emil-design-eng for interaction feel.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Tray buttons, dock action, AnswerResult and Feedback live regions, keyboard walk on screen 2, focus ring | 3 findings (1 HIGH) |
| Layout | Stage centering and result slots on screens 2 to 5, measured shifts, 390 and 320 widths, finish screen | 4 findings |
| Writing | All strings in `langkah-0-1.tsx` and `kelas-0.ts` for 0.1 | 3 findings |
| Typography | Type tokens, quotes, option number size | 2 findings |
| Colors | 9 rendered pairs measured (below) | Clear |
| UI | Role classes vs `DESIGN.md` signifiers, chips, term cards | 1 finding |
| Motion | Card enter, drag, drop, chip pop, intro, reduced-motion gates | 2 findings |

## Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Accessibility | `langkah-0-1.tsx:187` (with `:158`) | `disabled={!sorting}`; `sorting` stays true while the result waits for "Kartu berikutnya" | `disabled={!sorting \|\| settled !== null}` | While the next card is hidden, a tap or Enter on a tray answers it unseen. Reproduced: tapping "Belum diolah" after a right answer placed "Berat balita" and showed "Tepat! Masuk Belum diolah." The learner gets credit for a card never shown, and the held card space collapses so the stage jumps up. |
| MEDIUM | Accessibility | `langkah-frame.tsx:195`, `langkah-0-1.tsx:262` and `:372` | One dock button turns from "Kartu berikutnya" or "Berikutnya" into a disabled "Lanjut"; the focused button becomes disabled | When the next item appears, move focus to the task line (`<h2 tabIndex={-1}>`) the way a new screen already focuses its heading | WCAG 2.4.3. Focus drops to `<body>`; after pressing "Kartu berikutnya" the next two Tabs landed on "Keluar", so a keyboard learner restarts from the header for every card. |
| MEDIUM | Accessibility | `langkah-frame.tsx:222`, `answer-result.tsx:14` | `<div role="status">` (right) or `role="alert"` (wrong) mounted together with its text, keyed per attempt | Render `.lk-result-slot` empty first with `role="status"`, keep it mounted, and drop the role from `Feedback` inside it | WCAG 4.1.3. A status region inserted with its text is often not read; "Tepat!" may be silent. Not verified with a screen reader. |
| MEDIUM | Layout | `langkah-0-1.tsx:340-344` (Lihat), `:430-439` (Namai) | Result rendered straight into the stage, no reserved slot | Wrap both in `<div className="lk-result-slot">`, as screen 2 does | `DESIGN.md` section 4 and checklist: "reserved slot, so nothing jumps". Measured: the choices on screen 3 move up 58px (401.8 to 343.8) and the definition on screen 4 moves up 58px (362.5 to 304.5) when the result appears, because the stage is centered. |
| MEDIUM | Layout | `langkah-0-1.tsx:253-259`, `:268-269` | After the last card the held card space stays as an empty box and Pandu still says "Seret kartu ke kotak yang pas." | When `allPlaced`, drop the placeholder and show "Semua kartu sudah masuk kotaknya." | `settled` is never cleared on the last card, so the "all placed" line never appears. Checklist: "Does every element on screen belong to the current item?" |
| MEDIUM | Layout | `langkah-0-1.tsx:448`, `finish-card.tsx:69-71` | "Selesai Langkah 0.1" sits inline in the stage; the dock renders as an empty white bar | Put the finish action in the dock (`action`), as on screens 1 to 4 | `DESIGN.md` section 1.4: the primary button lives in the dock. The hand has to move for the most important press. This was F9 in the earlier critique and is still open. |
| MEDIUM | UI | `langkah-0-1.css:185-197` | `.lk01-term`: `border: var(--border-ink); box-shadow: var(--shadow-ink-md)` | Use the `.lk-material` role (soft border, no shadow) and keep only layout in this rule | `DESIGN.md` signifiers: a hard shadow means "pick me up / tap me". The two read-only term cards on the Namai summary look like choices. Checklist: "everything that looks tappable is tappable". |
| MEDIUM | Writing | `langkah-0-1.tsx:130-131` | "Tepat! Kartu ini muncul lagi nanti, untuk memastikan." while the card vanishes and the tray count does not change | Say where the card went, for example "Tepat! Kartu ini kembali ke tumpukan dan muncul lagi nanti." | The words say right, the target did not receive the card. Observed: "Sudah diolah 0 kartu" after "Tepat!". |
| LOW | Writing | `langkah-0-1.tsx:438` | Namai right answer: `<Feedback tone="right">Tepat! Ini definisi …</Feedback>`, no "Kenapa?" | `AnswerResult` with a reason, if a reason exists for this item | Same result type, two treatments: screens 2 and 3 offer "Kenapa?" after a right answer (`DESIGN.md` section 4). Your call whether the definition itself is the reason. |
| LOW | Writing | `src/domain/learning/kelas-0.ts:48`, `:54` | `why: "… Belum diringkas."` | "… Belum diolah." | One concept, two words: the tray says "Belum diolah". |
| LOW | Typography | `langkah-0-1.tsx:311` | `'Berapa kunjungan bulan ini?'` | `“Berapa kunjungan bulan ini?”` | Straight quotes in rendered text. |
| LOW | Typography | `langkah-0-1.css:146` | `font-size: calc(var(--lk-fs-display) * 1.75)` (49px phone, 56px desktop) | Use `--lk-fs-display`, or add the size to the scale in `DESIGN.md` section 6 | A fifth size beside the documented four. |
| LOW | UI | `langkah-0-1.css:46-56` | `.lk01-chip { border-radius: var(--r-pill) }` | `border-radius: var(--r-sm)` | At 390px "Grafik kunjungan" wraps to two lines and at 320px "Buku register" does too; a pill shape with two lines looks broken. |
| LOW | Motion | `langkah-0-1.tsx:268-273` | On a right drop the card unmounts in one frame and the chip pops in | Give the card an exit (opacity to 0, scale to 0.96, 150ms ease-out) through `AnimatePresence`, keep the chip pop | `DESIGN.md` section 4: "a moved object disappears into its target". Now it just disappears; the eye has no path from card to tray. |
| LOW | Motion | `langkah-0-1.css:55-59`, `:69-74`, `:108-113` | `.lk01-chip { animation: lk01-in … }`, `.lk01-count`, `.lk01-question` | Delete them | `lk01-in` is overridden by `lk01-pop` under no-preference and cut to 0.01ms under reduce, so it never shows; the two classes have no user in the code (YAGNI). |

## Emil design-engineering notes

| Before | After | Why |
| --- | --- | --- |
| Card unmounts on a right drop (`langkah-0-1.tsx:268`) | Exit: `opacity: 0, scale: 0.96`, 150ms, `cubic-bezier(0.2, 0, 0, 1)` | Nothing in the real world vanishes; a short exit into the tray links cause and effect. |
| Stage shifts 58px on screens 3 and 4 | Reserved result slot | Movement the learner did not cause reads as a glitch and pulls the eye off the answer. |
| Tray tap still active while the result waits | Disable it until "Kartu berikutnya" | A press that answers something invisible breaks the "the interface heard me" contract. |

Already right, keep it: press feedback on `.lk-choice` (sinks 3px, shadow drops) and `.ps-btn`; hover gated by `(hover: hover) and (pointer: fine)`; the card shrinks toward the grab point (`markGrabPoint`) so both trays stay in view; drop by overlap area, so a near miss still counts; card enter is 8px and 250ms and is skipped under reduced motion; intro 300ms in, 150ms out, blur and movement gated; transitions name their properties, none use `all`.

## Verification

Passed:
- 1440x900, real mouse in Edge (owner's server on port 3000, same commit): Kasus wrong pick, wrong drag (card returns), "Kenapa?", right drag after a miss, keyboard sort, rest of the series, Lihat wrong then right, Namai wrong drag then right tap, summary, finish screen.
- 390x844: Kasus and a real drag to the right tray; no scroll on screen 2.
- 320x640: `scrollWidth` 320, no horizontal scroll; the page scrolls vertically and the dock stays.
- Keyboard: Tab reaches both tray buttons with a visible focus ring; Enter places the card.
- Shift measurements with `getBoundingClientRect` (numbers in the findings).
- Contrast (measured from tokens, all pass): ink-secondary on wash-sky 5.93, danger on danger-soft 5.13, ok-ink on ok-soft 5.53, warn-ink on warn-soft 5.88, ink-secondary on white 6.52, white on brand-blue 5.36, focus ring on bg-stage 4.58 and on wash-sky 4.52, blank dashed border on wash-sky 3.32.

Not verified:
- Screen reader output (NVDA not run), so the live region finding rests on code.
- `prefers-reduced-motion` emulation and 200% zoom.
- Slow-motion replay of the drag return spring.
- Screens 3 to 5 at 390x844.

## Verdict

`Block`: one HIGH finding (tray answers a hidden card). All seven domains were inspected.
