# ARCHITECTURE.md: technical boundaries for PINTAR-STAT

Last updated: 2026-12-31. Short on purpose (W-09). This document locks **how parts fit together** between `PRD.md` (what and why) and `tickets/` (per-task implementation). No status numbers here.

Architectural contracts change only with the owner's agreement, and each change gets a line in History (and a `D-xx` entry in `DECISIONS.md` when a trade-off was made). Anything undecided is written as `TBD (see DECISIONS.md)` and never invented by agents.

## 1. Module and layer map
Folder layout and responsibility boundaries (which layer may depend on which):
- `src/domain/`: pure business logic (`account/`, `beranda/`, `learning/`). `account/` holds registration validation, the safe return path after sign-in, and the admin check. `beranda/` holds `period.ts` (names of days and months) and `standings.ts` (order of the OPD ranking). `learning/` holds `kelas-meta.ts` (per-Kelas metadata and 6-hue visual themes), `learner-path.ts` (Kelas and Langkah path and gate), `langkah-catalog.ts` (catalog: the skill and the official terms of each Langkah), `kelas-0-1.ts` through `kelas-8-3.ts`, `dataku-store.ts`, `ila-motion.ts`, `practice-queue.ts`, and `calculator.ts` (the desk calculator and how typed numbers are read and written). Must not import Next.js, React, or `src/infrastructure/`.
- `src/infrastructure/db/`: PostgreSQL + Drizzle ORM client, schema, migrations, seed scripts, and query modules (`accounts.ts`, `dataku.ts`, `learner-progress.ts`, `opd-rank.ts`).
- `src/infrastructure/auth/`: Auth.js setup (`auth-config.ts`, `auth.ts`) and the guards every page and Server Action uses (`session.ts`).
- `src/components/`: React UI (`shell/`, `auth/`, `home/`, `icons/`, `landing/`, `langkah/`). `icons/` shows the SVG files of `public/illustrations/` (D-44): `class-illustration.tsx` for Kelas, Jalur and the three scenes, `step-icons.tsx` for the Langkah; `langkah-tile.tsx` draws the tile under a Langkah. `langkah/` holds `ila/` (`ila-shell.tsx` with `IlaShell` and `IlaSummaryCard`, the number field `amount-input.tsx`, and `dataku-notice.tsx`) one player per built Langkah, and `cards/`: the card of each Langkah (picture, rule, note), shared by its player and Pustaka and free of client code, because a page renders it on the server.
- `src/app/`: Next.js App Router pages and Server Actions: `/` (landing), `/beranda`, `/belajar`, `/belajar/semua-terbuka`, `/belajar/[kelas]`, `/belajar/[kelas]/[langkah]`, `/belajar/[kelas]/gelar`, `/profil`, `/profil/koleksi`, `/pustaka`, `/pustaka/[kelas]`, `/peringkat`, `/masuk`, `/daftar`, `/daftar/ubah`, `/daftar/terkirim`, `/privasi`, `/admin`, and the `actions.ts` beside them. Pages read through `src/infrastructure/db/*` directly (no application layer yet).

## 2. Core data model and canonical schema
Canonical schema: `src/infrastructure/db/schema.ts` (PostgreSQL via `pg` + Drizzle ORM; migrations generated into `drizzle/` via `drizzle.config.ts`, applied by `src/infrastructure/db/migrate.ts`, seeded by `src/infrastructure/db/seed.ts`).
- `opds` (`id`, `slug`, `name`, `kind` `opd`/`bps`/`umum`, timestamps): Solok Selatan OPDs, and one row each for BPS and the public, which the ranking leaves out (D-59).
- `users` (`id`, `opd_id` -> `opds.id`, `previous_opd_id` -> `opds.id` or null (a move that waits, D-63), `full_name`, `email`, `status` `pending`/`approved`/`rejected`, `dataku` jsonb or null (D-61), timestamps): sectoral statistics agents, matched to Google by `email` (lowercase). The opt-in leaderboard flag is `TBD (see DECISIONS.md)`.
- `courses` (`id`, `position`, `name`, `title`, timestamps): ordered Kelas chain (Kelas 0 through Kelas 8, D-22).
- `course_steps` (`id`, `course_id` -> `courses.id`, `position`, `name`, timestamps; unique `(course_id, position)`): Langkah inside each Kelas.
- `step_completions` (`id`, `user_id` -> `users.id`, `step_id` -> `course_steps.id`, `completed_at`; unique `(user_id, step_id)`): per-agent step completion log.
- Parked test/certificate/prize tables: `TBD (see DECISIONS.md)`.

