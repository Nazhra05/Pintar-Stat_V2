# ARCHITECTURE.md: technical boundaries for PINTAR-STAT

Last updated: 2026-12-22. Short on purpose (W-09). This document locks **how parts fit together** between `PRD.md` (what and why) and `tickets/` (per-task implementation). No status numbers here.

Architectural contracts change only with the owner's agreement, and each change gets a line in History (and a `D-xx` entry in `DECISIONS.md` when a trade-off was made). Anything undecided is written as `TBD (see DECISIONS.md)` and never invented by agents.

## 1. Module and layer map
Folder layout and responsibility boundaries (which layer may depend on which):
- `src/domain/`: pure business logic (`beranda/`, `learning/`). `beranda/` holds `period.ts`. `learning/` holds `kelas-meta.ts` (per-Kelas metadata and 6-hue visual themes), `learner-path.ts` (Kelas and Langkah path and gate), `langkah-catalog.ts` (catalog and takeaway rules), `kelas-0-1.ts` through `kelas-5-4.ts`, `dataku-store.ts`, `ila-motion.ts`, `practice-queue.ts`, and `id-number.ts`. Must not import Next.js, React, or `src/infrastructure/`.
- `src/infrastructure/db/`: PostgreSQL + Drizzle ORM client, schema, migrations, seed scripts, and query modules (`learner-progress.ts`, `opd-rank.ts`, `dev-account.ts`).
- `src/components/`: React UI (`shell/`, `home/`, `icons/`, `landing/`, `langkah/`). `icons/` separates `class-illustration.tsx` (6 Class WebPs and 3 Editorial spot WebPs in `public/illustrations/`) from `step-icons*.tsx` (23 multi-color 3-layer Langkah SVGs, `viewBox="0 0 128 128"`). `langkah/` holds `ila/ila-shell.tsx` (`IlaShell` / `IlaSummaryCard`) and one player per built Langkah.
- `src/app/`: Next.js App Router pages and Server Actions: `/` (landing), `/beranda`, `/belajar`, `/belajar/[kelas]`, `/belajar/[kelas]/[langkah]`, `/profil`, `/pustaka`, `/peringkat`, and `src/app/belajar/actions.ts`. Pages read through `src/infrastructure/db/*` directly (no application layer yet).

## 2. Core data model and canonical schema
Canonical schema: `src/infrastructure/db/schema.ts` (PostgreSQL via `pg` + Drizzle ORM; migrations generated into `drizzle/` via `drizzle.config.ts`, applied by `src/infrastructure/db/migrate.ts`, seeded by `src/infrastructure/db/seed.ts`).
- `opds` (`id`, `slug`, `name`, timestamps): Solok Selatan OPDs.
- `users` (`id`, `opd_id` -> `opds.id`, `full_name`, `email`, timestamps): sectoral statistics agents (provisional dev schema; auth fields, approval status, opt-in leaderboard flag, and role columns are `TBD (see DECISIONS.md)` per D-21).
- `courses` (`id`, `position`, `name`, `title`, timestamps): ordered Kelas chain (Kelas 0 through Kelas 8, D-22).
- `course_steps` (`id`, `course_id` -> `courses.id`, `position`, `name`, timestamps; unique `(course_id, position)`): Langkah inside each Kelas.
- `step_completions` (`id`, `user_id` -> `users.id`, `step_id` -> `course_steps.id`, `completed_at`; unique `(user_id, step_id)`): per-agent step completion log.
- Monthly OPD ranking archives, OPD registration codes, and parked test/certificate/prize tables: `TBD (see DECISIONS.md)`.

## 3. API contracts and error convention
- No HTTP JSON API routes. Pages read server-side in Server Components (`connection()` first).
- Mutation: the Server Action `completeLangkah(kelas, langkah)` in `src/app/belajar/actions.ts` marks a Langkah done for the dev account. `completeCourseStep` refuses a Langkah that is not open yet (FR-02 order), so a direct POST cannot skip ahead.
- Error format for sign-in and admin approval: `TBD (see DECISIONS.md)`.

## 4. Auth and RBAC boundaries
- Current state: no sign-in or session middleware yet; every agent page acts as the seeded dev account from `src/infrastructure/db/dev-account.ts` (D-23).
- Target contract (`PRD.md` v5.1, D-21): Google sign-in, OPD registration via OPD code plus single-admin approval, public landing page and public OPD ranking without login, and personal data limited to name, Google email, and OPD.
- Session library, middleware/server-guard enforcement layer, and CSRF/authorization checks: `TBD (see DECISIONS.md)` (every ticket introducing auth, session, or RBAC is Tier 2 with red-green + mutation tests).

## 5. Non-negotiable constraints
- Standalone PWA deployed to a Hostinger VPS; no LMS (Warkop) integration (D-04).
- Separate test database discipline: integration and migration tests must never touch production data; destructive schema changes wait for owner approval (`WORKFLOW.md`).
- Shared local test resources: only one ticket at a time may use the local PostgreSQL database (`*.integration.test.ts`, E2E) or Playwright dev server port `3100`.
- Browser target for verification: Microsoft Edge (`1440x900` desktop and `390x844` mobile) because Chrome is not installed on the owner's Windows machine (`AGENTS.md`).
- Peer dependencies must be declared explicitly in `package.json` because user-level `~/.npmrc` sets `legacy-peer-deps=true`.
- Keep `.env` secret files out of git and agent reads (`.agents/hooks.json` + `tools/env-guard.js`).

## 6. History
- 2026-12-01: First concise version drafted from the observed codebase and `PRD.md` v5.1 / `DECISIONS.md` during the Super-set upgrade to Antigravity 0.5.1 (awaiting owner confirmation on open `TBD` contracts).
- 2026-12-07: Added 5 learner progress, spaced retrieval, Tier 3B portfolio, and Tier 4 transfer evidence tables to Section 2 (`B-06`).
- 2026-12-18: Old learning code and its five tables removed; Langkah route, Server Action and order gate added (D-33).
- 2026-12-22: Updated layer map for App Shell routes (`/belajar/[kelas]`, `/profil`, `/peringkat`), `IlaShell` players (`0.1`-`5.4`), separated `icons/` illustration system, `kelas-meta.ts`, and deleted legacy Langkah/focus-header/greeting modules (D-39).
