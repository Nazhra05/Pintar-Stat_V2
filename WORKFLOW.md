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
| worker | `flash` | implement one ticket in the primary checkout on `main` (D-37) | only files in Allow, no commit |
| tester | `flash` | red-green tests, mutation checks in the assigned workspace | only test files |
| reviewer | `inherit` (Gemini 4 Neon) or `flash` (Gemini 4 Hydrogen), by risk tier (below) | read-only review of ticket + diff in the assigned workspace | no writes, no test runs |
| Explore | `flash_lite` | locate (`path:line`) | not for judging logic or security |
| designer | `flash` | build the UI of a ticket after the worker, and check it in the browser | only files in Allow, no commit |

In Claude Code only `worker`, `designer`, and `reviewer` exist (`.claude/agents/`, model Sonnet; auth and security reviews, and the building of a Langkah (D-47), use the model of the main session). A Langkah is built by `worker`, never by `general-purpose`. The worker also writes the tests, and the main session runs the red-green and mutation checks. If a role cannot run, say so in the report; whoever does the work instead keeps its checks. Wherever this file names a Gemini model or `invoke_subagent`, that is Antigravity.

## Feature flow (D-41)
Small work skips this: the main session does it alone, without a ticket, but not without the reviews of the "Quality gate". A large feature runs one role at a time:
1. **Plan.** Main session writes the ticket: goal, `Allow`, `Verify`. It locates files by search and does not read whole files.
2. **`worker`:** logic and tests. Main session reruns `Verify`.
3. **`designer`:** UI, checked in the browser at both viewports. Main session reruns the journeys and reads only PASS or FAIL.
4. **`reviewer`, code quality,** as soon as the code is ready. It does not wait for the owner.
5. **Owner looks at the first version.** Tweaks go back to the role that owns them.
6. **`reviewer`, UI quality,** in a separate run after the owner has looked. Fix only findings about this feature; the rest goes to the Inbox. After a fix the reviews of the new revision follow.
The ticket review by risk tier (W-05) is separate and stays before the commit.

**Switching between Claude Code and Antigravity.** After every finished role the main session updates `## Progress` in the ticket (3 to 5 lines: done, not tested yet, next step), because a quota limit can end a session without warning. Unfinished work stays uncommitted; the next tool reads the ticket and `git diff`. Only one tool edits code at a time.

## Quality gate (D-68, D-69)
The one place for who checks what. Hooks in both clients and in Git enforce it; commands, limits and how to record a review: `tools/PS-QA.md`.

**Every writer of code** (main session, `worker`, `designer`, `tester`), also for a one-line fix:
1. **Before:** search for logic that already does this, also in the neighbouring Langkah, and use it. Load `deslop`, plus the skill of the surface (`AGENTS.md`, "Skills and roles").
2. **While writing:** nothing for later, no layer for compatibility nobody needs, no dead code, nothing outside the task. Unrelated code is not refactored.
3. **After the last edit, before anybody else looks:** read the whole change, new files too, and record `self` with one line of evidence: a place and what was found and done there, or one pattern that was checked and why it stays. "Done" is no evidence.
4. **When a finding is fixed:** look for the same mistake in its neighbours, write the examples that fail first (also the forms nobody mentioned, such as `-r` beside `-rf`), and ask whether the part can be deleted instead of getting another case. A fix changes only what the finding is about; a new idea is a new change.

**Reviews of a change of code**
| Review | Who | When it is due |
|---|---|---|
| `self` | the writer | after the last edit |
| `code` | a separate `reviewer`, with `thermo-nuclear-code-quality-review`; the model follows the risk tier below | as soon as `self` is recorded; for everything but a small ordinary change |
| `ui` | a separate `reviewer`, with `better-interface` and only the `better-*` skills the change touches | when a screen changed, after the owner has looked; not for a small ordinary change |
| `checks` | `node tools/ps-qa.cjs verify` | after the last edit |

