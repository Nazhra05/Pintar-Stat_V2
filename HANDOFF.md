# HANDOFF: state of the last session

Updated: 2026-12-17. Active working branch: `chore/verification-reset` (from `feat/research-v2-app` `27a3d1d`; not merged and not pushed yet). Worktree: `_wt/verification-reset`, with its own `node_modules` from `npm ci`.

## Current state (verified 2026-12-17)
- **W-12 (verification reset, `c61ecd4`):** `tools/guard.sh`, `tools/verify.sh`, and the five obra/superpowers skills are removed. The router runs each ticket's `## Verify` commands itself, checks `git diff --stat` against `Allow`, and proves user-facing behaviour with `verify-pintar-stat`.
- **V-01 (`75f9f43`):** `.claude/skills/verify-pintar-stat/` exists and ran end to end once (run `2026-12-17T02-02-57-993Z`). It launches on port 3100 from a worktree against the disposable database `pintar_stat_verify` (created once by the owner, owned by `pintar_stat`), and keeps evidence in `<primary checkout>/.verify-runs/`. Tested journeys: `onboarding.mjs` (desktop and mobile) and `learning-step.mjs` (desktop). Feature map: onboarding, learning-step, practice, job-aids, profile-settings.
- **Until this branch is merged into `main`,** the primary checkout's `.gitignore` lacks `.verify-runs/`, so `git status` there shows it as untracked.
- **New board:** `TODO.md` has an empty execution order and three Inbox findings from V-01 (worktree junction breaks Turbopack, seed `new` progress mismatch, possibly stale E2E Flow 2). The previous board is in `git show c61ecd4:TODO.md`.
- **Product:** unchanged since 2026-12-08 (L-17 to L-19 done on `feat/research-v2-app`).
- **Ports:** the owner's dev server runs on port 3000 in the main checkout. Agent dev servers, verification, and E2E use port 3100 from a worktree.

## Next step
- Owner: decide how `chore/verification-reset` lands (merge into `feat/research-v2-app`, then `main`) and triage the three Inbox findings.
