# HANDOFF: state of the last session

Updated: 2026-12-17. Working branch: `main`, pushed to `origin` = `https://github.com/Nazhra05/Pintar-Stat_V2` (only `main` is pushed, W-13). The former remote is `v1` (`Nazhra05/pintar-stat`, read only).

## Current state (verified 2026-12-17)
- **`main` now holds the whole V2 line:** the former `feat/research-v2-app` (L-17 to L-19), W-12 (guard and verify scripts removed), V-01 (`verify-pintar-stat` skill), U-34 (onboarding HIGH accessibility fixes), U-35 (new logo, favicon, navigation logo), U-36 (PWA and Apple icons).
- **Local database:** `pintar_stat` needs migration `0002` after this merge (`npm run db:migrate` in the primary checkout).
- **Verification:** `.claude/skills/verify-pintar-stat/` on port 3100 from a worktree against `pintar_stat_verify`; evidence in `<primary checkout>/.verify-runs/`.
- **Ports:** the owner's dev server runs on port 3000 in the primary checkout; agent dev servers, verification, and E2E use port 3100 from a worktree.
- **Brand assets:** `references/brand/pintar-stat/` (primary logo and brand mark in colour, black, white; README explains use).
- **Curriculum v2 (D-32, 2026-12-17):** `docs/curriculum-blueprint.md` replaces the GSBPM-per-Kelas blueprint: Part A "Kenal Data" (Kelas 0 to 3) and Part B "Kerjaku sebagai Agen" (Kelas 4 to 8), 31 Langkah, personalized by OPD sector and one own dataset. `PRD.md` is v5.3. The code still runs the old `MOD-00` to `MOD-06` until new Kelas replace them.
- **Board:** `TODO.md` execution order is C-02 (Part A storyboards), L-20 (first v2 Langkah built), C-03 (Part B storyboards). C-01 is done: the blueprint section 9 holds working answers (walidata Diskominfo, submission via SIPD-RI e-Walidata, 7 kecamatan confirmed, 6 sector packs, placement later, Part A stays 4 Kelas). The Inbox findings from V-01, U-34, U-35 remain.

## Next step
- Claude: C-02 storyboards for Part A are approved (`docs/content/README.md` indexes them); next L-20 (build Langkah 1.2), then C-03. Owner: optionally ask BPS staff the 3 follow-up questions in blueprint section 9; triage the Inbox when convenient.
