# TODO.md: the single work board for PINTAR-STAT

The only live work list. Decisions are in `DECISIONS.md`, session state in `HANDOFF.md`.

## Rules of use
1. **New findings go to the Inbox first, they are not executed directly.** Enough detail: what, evidence, impact. The router may triage items that need no owner decision and are not irreversible (W-06); the rest is discussed with the owner.
2. **The router runs the "Execution order" until it is empty** without `Ready` per ticket (W-06), then adds suitable Inbox or `Proposed` items to the order with a one-line reason. `In progress` max two, per the parallel limits in `WORKFLOW.md`. Items with an open `Blocked by` or `Waiting decision` are skipped.
3. **Status:** `Inbox` · `Proposed` (recommended; the router may promote it when no owner decision is needed) · `Ready` · `In progress` · `Done` · `Waiting decision` (needs the owner's answer) · `Blocked` (waits for another task).
4. **Scope limit.** A finding in the middle of a task stops at the task boundary, goes to the Inbox, and work continues. No silent scope growth, no dependency installs or config changes not written in the task.
5. **Every task has Done criteria as a verification command.** Claim done only with command output (rule 5 in `CLAUDE.md`). Irreversible changes always ask for separate approval (`WORKFLOW.md`).
6. **Owner:** `Owner` (actions on servers, accounts, external services) or `Claude`.
7. **Ticket execution** follows `WORKFLOW.md`. Tasks run by worker/tester get `tickets/<ID>.md` from `tickets/_TEMPLATE.md`; this board stays the only list.

## Execution order
| # | Task | Owner | Why this order |
|---|---|---|---|

## Tasks
Group by track when the board grows (for example Security, Tests, Product, Hygiene, Deploy). ID prefix = track letter.
| ID | Task | Owner | Status | Blocked by | Done criteria |
|---|---|---|---|---|---|
| V-01 | Generate the project skill `.claude/skills/verify-pintar-stat/` with poteto's `create-verification-skill`: launch on port 3100 from a worktree (port 3000 is the owner's), a separate verification database, doctor, Playwright/Microsoft Edge drive, evidence, cleanup, and a feature map of the top 3 to 5 user flows (`tickets/V-01.md` to be written) | Claude | Done | - | The generated skill ran once end to end (launch, doctor, one mapped feature, evidence still present after cleanup); the port 3000 server was not touched |

## Inbox (not triaged; do not execute)
- **Worktree `node_modules` junction breaks the dev server (V-01, 2026-12-17).** What: in `_wt/verification-reset`, with `node_modules` linked to the primary checkout as `tools/wt.sh add` does by default, `next dev` started but every request returned 500 with "Turbopack build encountered 1 error ... Could not find the Next.js package (next/package.json)" (`.verify-runs/2026-12-17T01-51-51-383Z/server.log`); after `npm ci` in the worktree it was ready in about 10 seconds. Impact: `AGENTS.md` "Commands" and `WORKFLOW.md` describe the junction as the normal worktree setup, so any worktree dev server or `npm run test:e2e` fails unless created with `--fresh-deps`. `verify-pintar-stat` already refuses a junction. Decision needed: make `--fresh-deps` the default in `tools/wt.sh` or only document it.
- **Seed `new` disagrees about the Cek Awal (V-01, 2026-12-17).** What: on a fresh `db:seed new`, `/beranda` shows `1 dari 5 topik utama selesai` and `TOPIK 01 ... Selesai` for `Penyesuaian Peran & Cek Awal`, while `/belajar` shows `0 dari 5 topik utama selesai` and `/saya` lists the Cek Awal as `Belum Mulai`. Evidence: ARIA snapshots in `.verify-runs/2026-12-17T01-56-41-915Z/explore-desktop/`. Impact: a learner sees three different progress counts for the same state.
- **`e2e/pintar-stat.spec.ts` Flow 2 may target an older Langkah player (V-01, 2026-12-17).** What: it drives `button.ps-unit-drawer-trigger` and `Unit N` buttons; the live `/belajar/MOD-01/MOD-01-U1` exposes `Langkah 1/5` and four gated parts (see `.claude/skills/verify-pintar-stat/features/learning-step.md`). Not run, so unconfirmed. Impact: the E2E suite may fail or prove an old flow.

## Done log
Newest first: date, ID, one line, commit.
- 2026-12-17 · V-01 · `verify-pintar-stat` generated and proven end to end once (launch, doctor, onboarding journey, evidence kept after cleanup); port 3000 untouched. Three Inbox findings. · 75f9f43
- 2026-12-17 · W-12 · Started a new board. The previous board (tasks, Inbox, done log) is in git: `git show c61ecd4:TODO.md`. · c61ecd4
