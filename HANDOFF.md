# HANDOFF: state of the last session

Updated: 2026-12-18. Work branch: `feat/v2-kelas-0-pilot` (local, committed; based on `docs/c-02-part-a-storyboards`, neither merged into `main`). Only `main` is pushed to `origin` (W-13).

## Current state (verified 2026-12-18)
- **Reset (D-33):** all learning code tied to the old curriculum is removed, and migration `0003` drops five tables. Run `npm run db:migrate` then `npm run db:seed` in the primary checkout before `npm run dev` on port 3000; the old database shape breaks the new code.
- **Pilot built (L-20):** Kelas 0 "Datamu Sudah Statistik" with Langkah 0.1 to 0.3 (`/belajar/kelas-0/langkah-N`), Beranda, Belajar, Pustaka. Langkah 0.4 shows "Segera hadir".
- **Audit done (H-01):** `reports/2026-12-18-learning-and-harness-audit.md` covers why learning quality and tokens went wrong, the competency boundary, the curriculum changes, the Learning Design Card and rejection tests, the harness for Claude Code plus Antigravity (Super-set and ICM compared), the documents, the roadmap and the validation plan. Owner answers of 2026-12-18 are folded in (section B). Nothing in it is applied yet.
- **New sources converted (H-01 question 4, done):** `docs/kurikulum/uu-28-2026-satu-data-indonesia.md` and `docs/kurikulum/pedoman-lan-konten-pembelajaran.md`, both indexed in `docs/kurikulum/README.md`. Each starts with a section map (pages and Pasal ranges). The UU PDF is a scan: its text was rebuilt with Windows OCR and checked against page images where readings differed; quote from the PDF for anything official. Penjelasan Pasal 139 lists the revoked Perpres (39/2019, 82/2023, 83/2025); PerBPS is not named. Pasal 40 makes BPS the Pembina Data Statistik.
- **Sources locked (D-34, H-01 question 5 answered):** BPS staff said nothing is converted to UU 28/2026 yet; during the transition the current rules stay in use. The official documents in `docs/kurikulum/` and the PerBPS they cite are the source of truth for the audit and content; the UU is kept for the later adoption phase. The blueprint claim "PerBPS 10/2023 replaced 4/2021" is marked unverified (`modul-01` cites 4/2021).
- **Design:** `PRODUCT.md` and `.impeccable/surfaces/src-app-belajar.md`.

## Next step
- **Owner's chosen order (2026-12-18):** audit the material before validating or timing what is built. Sequence: (1) lock sources: done (PDF conversion, D-34); (2) lock the competency boundary: done (D-35, blueprint section 2), with the Learning Design Card and rejection tests added to `docs/content/README.md`; (3) **next:** audit each Langkah, starting with the built 0.1 to 0.3 (no rewrite before the audit says so) against rejection tests and sources, which fixes the final Langkah count; (4) then cards with minutes, pilot fixes, stopwatch try-out, and JP.
- **JP idea from the owner:** measure real minutes per Langkah (stopwatch try-out), sum per Kelas, convert to JP. Under the LAN guideline: microlearning at most 3 JP, formula `JP = (total minutes x number of activities) / 135`; macrolearning (at least 4 JP) follows agency policy. Do not time the pilot before step 3.
- **Still open from H-01:** immediate items 2 to 5 and structural items 6, 7 and 9 each need the owner's yes (items 1 and 8 done in D-35); JP accounting (per Kelas or whole app).
- **Reported, not fixed:** `docs/curriculum-blueprint.md` section 6 says "31 Langkah" but its tables list 34.
- Owner still to decide: Oxlint, the pilot copy in the `TODO.md` Inbox, and merging this branch (C-02 branch first).
