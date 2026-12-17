# WORKFLOW.md: ticket flow for PINTAR-STAT

In force since setup (2026-11-27, W-04; upgraded to Antigravity 0.5.1 on 2026-12-01). Project rules in `AGENTS.md` still apply in full; this file only adds how work is split. The board is `TODO.md`, one file per ticket in `tickets/`.

## Starting a router session
The router skill is `.agents/skills/router/SKILL.md`. The flow is the same on every Antigravity surface (Antigravity 2.0 desktop app, Antigravity IDE, and Antigravity CLI `agy`):
- Invoke the `router` skill (`/router` or ask the agent to "start the router session and work through `TODO.md`"). Use your chosen main-session model (`Gemini 4 Neon` recommended). An ordinary session without invoking `router` keeps working as before for discussion or one-off tasks.

## Roles
| Role | Model tier (`invoke_subagent`) | Task | Limits |
|---|---|---|---|
| router (main session) | Gemini 4 Neon | plan, brief, dispatch, verify, merge, write `TODO.md` | only writer of `TODO.md`, `HANDOFF.md`, `DECISIONS.md`, `tickets/`; in `PRD.md` only the Status and Evidence of a requirement; does not read raw source files |
| scoper | `flash_lite` | locate `path:line` and return a ready ticket draft | read-only, max 35-line report |
| worker | `flash` | implement one ticket in the assigned workspace (main checkout for direct execution, or worktree for isolated execution) | only files in Allow, no commit |
| tester | `flash` | red-green tests, mutation checks in the assigned workspace | only test files |
| reviewer | `inherit` (Gemini 4 Neon) or `flash` (Gemini 4 Hydrogen), by risk tier (below) | read-only review of ticket + diff in the assigned workspace | no writes, no test runs |
| Explore | `flash_lite` | locate (`path:line`) | not for judging logic or security |

## Ticket lifecycle
`Ready` -> `In progress` (direct workspace prepared or worktree created) -> `Review` (worker/tester done) -> `Verified` (Verify commands, scope check, and reviewer clean) -> `Merged` (or committed on working branch in direct execution) -> `Done`. When `tester` runs before `worker` to write a red test, the router runs the new test and confirms it fails (red) before dispatching `worker` to make it green. Two failures: the router takes over, splits the ticket, or diagnoses and writes a new fix brief (raising the worker model to `inherit` / Gemini 4 Neon if needed); no third identical attempt without a diagnosis, and the router does not stop to wait for the owner (W-06).

### Queue, merge, and push (W-06)
- The router runs the "Execution order" in `TODO.md` until it is empty, without `Ready` per ticket. Inbox or `Proposed` items may be promoted to the next ticket when they need no owner decision and are not irreversible; the reason goes in one line in the queue.
- Merge `--no-ff` into the working branch without approval after the Verify commands, the scope check, and the reviewer are clean. A merge counts as successful when the suite after the merge is green, the worktree is removed, and test data is cleaned; only then is another ticket in the same repo merged or started.
- Push automatically after a ticket when the repo has a remote. Small tickets may share a push with the next one; no unpushed working-branch commits at session end. Docs are committed at the end of each ticket.
- Remote and branches (W-13): `origin` is `https://github.com/Nazhra05/Pintar-Stat_V2` and only `main` is pushed. Every piece of work starts on a local branch (a `t/<ID>` worktree or a named branch), merges into `main`, and then `main` is pushed. Work branches are never pushed, so `LAND_MODE='pr'` is not used. The previous repository stays reachable as the remote `v1` for reading only.
- Report to the owner: one concise summary (max 8 to 10 lines) per ticket pair and one when the queue is empty, always writing `<ID> (<short title>)` instead of a bare ID, with 3 bullets: (1) **Done**, (2) **Next** (plus `/compact` reminder only at 50% context or more per D-18, or `/clear` when switching to an unrelated task), and (3) **Needs your decision**.

### Reviewer risk tier (W-05)
| Ticket type | Reviewer (`Model`) |
|---|---|
| Auth, session, authorization, security | `inherit` (Gemini 4 Neon; or `pro` if main session is not Neon) |
| E2E, tests, ordinary logic | `flash` (Gemini 4 Hydrogen) |
| Text or docs only | none |

One round of fixes for reviewer findings may be verified by the router without a second review, as long as each finding gets evidence (command output or code line). Exception: auth, session, authorization, and security tickets are always reviewed again.