## 3. API contracts and error convention
- No HTTP JSON API routes except `/api/auth/[...nextauth]`, owned by Auth.js. Pages read server-side in Server Components (`connection()` first).
- Mutation: the Server Action `completeLangkah(kelas, langkah)` in `src/app/belajar/actions.ts` marks a Langkah done for the signed-in agent. `completeCourseStep` refuses a Langkah that is not open yet (FR-02 order), so a direct POST cannot skip ahead.
- Mutation: `saveDataku(patch)` in the same file writes the named parts of the Dataku of the signed-in account. `checkDatakuPatch` drops unknown parts and refuses what is no Dataku.
- Form actions (`submitRegistration`, `decide`) return a message string for the screen; Auth.js returns sign-in errors as `/masuk?error=<type>`.

## 4. Auth and RBAC boundaries
- Sign-in: Google only, through Auth.js v5 (`next-auth`) with an encrypted session cookie and no session table (D-40). The cookie holds only the Google name and email. Unverified Google emails are refused. Environment: `CLIENT_ID`, `CLIENT_SECRET`, `AUTH_SECRET`, `ADMIN_EMAIL`, and on the server `AUTH_URL` (`docs/hosting.md`); redirect URI `<origin>/api/auth/callback/google`.
- Authorization happens in `src/infrastructure/auth/session.ts`, called by every page and Server Action itself (no `proxy.ts`, no layout check): `requireAgent(returnTo)` for agent pages, `requireAdmin()` for `/admin`. The account status is read from the database on each request, so a decision applies at once.
- Access: signed out -> `/masuk?kembali=<path>`; no account or `rejected` -> `/daftar`; `pending` -> all learning pages, but not the ranking, and not counted in it; `approved` -> everything. The admins are the Google emails in `ADMIN_EMAIL`, separated by commas (D-53). They need no agent account; one that registers as an agent anyway is `approved` at once.
- Signing out also removes the visited pages from the service worker cache, because office computers are shared.

## 5. Non-negotiable constraints
- Standalone PWA deployed to a Hostinger VPS; no LMS (Warkop) integration (D-04).
- Separate test database discipline: integration and migration tests must never touch production data; destructive schema changes wait for owner approval (`WORKFLOW.md`).
- Shared local test resources: only one ticket at a time may use the local PostgreSQL database (`*.integration.test.ts`, E2E) or port `3100`, where `verify-pintar-stat` serves a production build.
- Browser target for verification: Microsoft Edge (`1440x900` desktop and `390x844` mobile) because Chrome is not installed on the owner's Windows machine (`AGENTS.md`).
- Peer dependencies must be declared explicitly in `package.json` because user-level `~/.npmrc` sets `legacy-peer-deps=true`.
- Keep `.env` secret files out of git and agent reads (`.agents/hooks.json` + `tools/env-guard.js`).

## 6. History
- 2026-12-01: First concise version drafted from the observed codebase and `PRD.md` v5.1 / `DECISIONS.md` during the Super-set upgrade to Antigravity 0.5.1 (awaiting owner confirmation on open `TBD` contracts).
- 2026-12-07: Added 5 learner progress, spaced retrieval, Tier 3B portfolio, and Tier 4 transfer evidence tables to Section 2 (`B-06`).
- 2026-12-18: Old learning code and its five tables removed; Langkah route, Server Action and order gate added (D-33).
- 2026-12-22: Updated layer map for App Shell routes (`/belajar/[kelas]`, `/profil`, `/peringkat`), `IlaShell` players (`0.1`-`5.4`), separated `icons/` illustration system, `kelas-meta.ts`, and deleted legacy Langkah/focus-header/greeting modules (D-39).
- 2026-12-23: Google sign-in, registration, admin approval, and page guards added; dev account access removed (D-40).
- 2026-12-31: Module map and routes compared with the code; no contract changed (H-04).
