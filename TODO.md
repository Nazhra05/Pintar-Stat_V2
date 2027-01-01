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
The demo of 2026-12-28 is over. The Langkah come first.

| # | Task | Owner | Why this order |
|---|---|---|---|
| 1 | C-17: the other Langkah in three moments, one by one, next 1.1 | Claude and Owner | Kelas 0 is told this way since 2026-12-31 |
| 2 | O-02: finish the hosting checks (`tickets/O-02.md`) | Claude and Owner | the app is online since 2026-12-25 |
| 3 | O-06: device check on real phones (`tickets/O-06.md`) | Claude and Owner | on the hosted app |

## Tasks
Group by track when the board grows (for example Security, Tests, Product, Hygiene, Deploy). ID prefix = track letter.
| ID | Task | Owner | Status | Blocked by | Done criteria |
|---|---|---|---|---|---|
| H-01 | Apply the learning and harness audit (`reports/2026-12-18-learning-and-harness-audit.md`): immediate items 1 to 5 (Learning Design Card and rejection tests, cards for Kelas 0, mechanic-first rule, session hygiene, stale Inbox and dangling references) plus converting the UU 28/2026 and LAN PDFs to Markdown. Ask the owner first; open questions in the report stay open | Claude | Waiting decision | - | Owner said yes; the listed documents changed; no code changed |
| C-03 | Write per-Langkah storyboards for Part B (Kelas 4 to 8, 19 Langkah) with the "Dataku" thread and sector packs | Claude | Planned | - | Same as C-02, plus one sector pack per agreed sector |
| C-07 | Bring the app to curriculum v3 (D-46, `docs/curriculum-blueprint.md` sections 6 and 8): titles, merges, new materials, Pustaka topics, saved progress. The trial 0.3 (Sensus, Survei, Kompromin) is approved by the owner (D-47); 0.1 and 0.2 are rebuilt and approved; 0.4 to 8.3 are rebuilt and wait for the owner to try them; the merged Langkah are removed (D-49, D-50, D-51) | Claude | In progress | - | Cards approved by the owner, built, tried by the owner; work order in `HANDOFF.md` |
| C-17 | Tell every Langkah in three moments (D-67), one at a time in the order of the curriculum, with the skill `interactive-learning-architect`: story and texts, clickable example, the word of the owner, then the app. Done: 0.1 (`465f15f`), 0.2 (`89a458b`), 0.3 (`9714602`), 0.4 (`4e30237`, built without an example first). Left: 1.1 to 8.3 (26) | Claude and Owner | In progress | the owner approves each example | For each Langkah: example approved, built, journey passes at both viewports, `hints.mjs` covers its screens, card and feature map up to date |
| C-08 | Rebuild Kelas 3: 3.1 Jenis Grafik, 3.2 Sumbu Grafik, 3.3 Keterangan Tabel (`tickets/C-08.md`) | Claude | In progress | Owner tries them | Cards approved (2026-12-24), built, journeys pass at both viewports, tried by the owner |
| C-09 | Rebuild Kelas 4: 4.1 Produsen Data dan Walidata, 4.2 Daftar Data; the old 4.2, 4.4 and 8.1 are removed (`tickets/C-09.md`, D-51) | Claude | In progress | Owner tries them | Cards approved (2026-12-25), built, journeys pass at both viewports, tried by the owner |
| C-10 | Rebuild Kelas 5: 5.1 Definisi, 5.2 Klasifikasi, 5.3 Standar Data (`tickets/C-10.md`) | Claude | In progress | Owner tries them | Cards approved (2026-12-25), built, journeys pass at both viewports, tried by the owner |
| C-11 | Rebuild Kelas 6: 6.1 Jenis Metadata, 6.2 Metadata Variabel (`tickets/C-11.md`) | Claude | In progress | Owner tries them | Cards approved (2026-12-25), built, journeys pass at both viewports, tried by the owner |
| C-12 | Rebuild Kelas 7 and add two Langkah: Akurasi, Kerahasiaan, Format Terbuka, Relevansi dan Aktualitas, Objektivitas (`tickets/C-12.md`) | Claude | In progress | - | Cards approved (2026-12-25), built, journeys pass at both viewports, tried by the owner |
| C-13 | Rebuild Kelas 8: 28 ROMANTIK, 29 Reviu Data, 30 Pemutakhiran; GSBPM and the EPSS levels go to Pustaka (`tickets/C-13.md`) | Claude | In progress | Owner tries them | Cards approved (2026-12-25), built, journeys pass at both viewports, tried by the owner |
| F-01 | Registration for the full list of OPD; BPS and the public are built (D-59, `tickets/F-01.md`) | Claude and Owner | Waiting decision | the official list of OPD | Every OPD of the regency can be chosen |
| S-03 | Illustrations for the panels of `/masuk` and `/daftar`, to the owner's direction. **Ask the owner before any work on it** (`tickets/S-03.md`) | Claude | Waiting decision | Owner's direction | Owner approves the art in the browser at both viewports |
| V-03 | Refresh the `verify-pintar-stat` feature map and journeys with `maintain-verification-skill`: rewrite `features/kelas-0.md`, and add Beranda, Pustaka, Peringkat and Profil. Depth, full play-through or first screen only, is the owner's choice | Claude | Blocked | owner tweaks to the App Shell pages | Every journey in `journeys/` passes at both viewports with `control.mjs drive`; `features/README.md` lists every user-facing area |
| H-02 | Adopt the `@cloudflare/oxlint-config` preset with the `migrate-oxlint-config` skill: install it with its type-aware backend, commit a passing baseline with the failing rules off, then enable one rule per commit where it fits. Keep ESLint (React hooks, Next.js and accessibility rules) | Claude | Ready | - | `npm run lint`, `npm run lint:oxlint`, `npm run type-check` and `npm test` exit 0; every rule left off has its reason in the Oxlint config |
| H-03 | Repository cleanup and code quality, after the audit shown to the owner on 2026-12-31. Stage 1, the cleanup, stage 2, one hook for the saving at the end of a Langkah, and stage 3, one Langkah at a time for the browser, are done. Left, only on the word of the owner: helpers written several times (`capital`, `sum`, `listed`, the wait for a still screen in the journeys), then `ila-shell.tsx`. The styles of a Langkah are tidied when its turn comes in C-17 | Claude and Owner | In progress | the owner picks the next stage | Each stage: `node tools/ps-qa.cjs verify` passes and the reviews are recorded; nothing the learner sees changes |