### Execution tiers by risk (W-10, amended by D-30)
Risk tier controls **verification and review rigor**; execution isolation (`direct` vs `isolated`) is chosen separately per the adaptive strategy below.
| Tier | Scope | Verification and review flow |
|---|---|---|
| Tier 0 (Trivial) | Text, docs, small config, one-file copy without logic | `Executor: router` directly, no scoper/reviewer; run relevant verify/suite |
| Tier 1 (Standard) | Routine features, UI/visual iterations, ordinary bugs, bounded refactors | `scoper` (when paths are unknown) + `worker` (in direct workspace or worktree) + Verify commands + scope check + `verify-pintar-stat` for user-facing changes + `flash` reviewer (Gemini 4 Hydrogen) + commit or `wt.sh land` |
| Tier 2 (High-risk) | Auth, session, authorization, security, database migrations, critical business logic | `scoper` + `tester` (red) + `worker` (green) + `tester` (mutation check for security) + Verify commands + scope check + `verify-pintar-stat` for user-facing changes + `inherit` reviewer (Gemini 4 Neon, always re-reviewed after fixes) + commit or `wt.sh land` |

### Adaptive execution strategy: Direct vs Isolated (D-30)
**Core principle:** execution isolation must be justified by the requirements and risks of a task, not imposed as a universal prerequisite for development. Prefer the simplest execution strategy that safely satisfies the task requirements.

**Soft policy (preference-based, not rigid rules):**
> Direct execution is preferred for sequential and iterative development when isolation provides no meaningful benefit. Isolated execution should be selected when justified by concurrency requirements, conflict risk, environment separation, or workspace safety. The Main Agent retains responsibility for contextual strategy selection and may adapt its decision when task conditions change.

- **Direct Execution (primary working directory, no extra worktree/branch):**
  - Preferred for sequential and iterative work where isolation adds overhead without value: UI/UX exploration, homepage redesign iterations, visual refinements, animation/Rive experiments, prototypes, small bug fixes, localized changes, and sequential changes building on the previous result.
  - Reuses the existing environment and dependencies while keeping normal verification, scope checks, and review procedures intact.
- **Isolated Execution (`git worktree` via `tools/wt.sh`):**
  - Selected when there is a concrete reason to isolate: genuine parallel execution across independent modules, high conflict potential with existing work, risky architectural experiments or large refactors, tasks requiring separate dependency/environment configurations (`--fresh-deps`), or work that must stay isolated from the primary checkout.
- **Exploratory vs Structured development (conceptual guidance, not mandatory task states):**
  - **Exploratory development** (requirements evolving, multiple visual or prototype iterations expected, latest attempt may be replaced): Direct Execution is preferred when workspace safety holds.
  - **Structured development** (clear requirements and verification criteria, e.g., auth, API, DB integration, approved refactor): context-dependent; Direct Execution remains valid for sequential work, and Isolated Execution is used when concurrency, conflict risk, or environment separation justifies it.
- **Main Agent contextual decision factors (judgment, not mandatory checkboxes):** concurrency benefit, file overlap between agents, conflict risk with existing work, task maturity, dependency/environment needs, current workspace state (`git status`), and operational cost vs benefit. Never pick a strategy solely from task size, file count, or ticket ID; never create successive worktrees for iterations of the same exploratory goal without concrete justification. Record a concise 1-line strategy reason in the ticket (`Execution: direct | isolated (...)`).
- **Direct Execution safety guardrails (mandatory before editing the primary checkout):**
  1. Inspect `git status`, current branch, and pre-existing modifications before editing.
  2. Never assume all dirty files belong to the current task; never overwrite uncommitted user changes.
  3. Allow **at most one writer** (router, worker, or tester) on the primary working directory at a time; never let multiple agents edit the primary checkout concurrently.
  4. Never run destructive git operations (`git reset --hard`, `git clean -fd`) without explicit owner authorization.
  5. When pre-existing uncommitted work exists on the working branch, list those files in the ticket before dispatching, run the ticket's Verify commands, and stage/commit only the ticket's `Allow` files so unrelated user work stays intact.
- **Adaptive strategy transitions (e.g., Direct -> Isolated):**
  - Execution strategy is not fixed for life. If scope expands into parallel tracks or conflict/dependency risk grows, the Main Agent may transition strategies after: (1) inspecting `git status`, (2) identifying all uncommitted changes, (3) preserving or transferring affected files safely, (4) verifying the original working tree stays recoverable, and (5) stating the reason when the transition materially affects workflow. Never silently discard, overwrite, or reset existing work during a transition.

