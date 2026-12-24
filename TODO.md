# TODO.md: the single work board for PINTAR-STAT

The only live work list. Decisions are in `DECISIONS.md`, session state in `HANDOFF.md`.

## Rules of use
1. **New findings go to the Inbox (`docs/INBOX.md`) first, they are not executed directly.** Enough detail: what, evidence, impact. The router may triage items that need no owner decision and are not irreversible (W-06); the rest is discussed with the owner.
2. **The router runs the "Execution order" until it is empty** without `Ready` per ticket (W-06), then adds suitable Inbox or `Proposed` items to the order with a one-line reason. `In progress` max two, per the parallel limits in `WORKFLOW.md`. Items with an open `Blocked by` or `Waiting decision` are skipped.
3. **Status:** `Inbox` · `Proposed` (recommended; the router may promote it when no owner decision is needed) · `Ready` · `In progress` · `Done` · `Waiting decision` (needs the owner's answer) · `Blocked` (waits for another task).
4. **Scope limit.** A finding in the middle of a task stops at the task boundary, goes to the Inbox, and work continues. No silent scope growth, no dependency installs or config changes not written in the task.
5. **Every task has Done criteria as a verification command.** Claim done only with command output (rule 5 in `AGENTS.md`). Irreversible changes always ask for separate approval (`WORKFLOW.md`).
6. **Owner:** `Owner` (actions on servers, accounts, external services) or `Claude`.
7. **Ticket execution** follows `WORKFLOW.md`. Tasks run by worker/tester get `tickets/<ID>.md` from `tickets/_TEMPLATE.md`; this board stays the only list.

## Execution order
Demo online on 2026-12-28 with 10 agents on their own devices (owner, 2026-12-23). The owner wants the hosting after the development tickets; these must be done by 2026-12-25 at the latest, so that two days stay for the server and the rehearsal. No change except blockers after 2026-12-27. V-03, H-01, H-02, H-03, C-03, S-03 and the remaining R-09 findings wait until after the demo.

| # | Task | Owner | Why this order |
|---|---|---|---|
| 1 | O-02: Host the app on the VPS with the owner (`tickets/O-02.md`) | Claude and Owner | after the development tickets (owner, 2026-12-23); start on 2026-12-25 at the latest |
| 2 | O-07: Feedback form and message to the participants (`tickets/O-07.md`) | Claude and Owner | must be out before the demo day |
| 3 | O-06: Device check and rehearsal (`tickets/O-06.md`) | Claude and Owner | last, on the hosted app |

## Tasks
Group by track when the board grows (for example Security, Tests, Product, Hygiene, Deploy). ID prefix = track letter.
| ID | Task | Owner | Status | Blocked by | Done criteria |
|---|---|---|---|---|---|
| H-01 | Apply the learning and harness audit (`reports/2026-12-18-learning-and-harness-audit.md`): immediate items 1 to 5 (Learning Design Card and rejection tests, cards for Kelas 0, mechanic-first rule, session hygiene, stale Inbox and dangling references) plus converting the UU 28/2026 and LAN PDFs to Markdown. Ask the owner first; open questions in the report stay open | Claude | Waiting decision | - | Owner said yes; the listed documents changed; no code changed |
| C-03 | Write per-Langkah storyboards for Part B (Kelas 4 to 8, 19 Langkah) with the "Dataku" thread and sector packs | Claude | Planned | - | Same as C-02, plus one sector pack per agreed sector |
| S-03 | Illustrations for the panels of `/masuk` and `/daftar`, to the owner's direction. **Ask the owner before any work on it** (`tickets/S-03.md`) | Claude | Waiting decision | Owner's direction | Owner approves the art in the browser at both viewports |
| R-09 | Learning review of all 9 Kelas (34 Langkah), read-only. Nine reports in `reports/r-09/` (2 P0, 35 P1, 55 P2), grouped by theme in `tickets/R-09.md`. The owner chose the first batch on 2026-12-23: R-10 to R-13 | Claude | Waiting decision | Owner's choice on the remaining findings | Each accepted finding has a ticket |
| R-10 | 5.3: the Standar Data card no longer confirms wrong entries (P0 K5-1), `tickets/R-10.md` | Claude | Done (2026-12-23) | - | Ticket Verify passes at both viewports |
| R-11 | 6.3: the metadata form judges content and never pushes personal data to public access (P0 K6-1), `tickets/R-11.md` | Claude | Done (2026-12-23) | - | Ticket Verify passes at both viewports |
| R-12 | Pustaka and 8.1 no longer claim that Dataku was checked or approved (parts of K7-1, K8-1), `tickets/R-12.md` | Claude | Done (2026-12-23) | - | Ticket Verify passes at both viewports |
| R-13 | Shared faults: screen position, bars from the middle, answer order (K0-3, K0-5, K1-1, K1-2, K2-1, K2-2, K3-2, K7-5), `tickets/R-13.md` | Claude | Done (2026-12-23) | - (not in parallel with R-10) | Ticket Verify passes at both viewports |
| R-14 | Fix the remaining findings of R-09 in all 9 Kelas, `tickets/R-14.md` | Claude | In progress | - | Every finding fixed or listed under "Left out"; journeys of the five parts pass at both viewports |
| V-03 | Refresh the `verify-pintar-stat` feature map and journeys with `maintain-verification-skill`: journeys 0.1 to 0.4, 1.1 and 1.2 are stale since the ILA rebuild, and Kelas 2 to 8, Beranda, Belajar, Pustaka, Peringkat and Profil have none (sign-in is done, S-02). Depth, full play-through or first screen only, is the owner's choice | Claude | Blocked | R-09, owner tweaks to the App Shell pages | Every journey in `journeys/` passes at both viewports with `control.mjs drive`; `features/README.md` lists every user-facing area |
| H-02 | Adopt the `@cloudflare/oxlint-config` preset with the `migrate-oxlint-config` skill: install it with its type-aware backend, commit a passing baseline with the failing rules off, then enable one rule per commit where it fits. Keep ESLint (React hooks, Next.js and accessibility rules) | Claude | Ready | - | `npm run lint`, `npm run lint:oxlint`, `npm run type-check` and `npm test` exit 0; every rule left off has its reason in the Oxlint config |
| H-03 | Architecture audit with `improve-codebase-architecture`, starting with `src/components/langkah/`, where many Langkah files hold 850 to 1,200 lines. The owner picks what gets refactored | Claude | Ready | - | Report shown to the owner; each chosen refactor has its own ticket |

## Done log
Newest first: date, ID, one line, commit.
- 2026-12-24 · C-06 · The answers of BPS and the DDA tables in the lessons: 3.3, 4.1, 4.2, 5.3, 6.2, 6.3, 8.1, 8.2, 8.3; the Kelas page opens at the current Langkah. · see git log
- 2026-12-23 · O-08 · Privacy page `/privasi`, linked from the landing page and `/daftar`; footer rebuilt in the layout of bps1310.cloud with working links. · see git log
- 2026-12-23 · UI-03 · Belajar and the Kelas page in three levels (Jalur, Kelas, Langkah): Kelas 0 first, then Kelas 1 and 4 (D-43); data tiles, "Yang akan kamu kuasai", new SVG pictures that move (D-44). · see git log
- 2026-12-23 · O-05 · Kelas 4 explains the right answer only after a second mistake, accepts "Sesuai permintaan", names its months a national guideline; 1.4 explains the DDA signs; clearer notices for waiting accounts. · see git log
- 2026-12-23 · O-04 · A Dataku for each of the 9 OPD of the demo, own one first in 4.3, asks before replacing; 5.3 shows a national standard as the example. · `2f27c07`
- 2026-12-23 · O-03 · Kelas 4 is open from the start, beside Part A (D-42). · `4f2dcf0`
- 2026-12-23 · O-01 · Starting data for the server: 9 Kelas, 34 Langkah, 9 real OPD, no accounts. · `51c820b`
- 2026-12-23 · S-02 · Rebuilt `/masuk` and `/daftar` as a split screen that slides between the two pages; both quality reviews done. · see git log
- 2026-12-22 · UI-02 · Redesigned Beranda with horizontal 9-class carousel, furthest-step routing, locked states, and dynamic bottom ambient gradient. · see git log
- 2026-12-22 · ILA-03 · Fixed curriculum count to 34 Langkah and built Kelas 6 (6.1-6.3), Kelas 7 (7.1-7.4), and Kelas 8 (8.1-8.4) with Dataku, icons, WebPs, and seeds. · see git log
- 2026-12-22 · UI-01 · Redesigned App Shell pages with Brilliant-inspired 7-hue identity, 6 Class + 3 Editorial WebPs, 23 multi-color Langkah SVGs, DESIGN.md/DESIGN-APP.md split, and legacy cleanup. · see git log
- 2026-12-22 · R-06 · Fixed 3.1 `[45,35,20]` icon & metadata, 3.2 `46px` Summary SVG & decoy, 3.3 neutral slots/index-0/reload trap. · see git log
- 2026-12-22 · R-04 · Removed 1.4 `MeanBeamVisual` & 1.1 S3 spoilers, fixed 1.2 S3 copy & 1.3 progress bar, added first-miss feedback & requeue. · see git log
- 2026-12-22 · R-05 · Shuffled Kelas 2 options, removed pre-computed spoilers/strawmen, fixed 2.3 dots/slider/seesaw and 2.4 broken-axis/Summary SVG. · see git log
- 2026-12-22 · R-08 · Removed 5.3 preset/1-char/mobile-2x spoilers, fixed Ukuran vs Satuan, rendered 10-row 5.4 outer join & mobile sync, fixed 5.1-5.2 feedback. · see git log
- 2026-12-22 · R-03 · Removed Kelas 0 spoilers (0.1 tint, 0.4 S4), surfaced 0.2 payoff, added 0.3 official term bridge, fixed 0.4 `81% vs 84%`. · see git log
- 2026-12-22 · R-07 · Fixed 4.1 Perpres 39/2019 roles & flow, 4.2 overlap/WCAG, 4.3-4.4 active triage & `dataku-store` empty-schedule handoff. · see git log
- 2026-12-22 · R-02 · Hardened `IlaShell` feedback/info pill & persistence fallback (`createLessonStepStore`), fixed Langkah 2.4 summary loop. · see git log
- 2026-12-21 · ILA-02 · Rebuilt Kelas 0 (0.1 to 0.4) in parallel under D-38 Source Isolation Gate; applied `/learn` skill update; deleted `kelas-0.*` and `sort-step.*`; seeded `course-done`. · see git log
- 2026-12-21 · ILA-01 · Added `IlaShell`/`IlaSummaryCard`/`ila-motion.ts`, rebuilt Kelas 1.1 and 1.2 on official concepts (`Interoperabilitas Data`, `Standar Data: Ukuran dan Satuan`), updated skill (`3b17a64`). · see git log
- 2026-12-19 · R-01 · Review of all eight Langkah (better-interface, Emil): every HIGH and MEDIUM fixed with red then green journey checks; build and E2E pass. · see git log
- 2026-12-19 · L-30 · Langkah 1.4 "Tidak melapor bukan nol" built; all of Kelas 0 and Kelas 1 now built. · see git log
- 2026-12-18 · L-29 · Langkah 1.3 "Satu nama untuk satu wilayah" built; Namai definition no longer contains its answer. · see git log
- 2026-12-18 · L-28 · Langkah 1.2 "Satuan yang sama" built; `shuffled` moved to `practice-queue.ts`. · see git log
- Older entries: `docs/DONE_ARCHIVE.md`.
