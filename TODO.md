# TODO.md: the single work board for PINTAR-STAT

The only live work list. Decisions are in `DECISIONS.md`, session state in `HANDOFF.md`.

## Rules of use
1. **New findings go to the Inbox first, they are not executed directly.** Enough detail: what, evidence, impact. The router may triage items that need no owner decision and are not irreversible (W-06); the rest is discussed with the owner.
2. **The router runs the "Execution order" until it is empty** without `Ready` per ticket (W-06), then adds suitable Inbox or `Proposed` items to the order with a one-line reason. `In progress` max two, per the parallel limits in `WORKFLOW.md`. Items with an open `Blocked by` or `Waiting decision` are skipped.
3. **Status:** `Inbox` · `Proposed` (recommended; the router may promote it when no owner decision is needed) · `Ready` · `In progress` · `Done` · `Waiting decision` (needs the owner's answer) · `Blocked` (waits for another task).
4. **Scope limit.** A finding in the middle of a task stops at the task boundary, goes to the Inbox, and work continues. No silent scope growth, no dependency installs or config changes not written in the task.
5. **Every task has Done criteria as a verification command.** Claim done only with command output (rule 5 in `CLAUDE.md`). Irreversible changes always ask for separate approval (`WORKFLOW.md`).
6. **Owner:** `Owner` (actions on servers, accounts, external services) or `Claude`.
7. **Ticket execution** follows `WORKFLOW.md`. Tasks run by worker/tester get `tickets/<ID>.md` from `tickets/_TEMPLATE.md`; this board stays the only list.

## Execution order
| # | Task | Owner | Why this order |
|---|---|---|---|
| 1 | C-01 | Owner | BPS answers shape the Part B storyboards and the sector packs; it can run beside C-02 |
| 2 | C-02 | Claude | Part A needs no BPS input and is the first thing every agent meets |
| 3 | L-20 | Claude | Proves the new Langkah rhythm and the sheet-plus-chart engine on one real Langkah before building more |
| 4 | C-03 | Claude | Needs the C-01 answers |

## Tasks
Group by track when the board grows (for example Security, Tests, Product, Hygiene, Deploy). ID prefix = track letter.
| ID | Task | Owner | Status | Blocked by | Done criteria |
|---|---|---|---|---|---|
| V-01 | Generate the project skill `.claude/skills/verify-pintar-stat/` with poteto's `create-verification-skill`: launch on port 3100 from a worktree (port 3000 is the owner's), a separate verification database, doctor, Playwright/Microsoft Edge drive, evidence, cleanup, and a feature map of the top 3 to 5 user flows (`tickets/V-01.md` to be written) | Claude | Done | - | The generated skill ran once end to end (launch, doctor, one mapped feature, evidence still present after cleanup); the port 3000 server was not touched |
| C-01 | Ask BPS staff the open questions of curriculum v2 (`docs/curriculum-blueprint.md` section 9): walidata and calendar, OPD Daftar Data lists, first sector packs, kecamatan names, placement check, scope of Part A, submission channel | Owner | Ready | - | Answers written into the blueprint section 9 |
| C-02 | Write per-Langkah storyboards for Part A (Kelas 0 to 3, 15 Langkah) in `docs/content/kelas-0/` to `kelas-3/`, replacing the D-31 Kelas 0 storyboards | Claude | Planned | - | One file per Langkah with case, mechanic, data rows, visual reaction, named term, takeaway card; owner approved |
| L-20 | Build Langkah 1.2 "Satuan yang sama" as the first curriculum v2 Langkah: mini sheet plus linked bar chart engine, fixed rhythm, takeaway to Pustaka | Claude | Planned | C-02 | Langkah drivable end to end with `verify-pintar-stat` at 1440x900 and 390x844; owner has seen it |
| C-03 | Write per-Langkah storyboards for Part B (Kelas 4 to 8, 16 Langkah) with the "Dataku" thread and sector packs | Claude | Planned | C-01 | Same as C-02, plus one sector pack per agreed sector |