### Database migrations and schema changes
- Keep the test database strictly separate from local dev or production databases.
- Every migration/schema ticket (Tier 2) must prove migration up and rollback/down (when supported by the stack) inside `Verify`, and update the canonical schema / source-of-truth file (plus `ARCHITECTURE.md` when core entities change) in the same ticket.
- Destructive schema changes on existing or production data (dropping tables/columns, lossy alters) always wait under "Still needs owner approval".

### Test evidence
- The router weighs test depth per ticket (W-06): text, docs, or config with no logic need no new test, only the relevant suite; new tests only where behaviour can be wrong. The reason goes in one line in the ticket.
- Auth/security logic: red-green and a mutation check (rule 5 in `AGENTS.md`).
- E2E: every new assertion is proven red by briefly breaking the flow; the test must fail. Green alone is not evidence (vacuous assertions pass).

## Tools (`tools/`)
On Windows, `run_command` runs in PowerShell and `bash` is not on the default `PATH`; invoke shell scripts with `& "C:\Program Files\Git\bin\bash.exe" tools/<script>.sh ...` (or `bash tools/<script>.sh ...` when Git Bash is on `PATH`).
- `workflow.conf`: repos (`alias|path|working branch[|install_cmd]`), files copied into worktrees, default install command, `NODE_MODULES_REUSE` (`auto` or `off`), and `LAND_MODE` (`merge` or `pr`).
- `wt.sh add|rm|check|land|status <repo-alias> [ID] [args...]`:
  - `add [--fresh-deps]`: creates worktree in `_wt/<ID>-<alias>`, branch `t/<ID>` from the working branch, copies `COPY_FILES` without reading them, and prepares dependencies: when `NODE_MODULES_REUSE=auto` (default), `--fresh-deps` is not set, main `node_modules` exists, and `package-lock.json` matches main byte-for-byte, links main `node_modules` via NTFS junction (Windows) or symlink (POSIX) instead of running `npm ci`; otherwise runs the repo-specific or default `INSTALL_CMD`. Always pass `--fresh-deps` for tasks that modify `package.json` or `package-lock.json`.
  - `check`: prints `git status --short` and `git diff --stat` against the working branch, so the router can compare changed files with `Allow` before any commit.
  - `land "<commit-msg>"`: in `merge` mode (default), verifies the main checkout is on the working branch and that no uncommitted dirty file on the working branch overlaps with files changed on `t/<ID>` (still refusing on any overlap), commits on `t/<ID>`, merges `--no-ff`, refreshes main dependencies if `package-lock.json` changed, and removes the worktree; the router then reruns the ticket's Verify commands on the working branch. In `pr` mode, it commits, pushes `t/<ID>`, opens a PR via `gh` when available, and removes the worktree.
  - `rm`: refuses a worktree with uncommitted changes (`WT_DISCARD=1` to discard on purpose), safely unlinks any `node_modules` junction/symlink first so main `node_modules` is never touched, removes the worktree and any residual Windows `.next` reparse-point shell, and runs `branch -d` (refuses if unmerged).
  - `status`: read-only inventory of registered worktrees, dirty counts, unmerged branch status, and unregistered leftover folders in `_wt/`.
- `vault.sh sync|status|link <dir>|init <dir> [--link]|inbox <domain> <issue> [context] [idea]`: optional external Agent Vault helper (W-11). Reads `AGENT_VAULT_PATH` or gitignored `tools/workflow.local.conf` (`VAULT_PATH`); `sync` mirrors `*.md` files read-only into gitignored `.vault-cache/` and exits `0` quietly when unconfigured; `init <dir> [--link]` creates a minimal 3-file starter vault (`index.md`, `_TEMPLATE.md`, `_INBOX.md`) outside the repo without overwriting existing files; `inbox` appends one formatted note to `<vault>/_INBOX.md` (never touches active rules; run only after explicit owner approval).
- `env-guard.js`: `PreToolUse` hook script configured in `.agents/hooks.json` (`matcher: "read_file"`, relative path `node ../tools/env-guard.js`) that blocks reading secret `.env` files while allowing `.env.example`, `.env.sample`, and `.env.template`.