- **Small and ordinary (D-69):** at most 40 changed lines (added and removed ones both count, so 20 rewritten lines) in at most 3 files of `src/`, `e2e/` or the journeys, no new file except a test, and nothing that reaches everybody: `src/app/` (every page checks the access itself), accounts and sign-in, database and migrations, the ranking, the shared learning logic, the shells (`components/shell/`, `langkah/ila/`), configuration, or this gate. Then `self` and `checks` are enough. The gate counts; a kind of file it does not know is never small. Added test lines are free, removed ones count. Do not cut a larger change into small ones.
- **The first review reads everything** and searches widely: all it finds belongs in one round. Each finding goes on record (`record finding block` or `note`): `block` for wrong behaviour, a hole, or a structure that has to change now; `note` for the rest, which goes to the Inbox. A finding outside the ticket is a `note`.
- **The next review reads what is different** (`inspect --since`), the code that uses it, and the open findings. It does not judge the rest again. The gate asks for a whole review when more than half of the change is different or the starting point moved; the reviewer does so too when a fix changes the architecture. A review that needs more than this takes it: tokens are no reason for a pass.
- **Start a new `reviewer` for the next round** instead of waking the old one: what it needs is on record, and an old one carries its whole past into every step.
- A review belongs to one revision. Any later edit of code asks for it again. A screenshot that was looked at is not a code review, and a journey that passes is not a judgment of the interface.
- **Waiting reviews** are written in `## Progress` of the ticket (what, for whom, what starts it) with one line in `HANDOFF.md`. The gate shows them at the start of the next session. Until then the work is "open", not "verified".
- **Check, commit and push are three separate commands.** Read the result of each before the next. Checks never write to Git.
- In reports, keep apart: loaded, called, applied with evidence, not available, not verified.

## Ticket lifecycle
`Ready` -> `In progress` (`git status` baseline noted) -> `Review` (worker/tester done) -> `Verified` (Verify commands, scope check, and reviewer clean) -> `Merged` (committed on `main`) -> `Done` (delete the ticket file after the push; git keeps it). When `tester` runs before `worker` to write a red test, the router runs the new test and confirms it fails (red) before dispatching `worker` to make it green. Two failures: the router takes over, splits the ticket, or diagnoses and writes a new fix brief (raising the worker model to `inherit` / Gemini 4 Neon if needed); no third identical attempt without a diagnosis, and the router does not stop to wait for the owner (W-06).

### Queue, merge, and push (W-06)
- The router runs the "Execution order" in `TODO.md` until it is empty, without `Ready` per ticket. Inbox or `Proposed` items may be promoted to the next ticket when they need no owner decision and are not irreversible; the reason goes in one line in the queue.
- Commit on `main` without approval after the Verify commands, the scope check, and the reviewer are clean, staging only the ticket's `Allow` files. A commit counts as successful when the suite after it is green and test data is cleaned; only then is another ticket committed or started.
- Push automatically after a ticket when the repo has a remote. Small tickets may share a push with the next one; no unpushed working-branch commits at session end. Docs are committed at the end of each ticket.
- Remote and branches (W-13, D-37): `origin` is `https://github.com/Nazhra05/Pintar-Stat_V2` and only `main` is pushed. All work happens directly on `main` in the primary checkout; no worktrees and no work branches. The previous repository stays reachable as the remote `v1` for reading only.
- Report to the owner: one concise summary (max 8 to 10 lines) per ticket pair and one when the queue is empty, always writing `<ID> (<short title>)` instead of a bare ID, with 3 bullets: (1) **Done**, (2) **Next** (plus `/compact` reminder only at 50% context or more per D-18, or `/clear` when switching to an unrelated task), and (3) **Needs your decision**.

### Reviewer risk tier (W-05)
| Ticket type | Reviewer (`Model`) |
|---|---|
| Auth, session, authorization, security | `inherit` (Gemini 4 Neon; or `pro` if main session is not Neon) |
| E2E, tests, ordinary logic | `flash` (Gemini 4 Hydrogen) |
| Text or docs only | none |

