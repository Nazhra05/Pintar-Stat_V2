# HANDOFF: state of the last session

Updated: 2026-12-30. Current state only; older states are in git history.

## Where we are
- **The trial of 2026-12-28** (10 names invited, 5 answers): people were curious, but 4 of 5 stopped because they were confused. The owner found the reason: every screen was a task of its own, without a situation, a problem, or a reason why it is up to the learner, and the story changed from screen to screen. Clearer sentences (C-14, D-65) had not helped.
- **D-66 answers it:** a Langkah is one job from start to end (`interactive-learning-architect`, `DESIGN.md`).
- **1.2 (Satuan) is the first one rebuilt that way** (branch `claude/kind-babbage-py9963`): fence, water for the workers, materials on the trucks, last orders. Journey passes at both viewports in Chromium; not tried by a learner, not on a real phone, not on the server.
- The other 29 Langkah still have the old form (`onStage` without `story`). Of the 84 steps from one screen to the next, 1.2 included as it was, 6 carried the story on, 35 kept the place with a new case, 43 changed the story (our own judgement).

## Next
1. The owner reads and tries 1.2. Remarks change D-66 before anything else is rebuilt.
2. One or two people who do not know the app try it. Ask at every screen: "Apa yang sedang terjadi, dan kenapa kamu yang harus mengerjakannya?"
3. Then the rest, story first, starting with what new people meet: 0.1, 0.2, 0.3, 0.4, 1.1, 1.3, 1.4. 1.4 and 4.1 already have one setting and mostly need the links; 0.1, 3.2, 3.3, 6.1, 7.1, 7.4, 7.5, 8.2 and 8.3 need a new story.

## Findings of the trial, not fixed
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
