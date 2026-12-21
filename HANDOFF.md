# HANDOFF: state of the last session

Updated: 2026-12-21. `main` is pushed to `origin`; no ticket is in flight. **All work now happens directly on `main` in the primary checkout, no worktrees (D-37).** The D-36 work order (V-02 to R-01) is finished; session report `docs/sessions/Session_2026-12-19_kelas-0-1-build.md`. On 2026-12-21: S-01 (anti-ui-slop polish of every page, commit `0bbe156`) and D-37 (main-only work, Antigravity IDE ready: `.agents/skills.json`, `npm run lint:oxlint`). Open: how to verify in the browser under D-37 (Inbox).

## When the owner says "mulai"
The Execution order in `TODO.md` is empty. Do not start new work on your own: report the state below in Bahasa Indonesia (max 10 lines) and ask which Inbox item or next Kelas the owner wants. Proposed next ticket that needs no decision: shared Namai, table and bar-chart blocks (Inbox, R-01 X2).

## Current state (verified 2026-12-19)
- **Kelas 0 "Datamu Sudah Statistik" (0.1 to 0.4) and Kelas 1 "Tabel yang Rapi" (1.1 to 1.4) are built** on the 0.1 pattern, audited first (D-35, C-04, C-05), reviewed once (R-01, eight reports in `reports/2026-12-19-langkah-*-interface-review.md`, every HIGH and MEDIUM fixed). Kelas 1 opens only after all of Kelas 0 (L-26). 1.4 is the last Langkah; its dock link reads "Kembali ke Beranda".
- **Approval:** cards and screen tables were approved by the router under D-36 ("owner to check"). New learner copy is listed per ticket in `tickets/` and summarised in the `TODO.md` Inbox.
- **Shared blocks:** `LangkahFrame` (with `MotionConfig reducedMotion="user"`), `AnswerResult` (scrolls into view when "Kenapa?" opens), `ResultSlot` (`result-slot.tsx`), `useDropTargets`, `useFinishLangkah` + `FinishSummary`, role classes in `langkah.css` (choices carry a ✓ or ✕ mark, not hue only). Helpers `shuffled`, `practiceOrder`, `requeueFirst` in `practice-queue.ts`. `FinishCard`, the dock `feedback` prop and `thinking.webp` are gone.
- **Learner UI shows titles, never Kelas or Langkah numbers** (L-22).
- **Verification:** one journey per Langkah in `.claude/skills/verify-pintar-stat/journeys/` plus `kelas-1-gate.mjs`. Seed states: `new` (0.1), `step-3` (0.2, 0.3), `step-4` (0.4, +1 proof), `kelas-1` (1.1, +1 proof), `course-done` (all 8 done; 1.2 to 1.4 assert the row exists), `returning`. All pass at both viewports (2026-12-19).
- **Known red, not from the code:** `db.integration.test.ts` "has exactly the expected tables" (expects 5, the local dev database has 10; Inbox). `npm run test:e2e` needs `npm run build` first in the same folder (passes 6 of 6 after it).
- **DB:** after a pull, run `npm run db:migrate` and `npm run db:seed` in the primary checkout before `npm run dev` on port 3000 (Kelas 1 needs the seed from L-26). Integration tests reseed the dev database to `new`.
- **Working method that held:** one worktree per ticket with `--fresh-deps` (`tools/wt.sh add app <ID> --fresh-deps`), Sonnet worker with a brief, router reruns the journeys and checks a screenshot, `wt.sh land`, push `main`.

## Still open for the owner
- Owner check of agent-written copy and router-approved cards (Inbox items for C-04, C-05, L-22 to L-30, R-01).
- Claims without a verbatim source: "pemanfaatan data", "tabel rapi", kecamatan codes, "response rate" for OPD units, the walidata receiving the recap (Inbox).
- Oxlint, the worktree junction default, H-01 items 2 to 7 and 9, JP accounting, "31 Langkah" vs 34 in the blueprint.
