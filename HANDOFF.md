# HANDOFF: state of the last session

Updated: 2026-12-21. `main` is pushed to `origin`; no ticket is in flight. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).** Latest session report: `docs/sessions/Session_2026-12-21_ila-kelas-0-1-rebuild.md` (`D-38`). Previous build report: `docs/sessions/Session_2026-12-19_kelas-0-1-build.md`. Open: how to verify in the browser under D-37 (Inbox).

## When the owner says "mulai"
The Execution order in `TODO.md` is empty. Do not start new work on your own: report the state below in Bahasa Indonesia (max 10 lines) and ask which Inbox item or next Langkah the owner wants.

## Current state (verified 2026-12-21)
- **Kelas 0 (0.1 to 0.4) and Kelas 1 (1.1 to 1.2) are rebuilt on the ILA pattern (`D-38`)** using `IlaShell`, `IlaSummaryCard`, and `ila-motion.ts`. Skill `/interactive-learning-architect` enforces Source Isolation Gate (`docs/kurikulum/` + blueprint topics only), open mechanic catalog, `direct_instant` vs `explicit_commit`, naive-learner prompt clarity, calm Warm Amber wrong verdicts, and varied editorial SVG summary cards.
- **Kelas 0 (0.1-0.4):** rebuilt in parallel from `docs/kurikulum/` only (zero `docs/content/` bias); obsolete `kelas-0.ts`, `kelas-0.test.ts`, `sort-step.ts`, and `sort-step.test.ts` deleted.
- **Kelas 1 (1.1-1.2):** rebuilt on `IlaShell`/`IlaSummaryCard` with official concepts (`Interoperabilitas Data`, `Standar Data: Ukuran dan Satuan`); `langkah-1-1.css` and `langkah-1-2.css` deleted. **Kelas 1 (1.3-1.4)** remain on legacy `LangkahFrame` (Inbox).
- **Verification (2026-12-21):** `npm test` 110/111 pass (1 known pre-existing fail in `db.integration.test.ts`: 10 tables vs 5 expected). `npm run type-check`, `npm run lint`, and `npm run lint:oxlint` (74 files) all exit 0 with 0 warnings/errors. UI changes were **not checked in a live browser** (port 3000 lock / D-37).
- **DB:** seeded to `course-done` (`rahmiCompletions: 8`) so all 2 Kelas and 8 Langkah are unlocked on the dev account. Running `npm test` resets dev DB to `new`.
- **Uncommitted unrelated local changes:** `AGENTS.md`, `e2e/foundation.spec.ts`, `src/app/globals.css`, landing/beranda/navbar/footer files, legacy `langkah/{answer-result,finish-card,langkah.css,motion-tokens}`, and new illustration assets were intentionally left untouched.

## Still open for the owner
- Browser review of rebuilt Kelas 0 (`0.1`-`0.4`) and Kelas 1 (`1.1`-`1.2`) at `1440x900` and `390x844`.
- Decision on migrating Kelas 1 (`1.3`-`1.4`) to `IlaShell` / `D-38`, and updating `verify-pintar-stat` journeys for the rebuilt Langkah (Inbox).
- Earlier open items: browser verification under D-37, owner check of older C-04/C-05/L-22 to L-30 copy, `db.integration.test.ts` table count, H-01 items 2-7 and 9, JP accounting.
