# HANDOFF: state of the last session

Updated: 2026-12-18. Work branch: `feat/v2-kelas-0-pilot` (local, uncommitted at hand-off; based on `docs/c-02-part-a-storyboards`, which is also not merged into `main`). Only `main` is pushed to `origin` (W-13).

## Current state (verified 2026-12-18)
- **Reset (D-33):** all learning code tied to the old curriculum is removed (modules `MOD-00` to `MOD-06`, labs, diagnostic `/mulai`, Alat Kerja, Kesiapan Tim, old Saya and Beranda) with migration `0003` dropping five tables. Run `npm run db:migrate` then `npm run db:seed` in the primary checkout after merging; the owner's port 3000 server on the old code will break until then.
- **Pilot built (L-20):** Kelas 0 "Datamu Sudah Statistik" with Langkah 0.1 to 0.3 (`/belajar/kelas-0/langkah-N`), Beranda, Belajar, Pustaka. Langkah 0.4 shows "Segera hadir".
- **Design:** `PRODUCT.md` and the surface brief `.impeccable/surfaces/src-app-belajar.md` (readout above, worksheet below). UI identity uses the logo colours; function colours stay conventional; palette not final.
- **Evidence:** type-check, lint, `npm test` (54 tests, DB tests against `pintar_stat_verify`), `npm run build`, `npm run test:e2e` (6 passed), and `verify-pintar-stat` journey `journeys/kelas-0.mjs` passing at 1440x900 and 390x844.
- **Ports:** owner on 3000 in the primary checkout; agent verification on 3100 from `_wt/L-20-app`.

## Next step
- Owner: try the pilot, review the texts listed in the `TODO.md` Inbox, decide on Oxlint, then say whether to commit and merge (C-02 branch first, then this branch).
- Claude: after the owner's review, plan the next Langkah (0.4, then Kelas 1) or adjust the pilot.
