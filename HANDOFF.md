# HANDOFF: state of the last session

Updated: 2026-12-18 (router session). `feat/v2-kelas-0-pilot` is merged into `main` and pushed. Done this session: V-02, L-22, C-04, C-05, L-23, L-24, L-25, L-26, L-27, L-28, L-29, L-30. In flight: R-01 in `_wt/R-01-app` (Phase 1: two reviewers write `reports/2026-12-19-langkah-*-interface-review.md`; Phase 2: fix HIGH and MEDIUM with red-green journey checks; see `tickets/R-01.md` there) (ticket there; if a session stops, read its Report, verify, then `wt.sh land`). Tickets L-28 to L-30 are generated with `mkticket.py`-style briefs: copy `tickets/L-27.md` and change the Langkah number, title and seed state (`course-done` for 1.2 to 1.4).

## When the owner says "mulai"
Start the work order of 2026-12-18 (D-36) at once, as the router, without asking anything first:
1. `git status` and `bash tools/wt.sh status`; finish any ticket left in a worktree first. Keep working on a local branch per ticket.
2. Run the `TODO.md` Execution order top to bottom (what is left of it) per `WORKFLOW.md`: one ticket at a time, ticket file from `tickets/_TEMPLATE.md`, Verify commands run by you, scope check, commit, merge into `main`, push. Builders are Sonnet subagents with a brief that names the card, screen table, DESIGN.md and the Allow list; you check their diff against card and sources.
3. Do not stop for owner approval (D-36). Decide by the docs; write anything the owner must see in the ticket report and the Inbox. Stop only for something irreversible (`WORKFLOW.md` "Still needs owner approval").
4. Skills while building: only `DESIGN.md`, the screen checklist with real interaction at 1440x900 and 390x844, and `verify-pintar-stat` (port 3100 from a worktree with `--fresh-deps`; never drive port 3000). `better-interface` and `emil-design-eng` run once, in R-01.
5. Keep this file and `TODO.md` current at every ticket boundary, so a new session can continue after `/compact` or a quota stop. Report to the owner in Bahasa Indonesia, max 10 lines per ticket pair.

## Current state (verified 2026-12-18)
- **Kelas 0 "Datamu Sudah Statistik":** 4 Langkah planned (blueprint). 0.1 to 0.4 built on the 0.1 pattern (0.4 from C-04). Kelas 1 "Tabel yang Rapi": 4 Langkah audited (C-05) and seeded behind the Kelas 0 gate (L-26); being built (L-27 to L-30). Seed states: new, step-3, step-4, kelas-1, returning, course-done (all 8).
- **0.1 is the reference (owner).** L-21 fixed its review findings (`reports/2026-12-18-langkah-0-1-interface-review.md`): trays answer nothing while a result waits, intro once per screen, focus kept after the action turns off (`aria-disabled` on answered controls), `.lk-result-slot role="status"` as the live region, Simpan in the dock (`useFinishLangkah` + `FinishSummary`). LOW findings are in the Inbox for R-01.
- **0.1 to 0.3 all follow the 0.1 pattern** (L-23, L-24); `FinishCard` and the dock `feedback` prop are gone. Journeys: `langkah-0-1.mjs` (from `up`), `langkah-0-2.mjs` and `langkah-0-3.mjs` (from `up --state step-3`).
- **Rules for any Langkah screen:** `DESIGN.md` (reading order, roles, feedback, color, type, "Building a new Langkah", "Screen checklist"). Start from the Langkah's learning target; never copy 0.1's screens. Audit tools: Learning Design Card and rejection tests in `docs/content/README.md`; sources in `docs/kurikulum/` (D-34, D-35).
- **Learner UI shows no Kelas or Langkah numbers** (L-22 done): finish button "Selesai", next link "Lanjut: <title>".
- **Verification:** `.claude/skills/verify-pintar-stat/journeys/langkah-0-1.mjs` passes at both viewports (needs `up`, state `new`). `kelas-0.mjs` was retired (V-02); each Langkah gets `journeys/langkah-K-N.mjs`.
- **Known red, not from the code:** `db.integration.test.ts` expects 5 tables, the local dev database has 10 (Inbox). `npm run test:e2e` needs `npm run build` first in the same folder.
- **DB:** after a pull, run `npm run db:migrate` and `npm run db:seed` (needed after L-26 for Kelas 1) in the primary checkout before `npm run dev` on port 3000.

## Still open for the owner
- Copy written by agents is on screen without owner review (Inbox; D-36 lists new copy per ticket).
- Oxlint, the worktree junction default, H-01 items 2 to 7 and 9, JP accounting, "31 Langkah" vs 34 in the blueprint.