## Inbox (not triaged; do not execute)
- **Worktree `node_modules` junction breaks the dev server (V-01, 2026-12-17).** What: in `_wt/verification-reset`, with `node_modules` linked to the primary checkout as `tools/wt.sh add` does by default, `next dev` started but every request returned 500 with "Turbopack build encountered 1 error ... Could not find the Next.js package (next/package.json)" (`.verify-runs/2026-12-17T01-51-51-383Z/server.log`); after `npm ci` in the worktree it was ready in about 10 seconds. Impact: `AGENTS.md` "Commands" and `WORKFLOW.md` describe the junction as the normal worktree setup, so any worktree dev server or `npm run test:e2e` fails unless created with `--fresh-deps`. `verify-pintar-stat` already refuses a junction. Decision needed: make `--fresh-deps` the default in `tools/wt.sh` or only document it.
- **Seed `new` disagrees about the Cek Awal (V-01, 2026-12-17).** What: on a fresh `db:seed new`, `/beranda` shows `1 dari 5 topik utama selesai` and `TOPIK 01 ... Selesai` for `Penyesuaian Peran & Cek Awal`, while `/belajar` shows `0 dari 5 topik utama selesai` and `/saya` lists the Cek Awal as `Belum Mulai`. Evidence: ARIA snapshots in `.verify-runs/2026-12-17T01-56-41-915Z/explore-desktop/`. Impact: a learner sees three different progress counts for the same state.
- **`e2e/pintar-stat.spec.ts` Flow 2 may target an older Langkah player (V-01, 2026-12-17).** What: it drives `button.ps-unit-drawer-trigger` and `Unit N` buttons; the live `/belajar/MOD-01/MOD-01-U1` exposes `Langkah 1/5` and four gated parts (see `.claude/skills/verify-pintar-stat/features/learning-step.md`). Not run, so unconfirmed. Impact: the E2E suite may fail or prove an old flow.
- **Integration tests interfere when files run in parallel (U-34, 2026-12-17).** What: `npm test` against `pintar_stat_verify` failed `db.integration.test.ts > seeds idempotently: same counts after two runs` (expected `opds: 11, users: 23`, received `opds: 10, users: 22`); the same file alone passed 9 of 9 and the full suite with `--no-file-parallelism` passed 242 of 242. Impact: `npm test` can fail for reasons unrelated to the change. Not checked against the `pintar_stat` database.
- **Raw `err.message` in other save errors (U-34, 2026-12-17).** What: `src/components/learning/module-runner.tsx:466`, `src/components/readiness/personal-profile.tsx:320,376`, `src/components/job-aids/tier-3b-packager.tsx:217` show `err.message` when a save fails, the pattern U-34 removed from onboarding, where offline it rendered "Failed to fetch". Not driven in the app. Impact: an English error with no recovery step.
- **Remaining onboarding review findings (U-34, 2026-12-17; `better-interface` review of `/mulai`).** MEDIUM: focus falls to `BODY` after every phase change (`diagnostic-triage.tsx:139,151,235`; move focus to the new `<h1 tabIndex={-1}>`); the Tepat or Belum Tepat result is not announced (`diagnostic-triage.tsx:555`, `ft-fp-fr-feedback.tsx:50`); custom `role="radio"` buttons ignore arrow keys (`diagnostic-triage.tsx:516,781`; native radios in a fieldset); one object with several names: "Langkah" for onboarding steps and learning units, "Cek Cepat" and "Cek Awal", "TAHAP" pills under "Topik Utama" (`diagnostic-triage.tsx:602,709,720,386`). LOW: disabled `Lanjut →` until answered (`:573`); no `scroll-padding` under the sticky `.ps-focus-bar` (`globals.css`); `...` instead of `…` (`:578,719,837`); caps stored in source, global `tabular-nums` on `body`, px font sizes; `:hover` not gated by `(hover: hover)`. Out of the review's domains: an answer can be changed after its result is shown, which can raise the check score.
- **`e2e/foundation.spec.ts` landing test needs a production build (U-35, 2026-12-17).** What: under `next dev` on port 3100 it fails at `expect(fs.existsSync(nextStaticDir)).toBe(true)` (`foundation.spec.ts:121`); `.next/` holds only `dev/` and `types/`. Impact: `npm run test:e2e` fails unless `npm run build` ran first in the same folder.
- **Landing menu button past the nav card at 320px (U-35, 2026-12-17).** What: on `/` at 320px the `☰` button ends beyond the right edge of `.ps-landing-nav-inner` (screenshot `.verify-runs/2026-12-17T02-49-56-788Z/brand-probe-desktop/06-nav-320-landing.png`); no page overflow. The new logo is narrower than the old brand, so this is likely older; not compared against the previous build.

## Done log
Newest first: date, ID, one line, commit.
- 2026-12-17 · U-36 · PWA and Apple touch icons regenerated from the new brand mark. · 8699e63
- 2026-12-17 · U-35 · New logo: transparent brand mark and primary logo (colour, black, white) in `references/brand/pintar-stat/`, brand mark as favicon, primary logo in both navigations. · bfd7476
- 2026-12-17 · U-34 · Fixed the three HIGH findings of the onboarding interface review (focus ring contrast, truncated focus bar label, raw save error), proven before and after with `verify-pintar-stat`. · 88098ad
- 2026-12-17 · V-01 · `verify-pintar-stat` generated and proven end to end once (launch, doctor, onboarding journey, evidence kept after cleanup); port 3000 untouched. Three Inbox findings. · 75f9f43
- 2026-12-17 · W-12 · Started a new board. The previous board (tasks, Inbox, done log) is in git: `git show c61ecd4:TODO.md`. · c61ecd4