## Done log
Newest first: date, ID, one line, commit.
- 2027-01-01 · H-03 · Stage 3: the browser fetches only the Langkah that is opened (`langkah-player.tsx`): 55% less JavaScript and 69% less CSS on a first visit; a dropped connection gives a message with "Coba lagi" (`src/app/error.tsx`); `e2e/langkah-loading.spec.ts`. · see git log
- 2027-01-01 · H-03 · Stage 2: all 30 Langkah save through one hook, `use-langkah-saving.ts`; an answer from before a replay no longer changes the new round; `e2e/langkah-saving.spec.ts`. · see git log
- 2026-12-31 · H-03 · Stage 1, the cleanup: unused code, styles, tokens and pictures, the storyboards of v2, finished tickets and the process records of `research/` are gone; the rules for reviews follow D-69 everywhere. · see git log
- 2026-12-31 · H-04 · Quality gate for Claude Code, Antigravity and Git, one final check, reviews by risk and by difference (D-68, D-69), documents in line with the app. · see git log
- 2026-12-31 · C-17 · 0.3 and 0.4 are told in three moments too, so Kelas 0 is complete; requests one at a time in `one-at-a-time.ts`. · `9714602`, `4e30237`
- 2026-12-31 · C-17 · 0.1 and 0.2 are told in three moments (D-67), after clickable examples the owner approved; shared parts in `moments.tsx` and `story-parts.tsx`. · `465f15f`, `89a458b`
- 2026-12-27 · UI-12 · Peringkat counts all Langkah finished so far, without months (D-64). · see git log
- 2026-12-27 · F-08 · An approved agent asks in Profil to move to another OPD, and the admin approves it (D-63). · see git log
- 2026-12-27 · UI-11 · Profil: rows for the sound, the WhatsApp of BPS and the privacy page. · see git log
- 2026-12-27 · UI-10 · Koleksi (`/profil/koleksi`): all nine Gelar with the day they were earned; Profil shows only the way there. · see git log
- 2026-12-27 · F-01 · Review of the registration of BPS and the public; a public account can register for an OPD or BPS, and the admin decides only on what is on the screen (D-62). · see git log
- 2026-12-27 · F-07 · Dataku is stored with the account instead of in the browser (D-61); journey `dataku-accounts.mjs`. · see git log
- 2026-12-27 · UI-09 · Peringkat after the reference of the owner: a podium that fades into the page, a picture for each OPD, one card per OPD. · see git log
- 2026-12-26 · UI-08 · Gelar: names of real roles, pictures with the BPS mascots, a celebration page after the last Langkah of a Kelas (D-58); the way on no longer changes when a Langkah is saved. · see git log
- 2026-12-26 · UI-07 · On a phone the result is a sheet: the picture first, then the reason, folds with a button or a swipe; slimmer bars, touch details, the button of Beranda stays in sight; `journeys/result-sheet.mjs`, and `hints-random.mjs` presses Mulai again. · see git log
- 2026-12-26 · UI-06 · All 30 Langkah have one family of people, buildings, vehicles and things as WebP pictures; faces follow the result; two screens (1.4, 2.2) that were too wide at 360 px fit. · see git log
- Older entries: `docs/DONE_ARCHIVE.md`.
