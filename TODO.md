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
| 1 | V-01 | Claude | Every later ticket proves user-facing behaviour with `verify-pintar-stat` (W-12), so it comes first. |

## Tasks
Group by track when the board grows (for example Security, Tests, Product, Hygiene, Deploy). ID prefix = track letter.
| ID | Task | Owner | Status | Blocked by | Done criteria |
|---|---|---|---|---|---|
| V-01 | Generate the project skill `.claude/skills/verify-pintar-stat/` with poteto's `create-verification-skill`: launch on port 3100 from a worktree (port 3000 is the owner's), a separate verification database, doctor, Playwright/Microsoft Edge drive, evidence, cleanup, and a feature map of the top 3 to 5 user flows (`tickets/V-01.md` to be written) | Claude | Ready | - | The generated skill ran once end to end (launch, doctor, one mapped feature, evidence still present after cleanup); the port 3000 server was not touched |

## Inbox (not triaged; do not execute)

## Done log
Newest first: date, ID, one line, commit.
- 2026-12-17 · W-12 · Started a new board. The previous board (tasks, Inbox, done log) is in git: `git show c61ecd4:TODO.md`. · c61ecd4
