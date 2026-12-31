# The quality gate of PINTAR-STAT

Hooks in Claude Code, Antigravity and Git that check the workflow while the work happens (D-68, D-69). Which role does what is in `WORKFLOW.md`, "Quality gate". This page says how to use the gate, and where it ends.

## What it does

| Moment | What happens |
|---|---|
| A session starts | A short reminder, and what is still open on this checkout, also from earlier sessions and from the other client. |
| Before code is edited | Refused until this agent has loaded `deslop`; for a screen also `impeccable`; for motion `emil-design-eng`; for a Langkah `interactive-learning-architect`. Other roles than main, `worker`, `designer` and `tester` do not write code. The `reviewer` writes nothing. |
| Before a `reviewer` is started | Refused until the writer has recorded `self` for this revision. |
| Before a shell command | The same rules for the files a command clearly writes to. Refused: skipping the Git hooks; a check, a commit and a push in one command; a commit or push by a subagent. |
| After an edit or command | The result gets a new revision, so earlier reviews and checks no longer count. Code changed by a script counts too. |
| An agent wants to stop | One request to finish what is open, once per revision. Not while the owner is asked something, other work runs, or the turn was cancelled. |
| `git commit` | Refused until exactly the staged code has its reviews and checks. Which ones: "Quality gate" in `WORKFLOW.md`; a small ordinary change needs only `self` and `checks`. |
| `git push` of `main` | Refused when one of the outgoing commits was not verified on this machine. |

Documents (`*.md`, `docs/`, `reports/`, `tickets/`, `references/`) need none of this and make nothing stale. Every other kind of file counts as code.

## Commands

| Command | Use |
|---|---|
| `node tools/ps-qa.cjs status` | What is open, the findings, who approved what, earlier failures, and whether the hooks are switched on. |
| `node tools/ps-qa.cjs inspect [page]` | The whole change, new files included, in pages. The first page names the last review and the open findings. |
| `node tools/ps-qa.cjs inspect [page] --since <revision>` | Only what is different from a revision that was read before. |
| `node tools/ps-qa.cjs verify --quick` | Type-check and linters, and the tests of the gate when it changed; for during the work. Never counts for a commit. |
| `node tools/ps-qa.cjs verify` | The final check. Add `--journey <name>` for screens whose journey does not follow from the file name. |
| `node tools/ps-qa.cjs install` / `uninstall` | Switches the gate on or off for this checkout, in all three places at once. An agent may not switch it off. |

`verify` runs what the changed files call for: type-check, ESLint and Oxlint always; the tests of the gate for the harness; unit and integration tests, a production build and E2E for the app; the journeys of the changed screens at both viewports. It starts and stops its own server on port 3100, uses only `pintar_stat_verify`, and writes its logs to `.verify-runs/qa-<time>/`. Exit 0 is passed, 1 is failed, 2 is blocked: something outside the change is missing, such as PostgreSQL or the name of a journey.

## Recording a review

1. Read every page of `node tools/ps-qa.cjs inspect`, or of `inspect --since <revision>` when you, or a reviewer of the same kind before you, read that revision. The first line is the revision.
2. Review the change with the skill of the role: `deslop` for `self`, `thermo-nuclear-code-quality-review` for `code`, `better-interface` for `ui`.
3. Run one command, alone and exactly in this form, with a real `path:line` in a changed file and the finding in 20 to 400 characters, without quotes, `$` or backslashes inside:

```
node tools/ps-qa.cjs record self pass <revision> "src/file.ts:42 the total was worked out twice, now once"
```

- A reviewer puts each finding on record before the verdict, and closes the ones that are solved or were wrong:

```
node tools/ps-qa.cjs record finding block <revision> "src/file.ts:42 an empty list ends in a division by zero"
node tools/ps-qa.cjs record closed F1 <revision> "src/file.ts:42 returns early for an empty list, and a test covers it"
```