One round of fixes for reviewer findings may be verified by the router without a second review, as long as each finding gets evidence (command output or code line). Exception: auth, session, authorization, and security tickets are always reviewed again.

### Execution tiers by risk (W-10, amended by D-30)
Risk tier controls **verification and review rigor**. Every tier runs on `main` in the primary checkout (D-37).
| Tier | Scope | Verification and review flow |
|---|---|---|
| Tier 0 (Trivial) | Text, docs, small config, one-file copy without logic | `Executor: router` directly, no scoper/reviewer; run relevant verify/suite |
| Tier 1 (Standard) | Routine features, UI/visual iterations, ordinary bugs, bounded refactors | `scoper` (when paths are unknown) + `worker` + Verify commands + scope check + `verify-pintar-stat` for user-facing changes + `flash` reviewer (Gemini 4 Hydrogen) + commit on `main` |
| Tier 2 (High-risk) | Auth, session, authorization, security, database migrations, critical business logic | `scoper` + `tester` (red) + `worker` (green) + `tester` (mutation check for security) + Verify commands + scope check + `verify-pintar-stat` for user-facing changes + `inherit` reviewer (Gemini 4 Neon, always re-reviewed after fixes) + commit on `main` |

### Execution on `main` (D-37, supersedes the isolated execution of D-30)
All work runs as Direct Execution in the primary checkout on `main`. Safety guardrails (mandatory before editing):
1. Inspect `git status`, the current branch, and pre-existing modifications before editing; note pre-existing dirty files in the ticket.
2. Never assume all dirty files belong to the current task; never overwrite uncommitted owner changes.
3. Parallel writers (router, worker, or tester) only when their `Allow` lists share no file; otherwise one writer at a time.
4. Never run destructive git operations (`git reset --hard`, `git clean -fd`) without explicit owner authorization.
5. Stage and commit only the ticket's `Allow` files (`git add -- <files>`, never `git add -A` while unrelated files are dirty).
6. The owner's `next dev` on port 3000 serves this folder and reloads on every edit; after a migration or a `package.json` change, tell the owner to rerun `npm run db:migrate` or restart the server.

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
- `vault.sh sync|status|link <dir>|init <dir> [--link]|inbox <domain> <issue> [context] [idea]`: optional external Agent Vault helper (W-11). Reads `AGENT_VAULT_PATH` or gitignored `tools/workflow.local.conf` (`VAULT_PATH`); `sync` mirrors `*.md` files read-only into gitignored `.vault-cache/` and exits `0` quietly when unconfigured; `init <dir> [--link]` creates a minimal 3-file starter vault (`index.md`, `_TEMPLATE.md`, `_INBOX.md`) outside the repo without overwriting existing files; `inbox` appends one formatted note to `<vault>/_INBOX.md` (never touches active rules; run only after explicit owner approval).
- `ps-qa.cjs` and `ps-qa/`: the quality gate for Claude Code, Antigravity and Git (`PS-QA.md`).
- `env-guard.js`: `PreToolUse` hook script configured in `.agents/hooks.json` (`matcher: "read_file"`, relative path `node ../tools/env-guard.js`) that blocks reading secret `.env` files while allowing `.env.example`, `.env.sample`, and `.env.template`.

## Parallel limits and shared resources
- Max 2 subagents at once, only for truly independent tickets. The one exception: 3 that build an approved Langkah each (D-47 item 7). This is the only place for these numbers. Small tickets (text, one line) are done by the router directly (`Executor: router`).
- Shared resources (only one ticket at a time may use each): the local PostgreSQL database (used by `*.integration.test.ts` and E2E), and port 3100 (the `verify-pintar-stat` server).
- The final verification (full suite before merge) runs only when no other ticket is running.
- A failure that disappears on rerun goes to the Inbox (`docs/INBOX.md`); it is not ignored.

