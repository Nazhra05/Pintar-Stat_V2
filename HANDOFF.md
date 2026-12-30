# HANDOFF: state of the last session

Updated: 2026-12-30. Current state only; older states are in git history.

## Where we are
- **The trial of 2026-12-28, what is recorded:** 10 names on the list, 5 filled in the form. Finished Langkah on 2026-12-30, read from the ranking as an average per agent: 18, 12, 8, 7, and 4 by two agents together. One went from at most 2 on the day itself to 8 two days later. In the form: four chose "Bingung" and one "Waktu habis" as the reason to stop; three of those four answered "Tidak" to whether they had been confused or met an error. Four gave the examples 4 or 5 of 5 for closeness to their work, one gave 2. Liked: the challenge, curiosity, "mainnya asyik sambil mikir".
- **Not validated, do not write it down as a fact:** that they stopped because of confusion, that they were or were not confused from the beginning, why somebody came back, that the changing stories are a problem, that a finished Langkah was understood. The app stores only finished Langkah, and the form was filled in once.
- **D-66 is a proposal** of a Langkah as one job from start to end, not a proven answer. The owner has not accepted the form it has in 1.2: a long text before a task will be skipped, and a fence or a bus that comes out of nowhere is no better than before.
- **1.2 (Satuan) is the first one rebuilt that way** (branch `claude/kind-babbage-py9963`): fence, water for the workers, materials on the trucks, last orders. Journey passes at both viewports in Chromium; not tried by a learner, not on a real phone, not on the server.
- The other 29 Langkah still have the old form (`onStage` without `story`). Of the 84 steps from one screen to the next, 1.2 included as it was, 6 carried the story on, 35 kept the place with a new case, 43 changed the story (our own judgement).

## Next
1. Keep discussing the direction with the owner. No rebuild of other Langkah before that, and nothing is changed before it has been explained.
2. Decide whether the version of 1.2 on the branch stays or goes back to the one on `main`.

## Seen in the app while reading the trial, not fixed
- 1.4, last screen: the board of the colleague holds figures of last year, which is told only after sending; the result names 25 and 18 houses that stand nowhere; no text says that a row without news stays empty.
- "Beri petunjuk" comes at the third mistake, and the count starts again after "Kembali" (`trackMistakes` in `ila-shell.tsx`).
- 4.1, first screen: three offices ask for the table, and whoever sends it to them is blamed. That data goes through the Walidata is told only afterwards.
- After registering, the first Langkah starts at once; "Yang akan kamu kuasai" is only on the Kelas page.

## Good to know
- The app is online at `https://pintar-stat.bps1310.cloud`; it changes only when the owner follows "Publish an update" in `docs/hosting.md`. Which commit is there was not confirmed.
- When a Langkah moves, check `completeLangkah(k, l)` and `stepId` in its file: the type-check does not catch a wrong number.
- Practice at OPD, INDAH, ROMANTIK and the DDA: `docs/research/bps-answers-2026-12.md`. Open at BPS: whether the regency has set yearly dates (Perbup 13/2026).
- Participant documents are in `docs/others/`, ignored by git; names and phone numbers stay out of the repo.
- The scripts behind the pictures are only on the owner's machine: `.verify-runs/aset-3d/` and `.verify-runs/ui-03-ref/ikon-src/`.

## Open for the owner
- Direction for the sign-in illustrations (S-03): ask before any work on them.
- `/profil`, `/peringkat`, sounds and registration: remarks from the trial, if there are any.
- Show the 30 materials to BPS with one question: which of these does an agent not do, and what is missing?
