# HANDOFF: state of the last session

Updated: 2026-12-23. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).** Latest session report: `docs/sessions/Session_2026-12-22_app-shell-redesign-and-illustrations.md`.

## When the owner says "mulai"
**Demo online on 2026-12-28:** 10 agents from 9 OPD, own devices, they judge the whole app. Work through the "Execution order" in `TODO.md`. The owner agreed that every ticket is committed and pushed once its checks and review pass, without asking per ticket; publishing on the VPS still needs the owner. All development tickets (O-01, O-03, O-04, O-05, O-08) are done and pushed.
- **Ask the owner:** the WhatsApp number in the footer and on `/privasi` is the one they gave (`6282180001310`); the link on bps1310.cloud has one zero more. Not confirmed which is right.
- **UI-03 is done (2026-12-23):** Belajar and the Kelas page in Jalur, Kelas, Langkah; opening rule D-43, pictures D-44. Reviewed (code and UI), leftovers in `docs/INBOX.md`. The scripts that draw the SVG pictures and their motion are only on this machine, in `.verify-runs/ui-03-ref/ikon-src/` (ignored by git). The owner may still read the 34 `skill` sentences in `langkah-catalog.ts`. The owner may send other display fixes; do not start the hosting without a word from the owner. The dates in `TODO.md` still hold.
- **Next is O-02:** Ubuntu, `pintar-stat.bps1310.cloud` (DNS record not made yet); still unknown: the Ubuntu version. The main domain already runs another Next.js site behind nginx, probably on the same VPS: it must not be disturbed. O-07 (message and form) can run beside it.
- Participant documents are in `docs/others/` (ignored by git; names and phone numbers stay out of the repo). The redesign below waits until after the demo.

## Direction for Part B and the learning base, after the demo (discussed 2026-12-23, nothing decided)
- **Goal (owner):** the agent feels they learn, knows the basics, and can use them at work. The demo must include Part B; one short, complete path through A and B is enough.
- **Calendar:** BPS staff told the owner that OPD work often starts from a request or a forum; the official rule is unknown. 4.2 teaches fixed months as "siklus resmi SDI". Idea: teach the order of the stages and their triggers.
- **Standar Data:** Modul 3 (`:684`) says search the existing standard first, propose only when it is missing. National standards are at INDAH (`modul-01:809`). 5.3 skips the search; its examples were never compared with BPS standards.
- **Learning base:** the app stores finished Langkah only, no answers. Idea: store first answers, 2 to 3 variants per core concept, bring missed concepts back after some days; Bayesian knowledge tracing only when there is enough data.
- **Answers of one BPS staff member (2026-12-23, their own understanding):** the template is an emptied table of the DDA or KCDA publication: table title, period and column heads, no definitions. OPD ask Kominfo or BPS when unsure; searching INDAH is expected but rare. The DDA sets the calendar: template at the end of December or early January, FGD in February, final on 28 February. OPD fill the metadata themselves in INDAH, Kominfo helps slow OPD, BPS monitors.
- **Confirmed by senior BPS staff (2026-12-23):** OPD ask Kominfo first, Kominfo passes open questions to BPS. Every figure in the DDA should have a definition; a missing one is an error of BPS and gets revised. BPS as Pembina Data checks the metadata and returns it inside INDAH. Most often empty and most important: "interpretasi indikator". Coaching is roughly every quarter, by agreement.
- **Consequences for the redesign:** 5.3: look the standard up (public site, see `tickets/O-04.md`), then ask Kominfo; 6.x: practise "interpretasi indikator"; 8.1: metadata returns come from BPS through INDAH, not from the walidata alone. Still open: K8-2 and K8-3 in `tickets/R-09.md`.
- **INDAH, from the owner's recording (2026-12-23):** metadata variabel has 13 entries (the 12 of Modul 1 are older; Ukuran and Satuan are asked too), metadata indikator 14, among them Interpretasi, Metode Perhitungan and Rumus. Status: Draft, Submit, "Perlu Perbaikan". The reporters seen so far are two Kominfo accounts, none of another OPD; not every page was checked and the reason is unknown (no account, not taught, or arranged that way).
- **DDA tables as exercise material:** 105 tables of 9 OPD. Real defects: table 9.1 has the title of cooperatives over tax columns, 4.3.17 a PKH head under a Desawisma title, 9.3 a title that does not fit its columns. In the DDA "-" means zero and "…" means not available (confirmed); 1.4 gets a line about it in O-05.

