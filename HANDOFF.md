# HANDOFF: state of the last session

Updated: 2026-12-24. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).** Latest session report: `docs/sessions/Session_2026-12-23_ui-03-belajar-and-kelas-page.md`.

## When the owner says "mulai"
**Demo online on 2026-12-28:** 10 agents from 9 OPD, own devices, they judge the whole app. Work through the "Execution order" in `TODO.md`. The owner agreed that every ticket is committed and pushed once its checks and review pass, without asking per ticket; publishing on the VPS still needs the owner. All development tickets (O-01, O-03, O-04, O-05, O-08) are done and pushed.
- **Ask the owner:** the WhatsApp number in the footer and on `/privasi` is the one they gave (`6282180001310`); the link on bps1310.cloud has one zero more. Not confirmed which is right.
- **UI-03 is done (2026-12-23):** Belajar and the Kelas page in Jalur, Kelas, Langkah; opening rule D-43, pictures D-44. Reviewed (code and UI), leftovers in `docs/INBOX.md`. The scripts that draw the SVG pictures and their motion are only on this machine, in `.verify-runs/ui-03-ref/ikon-src/` (ignored by git). The owner may still read the 34 `skill` sentences in `langkah-catalog.ts`. The owner may send other display fixes; do not start the hosting without a word from the owner. The dates in `TODO.md` still hold.
- **Next is O-02:** Ubuntu, `pintar-stat.bps1310.cloud` (DNS record not made yet); still unknown: the Ubuntu version. The main domain already runs another Next.js site behind nginx, probably on the same VPS: it must not be disturbed. O-07 (message and form) can run beside it.
- Participant documents are in `docs/others/` (ignored by git; names and phone numbers stay out of the repo). The redesign below waits until after the demo.

## Direction for Part B and the learning base, after the demo (discussed 2026-12-23, nothing decided)
- **Goal (owner):** the agent feels they learn, knows the basics, and can use them at work. The demo must include Part B; one short, complete path through A and B is enough.
- **Calendar:** BPS staff told the owner that OPD work often starts from a request or a forum; the official rule is unknown (asked again, no answer yet on 2026-12-24). 4.2 teaches fixed months as "siklus resmi SDI". Idea: teach the order of the stages and their triggers.
- **Standar Data:** Modul 3 (`:684`) says search the existing standard first, propose only when it is missing. National standards are at INDAH (`modul-01:809`). 5.3 skips the search; its examples were never compared with BPS standards.
- **Learning base:** the app stores finished Langkah only, no answers. Idea: store first answers, 2 to 3 variants per core concept, bring missed concepts back after some days; Bayesian knowledge tracing only when there is enough data.
- **Answers of one BPS staff member (2026-12-23, their own understanding):** the template is an emptied table of the DDA or KCDA publication: table title, period and column heads, no definitions. OPD ask Kominfo or BPS when unsure; searching INDAH is expected but rare. The DDA sets the calendar: template at the end of December or early January, FGD in February, final on 28 February. Kominfo helps slow OPD with the metadata, BPS monitors.
- **Confirmed by senior BPS staff (2026-12-23):** OPD ask Kominfo first, Kominfo passes open questions to BPS. Every figure in the DDA should have a definition; a missing one is an error of BPS and gets revised. BPS as Pembina Data checks the metadata and returns it inside INDAH. Most often empty and most important: "interpretasi indikator". Coaching is roughly every quarter, by agreement.
- **Consequences for the redesign:** 5.3: look the standard up (public site, see `tickets/O-04.md`), then ask Kominfo; 6.x: practise "interpretasi indikator"; 8.1: metadata returns come from BPS through INDAH, not from the walidata alone. Still open: K8-2 (Kompromin), waits for BPS.
- **INDAH, from the owner's recording (2026-12-23):** metadata variabel has 13 entries (the 12 of Modul 1 are older; Ukuran and Satuan are asked too), metadata indikator 14, among them Interpretasi, Metode Perhitungan and Rumus. Status: Draft, Submit, "Perlu Perbaikan". The reporters seen are two Kominfo accounts: besides BPS, only the walidata has accounts (confirmed 2026-12-24).
- **Metadata in practice, from BPS staff (2026-12-24):**
  - Official flow: the OPD fills the metadata form, the operator (walidata) enters it in INDAH, BPS checks it. OPD have no account.
  - Real practice: OPD struggle with many entries, so they fill them in INDAH in one room, guided by the walidata. From 2021 to 2025 this closed the yearly coaching in the BPS hall, with the BPS team; in 2026 INDAH was down on that day, so the walidata now sits with each OPD in turn.
  - Best practice: the OPD knows that metadata must be reported and does so by itself. Second best, today: make sure the OPD can fill it in, with guidance.
  - ROMANTIK comes before the activity and controls that it follows BPS procedure. Metadata is made at the start, middle and end; it reports the activity to users, with BPS as the controller. Some entries look alike, the purposes differ.
