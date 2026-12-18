# HANDOFF: state of the last session

Updated: 2026-12-18. Work branch: `feat/v2-kelas-0-pilot` (local, committed; based on `docs/c-02-part-a-storyboards`, neither merged into `main`). Only `main` is pushed to `origin` (W-13).

## Current state (verified 2026-12-18)
- **Reset (D-33):** all learning code tied to the old curriculum is removed, and migration `0003` drops five tables. Run `npm run db:migrate` then `npm run db:seed` in the primary checkout before `npm run dev` on port 3000; the old database shape breaks the new code.
- **Pilot built (L-20):** Kelas 0 "Datamu Sudah Statistik" with Langkah 0.1 to 0.3 (`/belajar/kelas-0/langkah-N`), Beranda, Belajar, Pustaka. Langkah 0.4 shows "Segera hadir".
- **Audit done (H-01):** `reports/2026-12-18-learning-and-harness-audit.md` covers why learning quality and tokens went wrong, the competency boundary, the curriculum changes, the Learning Design Card and rejection tests, the harness for Claude Code plus Antigravity (Super-set and ICM compared), the documents, the roadmap and the validation plan. Owner answers of 2026-12-18 are folded in (section B). Nothing in it is applied yet.
- **New sources:** `docs/kurikulum/sumber-pdf/UU Nomor 28 Tahun 2026.pdf` (UU SDI; revokes Perpres 39/2019, Pasal 139) and the LAN guideline `567. Keputusan Kepala LAN ...pdf` (JP rules). Both are read in the audit, not yet converted to Markdown.
- **Design:** `PRODUCT.md` and `.impeccable/surfaces/src-app-belajar.md`.

## Next step
- **First, ask the owner (H-01, still open):** "Shall I apply the audit's immediate items 1 to 5 (documents and process only) and convert the UU and LAN PDFs to Markdown?" Do nothing from the audit until the owner answers.
- The audit's other open questions stay open: JP accounting (per Kelas or whole app), whether PerBPS 4/2020 and 5/2020 still apply, and structural items 6, 8 and 9.
- Owner still to decide: Oxlint, the pilot copy in the `TODO.md` Inbox, and merging this branch (C-02 branch first).