## Next (owner, 2026-12-23)
- After the demo: the remaining R-09 findings, App Shell page tweaks (owner's list to come), V-03, H-03.
- Sign-in: the admin has an `Agen | Admin` switch and is approved at once when registering as an agent.

## Harness (2026-12-23, D-41)
- New way of working: "Feature flow" in `WORKFLOW.md`. First used on S-02 (sign-in screens): `designer`, owner feedback, then two `reviewer` runs. `worker` has not built anything yet.
- `verify-pintar-stat` works in the main folder again, beside port 3000. Its older journeys are stale (V-03).

## Sign-in and registration (2026-12-23, D-40)
- Screens rebuilt in S-02 as a split screen (`DESIGN-APP.md`, first paragraph). The illustrations are S-03: **ask the owner before any work on them.**
- Built: `/masuk`, `/daftar`, `/daftar/terkirim`, `/admin`; every agent page needs a session. The local database is migrated (`0004_user_status`).
- `ADMIN_EMAIL` is set in the local `.env`. The owner signed in with a real Google account, registered, and approved it in `/admin` (2026-12-23). Before the deploy: add the production callback URL in Google Cloud and set `ADMIN_EMAIL` on the server.
- Verified 2026-12-23: `npx vitest run` 50 files (429 tests), `npm run build`, `lint`, `lint:oxlint`, and `e2e/auth.spec.ts` 10/10 at both viewports against the production build and `pintar_stat_verify`; the button reaches Google's real sign-in page. The security checks passed mutation checks.
- Findings outside this task are in `docs/INBOX.md` (2026-12-23).

## Current state (verified 2026-12-22)
- **All 9 Kelas (34 Langkah, `0.1`-`8.4`) of curriculum v2 are built on `IlaShell` / `IlaSummaryCard`:**
  - Corrected curriculum total from 31 to 34 Langkah (15 Part A + 19 Part B) in `docs/curriculum-blueprint.md`, `TODO.md` (`C-03`), `AGENTS.md`, `PRD.md`, and `DECISIONS.md`.
  - Extended `src/domain/learning/dataku-store.ts` with `metadataVariabel`, `qualityCheck`, `packageSubmitted`, and sector presets; updated `src/domain/learning/kelas-4-3.ts` and Pustaka Dataku tab (`01`-`07` cards + Kelas 6-8 links).
  - Built Kelas 6 (`6.1`-`6.3`, Cyan `#22B8CF`), Kelas 7 (`7.1`-`7.4`, Plum `#A855F7`), and Kelas 8 (`8.1`-`8.4`, Cobalt `#2563EB`) with domain logic, red-green unit tests, `IlaShell` players, CSS, route wiring, and `seed-data.ts` (`9` courses, `34` steps).
  - Assets updated: 9 Class WebPs (`public/illustrations/kelas/kelas-0..8.webp`; `kelas-7` generated via AI, `kelas-6` and `kelas-8` bespoke flat-vector 2.5D renders rasterized to `512x512` RGBA while AI image quota was exhausted), 3 Editorial spot WebPs, and 34 Langkah SVGs (`src/components/icons/`, `viewBox="0 0 128 128"`).
- **Beranda (`/beranda`) redesigned to a Brilliant-inspired horizontal class carousel (UI-02):**
  - Displays all 9 classes (`0`-`8`) with peeking adjacent cards (desktop & `390px` mobile), edge chevrons (disabled at limits), and pagination dots (`36-38px x 44px`).
  - Removed suggested quick links, rank spotlight, all-classes grid, Gelar mentions, numeric progress counters, segmented pips, and pill eyebrows.
  - Active cards jump directly to the furthest `current` step, done cards jump to the last built step, and locked cards render muted with zero `<Link>`/`href` bypass.
  - Dynamic fixed bottom ambient gradient (`.bd-home-ambient`) smoothly crossfades to match the centered class's dominant glow color (or neutral slate `#94A3B8` when locked).
- **App Shell visual redesign & earlier review remediation (R-02 to R-08, D-39):** remain pushed and documented in `docs/sessions/Session_2026-12-22_app-shell-redesign-and-illustrations.md` and `docs/sessions/Session_2026-12-22_review-remediation-r02-r08.md`.
- **Verification (2026-12-22):** `npx vitest run src/domain src/components` 45/45 files (382/382 tests) passed; `npm run type-check`, `npm run lint`, `npm run lint:oxlint` (165 files, 0 warnings), `npm run build`, and `npm run db:seed course-done` (9 courses, 34 steps, 34 completions for Rahmi) all exit 0 cleanly. DB integration suite (`npm test`) was intentionally skipped to keep dev DB at `course-done`.
- **Not yet checked in a live browser:** Kelas 6-8 players and the redesigned Beranda carousel were not visually driven in Microsoft Edge.

## Still open for the owner
- Direction for the sign-in and registration illustrations (S-03).
- Review Kelas 6-8 players and the Beranda horizontal carousel (ambient glow, card peek, progression jump) on desktop and mobile via port 3000.
- Manual demo walkthrough / think-aloud with OPD sectoral agents (including an in-progress account to inspect active/locked carousel states and populated Dataku OPD specs).
- Decide on Inbox hygiene items: minor dead exports/CSS notes from `R-02`-`R-08` reviews, and `db.integration.test.ts` 10-table count.
