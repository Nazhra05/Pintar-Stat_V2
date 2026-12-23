---
name: verify-pintar-stat
description: Drive the real PINTAR-STAT web app (Next.js PWA, Bahasa Indonesia UI) the way an OPD learner does, in Microsoft Edge on port 3100 from a git worktree against the disposable database pintar_stat_verify, and capture screenshots, ARIA snapshots, and database side effects as proof. Use it to prove any user-facing change before calling a ticket done (W-12), or to check how a route behaves today.
---

# Verify PINTAR-STAT

Everything goes through one helper, run from the root of a git worktree:

```
node .claude/skills/verify-pintar-stat/scripts/control.mjs <command>
```

| Command | What it does |
|---|---|
| `up [--state new\|step-3\|step-4\|kelas-1\|returning\|course-done]` | Resets `pintar_stat_verify`, migrates, seeds (default `new`), starts `next dev` on `http://127.0.0.1:3100`, waits until `/beranda` renders from the database. |
| `doctor` | Read-only: is this instance worth driving? |
| `drive <journey.mjs> [--viewport desktop\|mobile] [--headed]` | Runs a journey in Edge and stores its evidence. |
| `db "<SQL>"` | Read-only query on `pintar_stat_verify` (runs inside a `begin read only` transaction). |
| `down` | Stops what `up` started and keeps the evidence. |

## Ground rules

- **Port 3000 belongs to the owner.** Never stop, restart, or drive it. Next.js 16 refuses a second `next dev` in the same folder, so verification runs from a worktree (`_wt/<name>`), never from the primary checkout. `up` refuses the primary checkout and refuses a busy port 3100.
- **Never drive an instance this run did not start.** If `doctor` says the port is held by another process, stop and report; do not kill it.
- **Do not open or print `.env`.** The helper reads `DATABASE_URL` and `AUTH_SECRET` from the primary checkout's `.env` in memory and swaps the database name to `pintar_stat_verify`. It never prints the values.
- Agent pages need a session. Journeys start signed in as the seeded dev account Rahmi (`rahmi@pintar-stat.local`, Dinas Komunikasi dan Informatika), with a session cookie signed by `AUTH_SECRET` (Google's pages cannot be automated). For the signed-out flows, registration, and approval, see `e2e/auth.spec.ts`. All learner state lives in that account's rows.

## Launch

Preconditions, once per machine:

- PostgreSQL 18 runs on `localhost:5432` and the primary checkout has a `.env` with `DATABASE_URL` (run `npm run env:init` there if not).
- The database `pintar_stat_verify` exists and is owned by the app role. The app role has no CREATEDB, so the owner created it once with the postgres superuser: `CREATE DATABASE pintar_stat_verify OWNER pintar_stat;`.
- Microsoft Edge is installed (Google Chrome is not; Playwright uses `channel: "msedge"`).

Per worktree:

1. Create the worktree with real dependencies: `& "C:\Program Files\Git\bin\bash.exe" tools/wt.sh add app <ID> --fresh-deps`, or run `npm ci --prefer-offline --no-audit --no-fund` inside it. A `node_modules` junction does not work: Turbopack fails with "Could not find the Next.js package" because the junction points outside the worktree. `up` refuses a junction.
2. `node .claude/skills/verify-pintar-stat/scripts/control.mjs up`
3. Ready means the helper printed `"status": "ready"` with the run id and evidence folder. It only says so after `GET /beranda` returned 200 with a page rendered from the seeded database. Typical time: about 10 seconds; the first request per route compiles on demand, so the first visit to a route can take a few seconds more.

`up` always starts from an empty schema, so every run starts from the same known state. Use `--state` when a journey needs progress that the `new` seed does not have (see `features/README.md`).

## Doctor

```
node .claude/skills/verify-pintar-stat/scripts/control.mjs doctor
```

Prints JSON and exits 1 if any check fails:

- `process`: the `next dev` started by `up` is alive.
- `port owned by this run`: the process listening on 3100 descends from that process.
- `build`: worktree HEAD and the number of uncommitted paths. `next dev` serves the working tree live, so uncommitted edits are what you are driving.
- `app usable`: `GET /beranda` returns 200 with the app shell.
- `database`: connected to `pintar_stat_verify` and the dev account exists.

Run it before the first drive and whenever anything looks off.

## Drive

A journey is an ES module whose default export receives the driving tools:

```js
export default async function myJourney({ page, expect, step, shot, snap, db, viewport }) {
  step("open /beranda");                       // logged to journey.log
  await page.goto("/beranda");                 // baseURL is http://127.0.0.1:3100
  await expect(page.getByRole("link", { name: /Lanjutkan/ })).toBeVisible();
  await snap("beranda");                       // ARIA snapshot of <body>, .aria.yml
  await shot("beranda");                       // full-page PNG; shot(name, { fullPage: false }) for the viewport only
  const rows = await db("select count(*)::int as n from step_completions");  // read-only, logged
}
```

- `page` is a Playwright page in Edge, headless unless `--headed`. Desktop is `1440x900`; mobile is `390x844` with touch, matching `playwright.config.ts`.
- `expect` is Playwright's `expect`, with auto-waiting.
- Locate by role and accessible name (`getByRole`, `getByLabel`). The UI copy is Bahasa Indonesia; copy names exactly from `features/*.md` or from a fresh `snap`, never translate them.
- Any thrown error, failed `expect`, console error, or page error fails the drive (exit 1) and saves `NN-failure.png`.

Tested journeys ship in `journeys/`. Each feature file says which one covers it. For a feature without one, write the journey in the scratchpad from the feature file's recipe; add it to `journeys/` only once it has passed.

```
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-0-1.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-0-1.mjs --viewport mobile
```

To learn a screen you have not mapped yet, write a journey that only does `page.goto(route)` and `snap(...)`, then read the `.aria.yml`.

## Evidence

Every run writes to the primary checkout, outside any worktree, so it survives `down` and `tools/wt.sh rm`:

```
C:\Development\pintar-stat\.verify-runs\<run-id>\
  setup.log                    reset, migrate, seed output
  server.log                   next dev output
  <journey>-<viewport>\
    journey.log                every step and db query with its result
    NN-<name>.png / .aria.yml  in the order they were taken
    result.json                feature, viewport, ok, error, consoleErrors, pageErrors, artifacts
```

`.verify-runs/` is gitignored. Proof standards:

- Drive the real user path: clicks and typing on the rendered page. No server actions called directly, no test-only routes, no database writes from the journey (`db` is read-only by construction).
- Capture the action and the resulting state, not just the last screen: a shot or snap at each meaningful step.
- Prove side effects: query the row the action should have changed, read it before and after, and confirm it from a second user-facing view (for example `/pustaka` after finishing a Langkah).
- When you report a proof, name the feature file, the sub-feature IDs driven, the viewport, and the evidence folder. Do not report a sub-feature as verified through a different entry point.

## Cleanup

```
node .claude/skills/verify-pintar-stat/scripts/control.mjs down
```

Kills only the process tree `up` started (by its recorded pid, never by process name), waits for port 3100 to close, and removes `.verify-instance.json`. It prints the evidence folder and `evidenceKept: true`. The database is left as the journey changed it; the next `up` resets it. Run `down` after a failed run too, so no server is stranded.

## Feature map

`features/README.md` indexes the user-facing features with their preconditions and recipes. It is the maintained source of what to verify. Keep it current with `maintain-verification-skill` when routes, labels, or flows change.
