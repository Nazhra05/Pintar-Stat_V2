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

| # | Task | Owner | Why this order |
|---|---|---|---|
| 1 | C-16: try 1.2 (Satuan), the first Langkah told as one job (D-66) | Owner, then one or two people who do not know the app | the pattern is judged before it is copied |
| 2 | C-17: tell the other 29 Langkah as one job, Kelas 0 and 1 first | Claude | after the remarks on 1.2 |
| 3 | O-02: finish the hosting checks (`tickets/O-02.md`) | Claude and Owner | the app is online since 2026-12-25 |
| 4 | O-06: device check on real phones (`tickets/O-06.md`) | Claude and Owner | on the hosted app |

## Tasks
Group by track when the board grows (for example Security, Tests, Product, Hygiene, Deploy). ID prefix = track letter.
| ID | Task | Owner | Status | Blocked by | Done criteria |
|---|---|---|---|---|---|
| C-16 | Rebuild 1.2 Satuan as one job from start to end (D-66) | Claude | In progress | Owner tries it | Journey `langkah-1-2.mjs` passes at both viewports; tried by the owner and by somebody new |
| C-17 | Tell the other 29 Langkah as one job (D-66). The story of a whole Langkah comes first, then its screens; the findings of the trial in `HANDOFF.md` go along | Claude | Planned | C-16 | Every screen has a `story`, then `onStage` leaves `IlaInstructionText`; all journeys pass |
| F-01 | Registration for the full list of OPD; BPS and the public are built (D-59, `tickets/F-01.md`) | Claude and Owner | Waiting decision | the official list of OPD | Every OPD of the regency can be chosen |
| S-03 | Illustrations for the panels of `/masuk` and `/daftar`, to the owner's direction. **Ask the owner before any work on it** (`tickets/S-03.md`) | Claude | Waiting decision | Owner's direction | Owner approves the art in the browser at both viewports |
| V-03 | Refresh the `verify-pintar-stat` feature map and journeys with `maintain-verification-skill`: rewrite `features/kelas-0.md`, and add Beranda, Pustaka, Peringkat and Profil. Depth, full play-through or first screen only, is the owner's choice | Claude | Blocked | owner tweaks to the App Shell pages | Every journey in `journeys/` passes at both viewports with `control.mjs drive`; `features/README.md` lists every user-facing area |
| H-02 | Adopt the `@cloudflare/oxlint-config` preset with the `migrate-oxlint-config` skill: install it with its type-aware backend, commit a passing baseline with the failing rules off, then enable one rule per commit where it fits. Keep ESLint (React hooks, Next.js and accessibility rules) | Claude | Ready | - | `npm run lint`, `npm run lint:oxlint`, `npm run type-check` and `npm test` exit 0; every rule left off has its reason in the Oxlint config |
| H-03 | Architecture audit with `improve-codebase-architecture`, starting with `src/components/langkah/`, where many Langkah files hold 850 to 1,200 lines. The owner picks what gets refactored | Claude | Ready | - | Report shown to the owner; each chosen refactor has its own ticket |

## Done log
Newest first: date, ID, one line, commit.
- 2026-12-30 · DOC-1 · Removed what nobody needs any more: storyboards of curriculum v2, drafts of C-14, old audits, session logs, finished tickets; the rules for a Langkah are written anew (D-66). · see git log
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
- 2026-12-25 · UI-05 · Remarks on the three pages: cards of a Kelas side by side at `/pustaka/kelas-<K>`, six guides, Gelar without a check, no settings in Profil. · see git log