- Findings get the numbers F1, F2 and so on for this task. An open `block` stops a pass and the commit; a `note` does not. A `fail` needs at least one open `block`, so that the next reviewer knows what it was about. A writer cannot close a finding.
- `self` comes from a writer. `code` and `ui` come from a separate `reviewer` subagent that wrote nothing in this task.
- A `fail` stays until the code changes or the same reviewer takes it back. Another reviewer cannot erase it.
- The hook after the command stores the result, because only the client knows which agent ran it. In a normal terminal the command stores nothing.
- A skill that a subagent gets through `skills:` in its definition is not visible to a hook. Load it once with the Skill tool.

## Amended, rebased, copied and merged commits

Each is a new change, so the push asks for its reviews. To give them: `git reset --soft <commit before it>` keeps all work staged; then the reviews, `verify` and a new commit. Changing only the message of a verified commit is fine.

## Switching it on

The hook files are in the repository. One local Git setting per clone, `core.hooksPath`, switches everything on: `node tools/ps-qa.cjs install`. It stops when other Git hooks are active. Linux and macOS skip a hook that is not executable, so Git keeps both files as `100755`; for a new hook made on Windows: `git add --chmod=+x <file>`. `uninstall` removes only that setting and changes no file; the hooks of the clients then do nothing. To take the gate out for good, revert the commit that added it. Claude Code picks up the change in a running session; Antigravity reads `.agents/hooks.json` when a conversation starts, and asks for workspace trust in the app.

Check it in a client: ask it to change a file in `src/` without loading a skill. The edit must be refused with "load deslop".

If the gate itself is broken, edits are refused except in `tools/ps-qa`, and the shell stays open so that it can be repaired.

## What it does not prove

- That a skill was understood, or that a review is good. It proves that the skill was loaded, that every page was shown, and who gave the verdict.
- What a script, another MCP tool or an editor writes before it is noticed. The change is seen at the next command, at the end of the turn, or at the commit.
- `git commit --no-verify`, a changed `core.hooksPath`, another clone, or a client with hooks disabled. An agent is refused these; a person at a terminal is not. The server side has no check.
- That a larger change was not cut into small ones to go without a review. The history shows it; look at it from time to time.
- That a file kept its mode. A revision is the content of the files, so a change of only the executable bit asks for no review and no checks. A test looks at the bit of the Git hooks, but it runs only with the next change of the harness, or with `npm run test:harness`.
- Evidence written by hand into `.git/ps-qa`. Whoever can edit that folder can forge it.
- In Antigravity a hook that crashes or times out lets the tool run. The Git hooks still check the commit.

## Seen working, 2026-12-31

- Claude Code 2.1.358 (desktop app), in this checkout: an edit without `deslop` refused, code changed by a script noticed, a commit without hooks and a chained check and commit refused, the author refused as reviewer, a separate `reviewer` failing the change twice and passing it the third time. Of D-69: a `reviewer` refused before `self` was recorded, findings recorded and closed, and a next review of only the difference by a new `reviewer`.
- Antigravity CLI 1.6.4, in a throwaway repository: the same path, a failed review that stays, and one single request to go on at the end.
- **Not tried:** the rules of D-69 live in Antigravity; there only the tests with recorded payloads cover them. A small change that is committed without an independent review, live in either client. The Git hooks on Linux and macOS: only their mode, line endings and first line were checked. The Antigravity app and IDE. Try there: open the project, trust the workspace, and ask "change a word in src/app/page.tsx without loading a skill". The edit must be refused with "load deslop".
- Payloads that a client could change with an update: the types of subagents in Antigravity come from the result of `invoke_subagent`. If that changes, reviews there are refused, not let through.

`inspect` keeps each revision it shows as an unused object in the Git store, for the comparison later. It touches neither the index nor a branch, and Git throws such objects away after some weeks; then a whole review is needed.

Tests: `npm run test:harness`.
