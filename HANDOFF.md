# HANDOFF: state of the last session

Updated: 2026-12-31. Current state only; older states are in git history. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).**

## Where we are
- **0.1 and 0.2 are told in three moments (D-67)** and pushed (`465f15f`, `89a458b`): told, done, told what came of it. The owner approved both as clickable examples first, and wants the other Langkah to follow in the next sessions. The other 28 still have the old telling: a dialog, a sentence on the stage and a result card.
- **Why:** after the demo of 2026-12-28 the owner judged that the opening texts did not say who is meant, what happened and what to do, that too much stood on the screen at once, and that the result at the bottom is passed over.
- **The trial, what is recorded:** 10 names on the list, 5 filled in the form. Finished Langkah on 2026-12-30, as an average per agent: 18, 12, 8, 7, and 4 by two agents together. In the form four chose "Bingung" and one "Waktu habis" as the reason to stop; three of those four answered "Tidak" to whether they had been confused or met an error. Four gave the examples 4 or 5 of 5 for closeness to their work, one gave 2. Not proven: that they stopped because of confusion, or that a finished Langkah was understood.

## When the owner says "mulai"
**C-17: the clickable example of 0.3 (Sensus, Survei, Kompromin), then wait for the owner.**
1. Read the skill `interactive-learning-architect` ("The order of work", "Telling it"), and play 0.2 once with its journey to see what is meant.
2. Read 0.3: `kelas-0-3.ts`, `langkah-0-3.tsx`, journey `sensus-survei-kompromin.mjs`, and its lines in `docs/content/v3/00-catatan-per-langkah.md`. It has no card in `docs/content/v3/`.
3. **Keep its activity:** it is the first Langkah the owner really liked (2026-12-24). Only the telling changes: one place and one stretch of time, headings that say what to do, people who say what was missing, one request at a time on the last screen.
4. Make the example from the template of the skill, play every way through it, send the HTML file and pictures in a row. The app is not touched before the owner says yes.
5. After the yes: build, check ("Done means" in the skill), report. Commit and push when the owner says so, as with 0.1 and 0.2.
Next in line: 0.4, then Kelas 1. This order is a proposal; the owner may name another Langkah.

How the owner works on this: they read on the phone while the session runs on the computer, look at pictures, and answer in one or two sentences. Ask one question at the end, with its choices written out. Not possible for now: asking other people to try a Langkah.

## Checks on 2026-12-31
- After 0.2: unit and integration tests, E2E, type-check, Oxlint and `npx eslint src e2e .claude` pass; journeys `langkah-0-1` and `langkah-0-2` at both viewports, `hints` on mobile. Afterwards: `all-open` and `lazy-learner` play the new telling (the random presser reached the summary of 0.1 and 0.2 in none of three runs each), and the button for the sound, which had got lost with the dialog, stands in the top bar while the story is told (`pustaka-peringkat-profil`).
- **Not checked:** a real phone, Safari, a screen reader. At `390x664` two screens still scroll: the leaking roof of 0.1 (about 200 px) and Thursday of 0.2 (about 90 px).

## Not merged
- Branch `claude/kind-babbage-py9963` on origin (2026-12-30, from a cloud session) removes some 140 outdated documents: the storyboards of v2, finished tickets, session logs, `research/`. Useful, but it also holds **D-66, which the owner refused**: leave that out, and its row C-16 in `TODO.md`. `HANDOFF.md`, `TODO.md`, `DECISIONS.md`, `DESIGN.md` and `AGENTS.md` have changed on `main` since then: keep the version of `main`. Only on the word of the owner.

## Good to know
- The app is online at `https://pintar-stat.bps1310.cloud` and changes only when the owner follows "Publish an update" in `docs/hosting.md`. Which commit is there was not confirmed. Migrations `0006_user_dataku` and `0007_move_opd` came after `db6cb2d`, so the backup of step 1 matters.
- When a Langkah moves, check `completeLangkah(k, l)` and `stepId` in its file: the type-check does not catch a wrong number.
- Journeys that use Dataku (4.2, 5.3, 6.2, 7.3, `dataku-accounts`, `pustaka-peringkat-profil`) run one at a time: it is stored per account. The others may run three to five at once. `control.mjs up` refuses while an instance runs: `down` first, or the old build is tested.
- Practice at OPD, INDAH, ROMANTIK and the DDA: `docs/research/bps-answers-2026-12.md`. Open at BPS: whether the regency has set yearly dates (Perbup 13/2026, not verified).
- Participant documents are in `docs/others/`, ignored by git; names and phone numbers stay out of the repo.
- Only on this machine, ignored by git: `.verify-runs/aset-3d/` (how the pictures are made; the canal of 0.2 is `GRUP=d`) and `.verify-runs/ui-03-ref/ikon-src/`.

## Open for the owner
- Hosting (`tickets/O-02.md`): a copy of the backups outside the server, both repositories to private, the access log of nginx.
- The list of OPD for the registration (`tickets/F-01.md`), and the direction for the sign-in illustrations (S-03): ask before any work on them.
- Remarks from the trial about Profil, Peringkat, the sounds and the registration, if there are any.
- Wanted after the demo, without tickets: badges for what people do, some of them hidden; a reason to come back every day ("one case a day").
- C-03 (storyboards for Kelas 4 to 8 of v2) is outdated since D-46: drop it?
- Show the 30 materials to BPS with one question: which of these does an agent not do, and what is missing?
