# HANDOFF: state of the last session

Updated: 2026-12-17. Active working branch: `chore/verification-reset` (from `feat/research-v2-app` `27a3d1d`; not merged and not pushed yet).

## Current state (verified 2026-12-17)
- **W-12 (verification reset, `c61ecd4`):** `tools/guard.sh`, `tools/verify.sh`, and the five obra/superpowers skills are removed. The router runs each ticket's `## Verify` commands itself, checks `git diff --stat` against `Allow`, and proves user-facing behaviour with the project skill `verify-pintar-stat` (not generated yet, see V-01).
- **New board:** `TODO.md` was reset; the previous board, including its Inbox findings, is in `git show c61ecd4:TODO.md`.
- **Product:** unchanged since 2026-12-08 (L-17 to L-19 done on `feat/research-v2-app`). The owner walkthrough of `/belajar/MOD-01` Langkah 1 and 2 did not happen and is no longer on the board.
- **Ports:** the owner's dev server runs on port 3000 in the main checkout. Agent dev servers, verification, and E2E use port 3100 from a worktree (`AGENTS.md`, pitfall 2026-12-17).
- **Global tooling:** poteto's `create-verification-skill` and `maintain-verification-skill` plus the Claude Code adapter (`~/.claude/docs/harness/claude-code.md`) are installed in `~/.claude/`.

## Next step
- V-01 (generate `verify-pintar-stat`): run `create-verification-skill` against this repo and prove the generated skill once end to end.
