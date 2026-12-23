# HANDOFF: state of the last session

Updated: 2026-12-23. `main` is pushed to `origin`, including the sign-in work below; the `Execution order` in `TODO.md` is empty. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).** Latest session report: `docs/sessions/Session_2026-12-22_app-shell-redesign-and-illustrations.md`.

## When the owner says "mulai"
R-10 to R-13 (first fixes from the learning review R-09) are reviewed and committed on `main`, **not pushed**. Next is a proposal, not code: how Part B and the learning base should change before the demo to agents. Discuss it with the owner first.

## Direction for that proposal (discussed 2026-12-23, nothing decided)
- **Goal (owner):** the agent feels they learn, knows the basics, and can use them at work. The demo must include Part B; one short, complete path through A and B is enough.
- **Calendar:** BPS staff told the owner that OPD work often starts from a request or a forum; the official rule is unknown. 4.2 teaches fixed months as "siklus resmi SDI". Idea: teach the order of the stages and their triggers.
- **Standar Data:** Modul 3 (`:684`) says search the existing standard first, propose only when it is missing. National standards are at INDAH (`modul-01:809`). 5.3 skips the search; its examples were never compared with BPS standards.
- **Learning base:** the app stores finished Langkah only, no answers. Idea: store first answers, 2 to 3 variants per core concept, bring missed concepts back after some days; Bayesian knowledge tracing only when there is enough data.
- **Questions for BPS staff:** does the template already carry the definitions; what triggers a request; who fills the metadata. Also K8-2 and K8-3 in `tickets/R-09.md`.

## Next (owner, 2026-12-23)
- After R-10 to R-13: ask the owner about the remaining R-09 findings, then App Shell page tweaks (owner's list to come), V-03, H-03.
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