## Parallel limits and shared resources
- Max 2 subagents at once, only for truly independent tickets. Small tickets (text, one line) are done by the router directly (`Executor: router`).
- Shared resources (only one ticket at a time may use each): the local PostgreSQL database (used by `*.integration.test.ts` and E2E), and dev server port 3100 (started by Playwright `webServer`).
- The final verification (full suite before merge) runs only when no other ticket is running.
- A failure that disappears on rerun goes to the Inbox in `TODO.md`; it is not ignored.

## Checks before starting
Add a line here for every pre-condition proven by a failed run; delete it once the cause is fixed.
- Always run shell tools via `& "C:\Program Files\Git\bin\bash.exe" tools/<script>.sh` (or `bash tools/<script>.sh`). Do not `cd` into a worktree and stay there; use `git -C <wt>` or `bash -c "cd ... && ..."`. A process still inside the folder makes `wt.sh rm` fail (folder locked on Windows).
- Commit the ticket and run `wt.sh rm` as separate commands; check `git -C <wt> log` first.

## Context and tokens
- The router reads `TODO.md`, the active ticket, and subagent reports (max 40 lines). It does not read transcripts or full diffs.
- Live state is in the ticket files, so `/compact` at a ticket boundary (or `/clear` when switching to an unrelated task) loses nothing. Keep always-read docs lean: cap `TODO.md` `## Done log` to the latest 10 to 15 entries (archive older entries to `docs/DONE_ARCHIVE.md` or rely on `git log`), keep `HANDOFF.md` under 40 lines (current state only), and batch closely related small Tier 1 tweaks into one ticket rather than paying separate spawn costs for each.
- Subagents do not see the conversation; all context is in the ticket. Keep router briefs lean (D-29): state only the owner's cleaned-up request, narrow `path:line` target files, and (for design tasks) exact visual reference file paths so `worker` and `reviewer` inspect the references directly instead of relying on router prose.
- **Optional Agent Vault (W-11, amended by D-29):** at session start the router runs `vault.sh sync` once (exits 0 quietly if no vault is configured). When `.vault-cache/index.md` exists, `scoper` performs a two-tier lookup (`index.md` -> matching `<domain>/index.md` by `Trigger`) and records exact `<repo-root>/.vault-cache/<domain>/<rule>.md` file paths (at most 2 to 3) in the ticket's `## Context` without summarizing them. `worker` and `reviewer` read those full rule files directly via `read_file`, and may self-trigger during execution by checking `<repo-root>/.vault-cache/<domain>/index.md` if a new concern arises (opening only the matching rule file, never the entire vault). Project docs always override vault rules; active vault rules stay 100% read-only from the project, and the router appends a 1-line candidate via `vault.sh inbox` only after explicit owner approval.
- Budget per ticket is in the ticket (`maxTurns`, retry max 2). Ticket size follows W-07: fits in about 60% of the agent's turn limit (tester max 6 to 8 mutations, worker about 8 files, reviewer 5 explicit check items); the brief names the tool-call limit for the report.
- **Stop-ready boundaries (W-06, D-18):** keep every ticket boundary compact-ready (`TODO.md`, the ticket, and `HANDOFF.md` current; docs committed; no subagent running). Ask the owner to run `/compact` when context reaches 50% or more (D-18). When the platform shows a quota or usage-limit notice, finish only the piece in hand, update the ticket, `TODO.md`, and `HANDOFF.md`, commit docs, and stop with a report of what is left.
- **Session report:** at session end the router writes `docs/sessions/Session_<date>_<topic>.md`: tickets finished, decisions, Inbox findings, and spawn/retry counts per ticket (W-07).

## Still needs owner approval
Production deploy to the VPS at Hostinger, any change to production data, `reset --hard`, force-push, bulk deletes beyond your own test data, deleting or weakening tests, global installs, costs, and any item with status `Waiting decision`. Merging into the working branch and pushing are done by the router. Subagents never commit, push, or merge.

## Known limits
- `.agents/hooks.json` blocks `read_file` on secret `.env` files via `node ../tools/env-guard.js` (allowing `.env.example`, `.env.sample`, and `.env.template`). It intentionally does not intercept `run_command` or write tools so it never overrides Antigravity's Tool Execution Policy or blocks legitimate shell commands; `cat .env` through the shell still prompts under your normal policy. Commits by subagents are caught by the router's `git log` check after each ticket, not by a global deny, because a global deny would also block commits the owner orders in the main session.
- The router's `edit_file`/`write_file` tools cannot be limited per path by the platform; the discipline lives in the prompt.