- **Taught since 2026-12-24:** the interpretation of an indicator (6.2, last screen), who writes, enters and checks metadata in INDAH (6.3, last screen), ROMANTIK beside metadata (8.2, last screen), the five official EPSS levels (8.3). The owner wants this because being helped every year has become a habit; the app itself stays the only focus.
- **Also taught since 2026-12-24:** the title of another table (3.3, after DDA table 9.1), the template and its own deadline (4.1, 4.2), searching the existing standard first and then asking Diskominfo (5.3), which 10 of the 13 INDAH entries the learner already has (6.3), metadata returned by BPS as "Perlu Perbaikan" (8.1). Nothing from `docs/others/` or the BPS answers is waiting any more, except the two questions still open at BPS (Kompromin, the official calendar).
- **DDA tables as exercise material:** 105 tables of 9 OPD. Real defects: table 9.1 has the title of cooperatives over tax columns, 4.3.17 a PKH head under a Desawisma title, 9.3 a title that does not fit its columns. In the DDA "-" means zero and "…" means not available (confirmed); 1.4 gets a line about it in O-05.

## Next (owner, 2026-12-23)
- **R-09 is closed (2026-12-24):** all remaining findings were fixed in `tickets/R-14.md`, which also lists what was left out and what was not checked.
- After the demo: App Shell page tweaks (owner's list to come), V-03, H-03.
- Sign-in: the admin has an `Agen | Admin` switch and is approved at once when registering as an agent.

## Harness (2026-12-23, D-41)
- New way of working: "Feature flow" in `WORKFLOW.md`. Used on S-02 and, with all three roles, on UI-03. The owner wants independent parts done in parallel (at most 4 subagents).
- `verify-pintar-stat` works in the main folder again, beside port 3000. `journeys/kelas-0-1`, `kelas-2-3`, `kelas-4-6`, `kelas-7` and `kelas-8` cover the changed screens of all 9 Kelas; the older `langkah-0-*` and `langkah-1-*` are stale (V-03).

## Sign-in and registration (2026-12-23, D-40)
- Screens rebuilt in S-02 as a split screen (`DESIGN-APP.md`, first paragraph). The illustrations are S-03: **ask the owner before any work on them.**
- Built: `/masuk`, `/daftar`, `/daftar/terkirim`, `/admin`; every agent page needs a session. The local database is migrated (`0004_user_status`).
- `ADMIN_EMAIL` is set in the local `.env`. The owner signed in with a real Google account, registered, and approved it in `/admin` (2026-12-23). Before the deploy: add the production callback URL in Google Cloud and set `ADMIN_EMAIL` on the server.
- Verified 2026-12-23: `npx vitest run` 50 files (429 tests), `npm run build`, `lint`, `lint:oxlint`, and `e2e/auth.spec.ts` 10/10 at both viewports against the production build and `pintar_stat_verify`; the button reaches Google's real sign-in page. The security checks passed mutation checks.
- Findings outside this task are in `docs/INBOX.md` (2026-12-23).

## Current state (verified 2026-12-23)
- All 9 Kelas (34 Langkah, `0.1` to `8.4`) are built on `IlaShell`; the demo tickets O-01, O-03, O-04, O-05, O-08 and UI-03 are pushed.
- Checks of the last push: unit tests, type-check, lint and Oxlint clean; journeys `kelas-page`, `belajar`, `two-parts` pass at both viewports. Red for old reasons: `e2e/foundation.spec.ts:118` (both viewports) and "ranks Diskominfo 7 of 10" on the dev database.
- The local dev database is at `course-done` for Rahmi.
- **Before the demo, small:** the landing FAQ still says only two Kelas are available (`docs/INBOX.md`, first entry).
- **Not checked:** a real phone, Safari, a screen reader (O-06). 

## Still open for the owner
- Direction for the sign-in and registration illustrations (S-03).
- Read the 34 sentences behind "Yang akan kamu kuasai" (`skill` in `src/domain/learning/langkah-catalog.ts`): demo participants see them.
- Manual demo walkthrough / think-aloud with OPD sectoral agents (including an in-progress account to inspect active/locked carousel states and populated Dataku OPD specs).
- Decide on Inbox hygiene items: minor dead exports/CSS notes from `R-02`-`R-08` reviews, and `db.integration.test.ts` 10-table count.