## Checks before starting
Add a line here for every pre-condition proven by a failed run; delete it once the cause is fixed.
- Always run shell tools via `& "C:\Program Files\Git\bin\bash.exe" tools/<script>.sh` (or `bash tools/<script>.sh`).

## Context and tokens
- The router reads `TODO.md`, the active ticket, and subagent reports (max 40 lines). It does not read transcripts or full diffs.
- Live state is in the ticket files, so `/compact` at a ticket boundary (or `/clear` when switching to an unrelated task) loses nothing. Keep always-read docs lean: cap `TODO.md` `## Done log` to the latest 10 to 15 entries (archive older entries to `docs/DONE_ARCHIVE.md` or rely on `git log`), keep `HANDOFF.md` under 40 lines (current state only), and batch closely related small Tier 1 tweaks into one ticket rather than paying separate spawn costs for each.
- Subagents do not see the conversation; all context is in the ticket. Keep router briefs lean (D-29): state only the owner's cleaned-up request, narrow `path:line` target files, and (for design tasks) exact visual reference file paths so `worker` and `reviewer` inspect the references directly instead of relying on router prose.
- **Optional Agent Vault (W-11, amended by D-29):** at session start the router runs `vault.sh sync` once (exits 0 quietly if no vault is configured). When `.vault-cache/index.md` exists, `scoper` performs a two-tier lookup (`index.md` -> matching `<domain>/index.md` by `Trigger`) and records exact `<repo-root>/.vault-cache/<domain>/<rule>.md` file paths (at most 2 to 3) in the ticket's `## Context` without summarizing them. `worker` and `reviewer` read those full rule files directly via `read_file`, and may self-trigger during execution by checking `<repo-root>/.vault-cache/<domain>/index.md` if a new concern arises (opening only the matching rule file, never the entire vault). Project docs always override vault rules; active vault rules stay 100% read-only from the project, and the router appends a 1-line candidate via `vault.sh inbox` only after explicit owner approval.
- Budget per ticket is in the ticket (`maxTurns`, retry max 2). Ticket size follows W-07: fits in about 60% of the agent's turn limit (tester max 6 to 8 mutations, worker about 8 files, reviewer 5 explicit check items); the brief names the tool-call limit for the report.
- **Stop-ready boundaries (W-06, D-18):** keep every ticket boundary compact-ready (`TODO.md`, the ticket, and `HANDOFF.md` current; docs committed; no subagent running). Ask the owner to run `/compact` when context reaches 50% or more (D-18). When the platform shows a quota or usage-limit notice, finish only the piece in hand, update the ticket, `TODO.md`, and `HANDOFF.md`, commit docs, and stop with a report of what is left.
- **Session report:** at session end the router writes `docs/sessions/Session_<date>_<topic>.md`: tickets finished, decisions, Inbox findings, and spawn/retry counts per ticket (W-07).

## Still needs owner approval
Production deploy to the VPS at Hostinger, any change to production data, `reset --hard`, force-push, bulk deletes beyond your own test data, deleting or weakening tests, global installs, costs, and any item with status `Waiting decision`. Committing on `main` and pushing are done by the router. Subagents never commit, push, or merge.

## Known limits
- The limits of the quality gate are in `tools/PS-QA.md`, "What it does not prove".
- `env-guard` in `.agents/hooks.json` blocks `read_file` on secret `.env` files via `node ../tools/env-guard.js` (allowing `.env.example`, `.env.sample`, and `.env.template`). It intentionally does not intercept `run_command` or write tools (the quality gate, a separate entry in the same file, does) so it never overrides Antigravity's Tool Execution Policy or blocks legitimate shell commands; `cat .env` through the shell still prompts under your normal policy. Commits by subagents are caught by the router's `git log` check after each ticket, not by a global deny, because a global deny would also block commits the owner orders in the main session.
- The router's `edit_file`/`write_file` tools cannot be limited per path by the platform; the discipline lives in the prompt.
