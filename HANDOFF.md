# HANDOFF: state of the last session

Updated: 2027-01-01. Current state only; older states are in git history. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).**

## Where we are
- **Kelas 0 is told in three moments (D-67).** All four are pushed (`465f15f`, `89a458b`, `9714602`, `4e30237`). The owner approved the example of 0.3 and then asked to go on until Kelas 0 was done, so 0.4 went into the app without an example of its own. Whether the owner has tried 0.4 was not said. The 26 Langkah of Kelas 1 to 8 still have the old telling: a dialog, a sentence on the stage and a result card.
- **0.3:** the activity stayed; one story at the office of a camat. The last screen asks one person at a time, instead of four at once. **0.4:** four screens instead of three: the officers, then the paper for the regent; chairs for one event after the other; one figure of the profile at a time instead of six at once.
- **Why:** after the demo of 2026-12-28 the owner judged that the opening texts did not say who is meant, what happened and what to do, that too much stood on the screen at once, and that the result at the bottom is passed over.
- **The trial, what is recorded:** 10 names on the list, 5 filled in the form. Finished Langkah on 2026-12-30, as an average per agent: 18, 12, 8, 7, and 4 by two agents together. In the form four chose "Bingung" and one "Waktu habis" as the reason to stop; three of those four answered "Tidak" to whether they had been confused or met an error. Four gave the examples 4 or 5 of 5 for closeness to their work, one gave 2. Not proven: that they stopped because of confusion, or that a finished Langkah was understood.

## When the owner says "mulai"
1. Ask whether there are remarks about 0.3 and 0.4 in the app; they come first.
2. **C-17: the clickable example of 1.1 (Tabel Rapi), then wait for the owner.** Skill `interactive-learning-architect` ("The order of work", "Telling it"); play 0.3 or 0.4 once with its journey to see what is meant.
3. Read 1.1: `kelas-1-1.ts`, `langkah-1-1.tsx`, journey `langkah-1-1.mjs`, card `docs/content/v3/05-tabel-rapi.md`, and its question in `00-catatan-per-langkah.md`. Keep its activity; look for screens that are too full.
4. Make the example from the template of the skill, play every way through it, send the HTML file and pictures in a row. The app is not touched before the owner says yes, unless they say to go on.
5. After the yes: build, check ("Done means" in the skill), report. Next in line: 1.2 and the rest of Kelas 1. This order is a proposal; the owner may name another Langkah.

How the owner works on this: they read on the phone while the session runs on the computer, look at pictures, and answer in one or two sentences. Ask one question at the end, with its choices written out. Not possible for now: asking other people to try a Langkah.

## Cleanup (H-03, stage 1, 2026-12-31)
- Unused code, styles, tokens and pictures, the storyboards of v2 and ten finished tickets are gone. What still holds of the storyboards: the end of `docs/content/v3/00-catatan-per-langkah.md`. `research/` stays, without its 15 process records; its limits and gaps are in `FINAL_DELIVERABLES/03_...md`; where to look in it: `docs/curriculum-blueprint.md` section 7. Stage 2, one hook for the saving of all 30 Langkah, and stage 3, one file per Langkah for the browser, are done too. The next stages are in `TODO.md` (H-03) and start only on the word of the owner.
- **Not checked:** a real phone, Safari, a screen reader. At `390x664` these screens still scroll: the leaking roof of 0.1 (about 200 px), Thursday of 0.2 (about 90 px), the officers of 0.4 once all are placed (about 50 px).
- **Do not merge** the branch `claude/kind-babbage-py9963` on origin: it holds D-66, which the owner refused. Most of what was useful in it is done on `main` now.
- Quality gate: `tools/PS-QA.md`; what is open: `node tools/ps-qa.cjs status`. Not tried live: D-69 in Antigravity, and the Git hooks on Linux and macOS.

## Good to know
- The app is online at `https://pintar-stat.bps1310.cloud` and changes only when the owner follows "Publish an update" in `docs/hosting.md`. Which commit is there was not confirmed. Migrations `0006_user_dataku` and `0007_move_opd` came after `db6cb2d`, so the backup of step 1 matters.
- Example files of 0.3 and how they were made: `.verify-runs/contoh-0-3/` (only on this machine). It bundles the logic of the app into the HTML with esbuild, so figures and rules are the same.
- Every Langkah saves through `useLangkahSaving(k, l, ...)`; `use-langkah-saving.test.ts` catches a wrong number and a forgotten Dataku. When a Langkah moves, still check its `stepId` and the key of `useLessonStepPersistence` by hand.
- A new Langkah also needs its line in `src/components/langkah/langkah-player.tsx`; `e2e/langkah-loading.spec.ts` fails without it. A card in `cards/` brings its own styles, because Pustaka shows it without its Langkah. Known cost of the splitting: about 0.25 s more to the next Langkah on a slow phone network. With the connection already off at the tap on "Lanjut", a page that was never visited still ends at the landing page or at the message of `src/app/error.tsx`, whichever the browser has.
- Journeys that use Dataku (4.2, 5.3, 6.2, 7.3, `dataku-accounts`, `pustaka-peringkat-profil`) run one at a time: it is stored per account. The others may run three to five at once. `control.mjs up` refuses while an instance runs: `down` first, or the old build is tested.
- Practice at OPD, INDAH, ROMANTIK and the DDA: `docs/research/bps-answers-2026-12.md`. Open at BPS: whether the regency has set yearly dates (Perbup 13/2026, not verified).
- Participant documents are in `docs/others/`, ignored by git; names and phone numbers stay out of the repo. Only on this machine, ignored by git: `.verify-runs/aset-3d/` (how the pictures are made; the canal of 0.2 is `GRUP=d`) and `.verify-runs/ui-03-ref/ikon-src/`.

## Open for the owner
- Quality gate: checks on the GitHub side too (D-68)? Are 40 lines and 3 files the right limit for a small change (D-69)?
- `PRD.md` FR-10 describes a Beranda that was replaced on 2026-12-22; FR-07 asks for a ranking that leaders open without signing in, which does not exist. Text or app?
- Hosting (`tickets/O-02.md`): a copy of the backups outside the server, both repositories to private, the access log of nginx. The list of OPD for the registration (`tickets/F-01.md`), and the direction for the sign-in illustrations (S-03): ask before any work on them.
- Remarks from the trial about Profil, Peringkat, the sounds and the registration, if there are any. Wanted after the demo, without tickets: badges for what people do, some of them hidden; a reason to come back every day ("one case a day").
- C-03 (storyboards for Kelas 4 to 8 of v2) is outdated since D-46: drop it? Show the 30 materials to BPS with one question: which of these does an agent not do, and what is missing?
