# AGENTS.md: PINTAR-STAT

Short on purpose. Details live in the documents it points to; do not copy them here.
Last verified: 2026-12-31. **Read nothing else at session start.** Continuing earlier work ("mulai", or after compact)? Read `HANDOFF.md`, then the active ticket. Everything else: only when the task needs it, and only the relevant part ("Document map"). Status numbers (test counts, versions) are not written here; take them from command output.

## What this is
PINTAR-STAT is a standalone Progressive Web App that supports sectoral statistics coaching in Solok Selatan Regency through learning based on Fun Theory ("Professional Gamification"). It is for OPD data managers (and public leader views of OPD rankings). Its direct goal is the data and statistics awareness and basic competence of OPD staff, which also counters loss of knowledge when staff rotate; the regency's Statistical Development Index (IPS) is long-term context, with no numeric target (`PRD.md` section 1). It is developed and deployed on its own, with no integration target for now (D-04).

| Repo alias | Path | Stack | Working branch |
|---|---|---|---|
| app | . | Next.js (App Router, TypeScript, npm), Tailwind CSS, Motion, PostgreSQL + Drizzle ORM, Vitest + Playwright (Microsoft Edge) | main |

Source of truth for names (tables, columns, routes, types): Drizzle schema `src/infrastructure/db/schema.ts`, domain entities in `src/domain/`, requirements in `PRD.md`, and technical boundaries in `ARCHITECTURE.md`. Legacy code from before the rebuild (D-05) is a fact about today's code, not a requirement.

## How to work with me (owner: single developer)
1. **Discussion vs execution.** Default is discussion: when I ask, discuss, or compare, answer only and do not change files. Execute only after a clear work order. Unsure? Ask in one sentence.
2. **Clear, reversible tasks: do them, do not ask for approval per step.** Approval only for what cannot be undone: see "Still needs owner approval" in `WORKFLOW.md`. In the router flow, committing on `main` and pushing is done by the router itself (W-06, D-37).
3. **Change only what was asked.** Report other findings, do not act on them. **Replace** old code, do not stack a new version beside it; delete what becomes dead. **YAGNI:** every line needs a real user today (a requirement in `PRD.md` or a caller in the code); no features, abstractions, options, or fallbacks "for later". The same question applies when reviewing existing code (W-02).
4. **Do not invent** table, column, function, file names, or numbers. Verify them in the source of truth above and in the code.
5. **Verify through tools, not reports.** Claim "done" or "passing" only with output of a command just run, and only when `node tools/ps-qa.cjs status` says `ready`; for user-facing behaviour, drive the real app with the `verify-pintar-stat` skill (W-12). Agent reports and old documents are not evidence. Do not weaken or skip tests to make them pass. **Existing tests are not assumed genuine (W-01).** For each change: (a) prove red-green: a new test must fail on the code before the fix; (b) for authorization or security logic, run a mutation check (break the check briefly, the test must fail), then restore and compare with the backup; (c) clean up test leftovers; (d) run the full suite at the end. Text, docs, or config changes without logic need no new test, only the relevant suite.
6. **Do not commit or push unless asked**, except the router in the ticket flow (W-06). All work happens directly in the primary checkout on `main`: no worktrees, no work branches (D-37). Only `main` is pushed, to `origin` (Pintar-Stat_V2). Conventional Commits, subject max 72 characters. Check `git status` first; do not touch local changes outside the task. Check, commit and push are separate commands: read each result first.
7. **Concise summaries for me in plain language (max 8 to 10 lines)**: always write `<ID> (<short title>)` instead of a bare ID (`T-xx`, `FR-xx`, `D-xx`). State what changed, the risk, and what decision you need from me (no command log dumps or long file lists). If a UI change was not checked in a browser, say so.
8. Language: reply to me in Bahasa Indonesia, following "Terms" below. Code, identifiers, comments, commits, and documents in English. No em dashes in documents.

## Code and test rules (apply to every agent)
- **Anti-bloat:** write only what was asked. No extra UI elements, speculative features, custom event listeners, or state nobody asked for. No premature abstraction: no single-use wrapper functions, single-use subcomponents, or `variant` props not used in more than one real place.
- **Tests:** focus on business logic. Test locations: `src/**/*.test.ts` (Vitest unit tests; `*.integration.test.ts` files need the local PostgreSQL) and `e2e/**/*.spec.ts` (Playwright, Microsoft Edge, `1440x900` and `390x844`). No negative tests for features or labels that were removed (for example asserting that a deleted text is absent). No brittle UI-rendering tests that only snapshot markup.
- **Documents:** read only the documents relevant to the task (map below). No duty to read all of them or to report skills in every reply; mention a skill or document only when it affected the result.

## Terms
Applies to replies, reports, and documents written in a language other than English. Keep all workflow terms and all standard software engineering terms in English (never translate them into stiff local equivalents): ticket, task, worktree, branch, commit, merge, push, router, scoper, designer, worker, tester, reviewer, guard, verify, Inbox, Allow, done criteria, blocked by, the status values (`Ready`, `In progress`, `Planned`, `Met`, and so on), PRD, IDs (`FR-01`, `W-01`, `D-01`, `REF-01`), section names (for example "Execution order"), and technical software and UI terms such as endpoint, route, middleware, payload, request, response, query, schema, migration, index, state, props, component, hook, context, render, build, bundle, lint, type-check, runtime, auth, session, token, mock, mockup, viewport, layout, density, assertion, regression, and refactor. Project terms agreed with the owner:

| Use | Do not mix with |
|---|---|
| OPD | dinas, instansi daerah |
| LTI | plugin Moodle |
| microlearning | pembelajaran mikro |
| badge | lencana |
| leaderboard | papan peringkat |
| Coach Dashboard | dasbor pelatih, dasbor pembina |
| Reward Vault | brankas hadiah |

## Commands
- Install: `npm install` (lockfile present)
- Create a safe `.env` (copies `.env.example` and writes a secret): `npm run env:init`
- Dev server: `npm run dev`
- DB: `npm run db:generate`, `npm run db:migrate`, `npm run db:seed` (load a dev state into your own registered account: `npm run db:seed -- course-done <email>`)
- Unit and DB integration tests (Vitest): `npm test` (integration tests need the local PostgreSQL; they empty and rebuild `pintar_stat_verify`, so run `control.mjs down` first)
- Type-check: `npm run type-check`
- Lint: `npm run lint` and `npm run lint:oxlint` (exits 1 on any warning)
- During the work: `node tools/ps-qa.cjs verify --quick`. **Final check: `node tools/ps-qa.cjs verify`** (chooses tests, build, E2E and journeys by what changed). Open reviews: `node tools/ps-qa.cjs status`. Guide: `tools/PS-QA.md`
- E2E (Playwright, Microsoft Edge, `1440x900` and `390x844`): `node .claude/skills/verify-pintar-stat/scripts/control.mjs up`, then `... control.mjs e2e [spec]`, then `... control.mjs down`
- Production build: `npm run build`

## Proven pitfalls (do not re-guess)
Add an entry only after it has been proven by command output, with the date.
- **2026-11-27 (Windows, `agent-browser`):** Google Chrome is not installed (`C:\Program Files\Google\Chrome\Application\chrome.exe` does not exist). Run `agent-browser` with `--executable-path "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"` or set `AGENT_BROWSER_EXECUTABLE_PATH`.
- **2026-11-27 (npm):** the user-level `~/.npmrc` sets `legacy-peer-deps=true`, so peer dependencies (for example `vite` for Vitest) are not installed automatically and must be listed explicitly in `package.json`.
- **2026-12-01 (Windows, PowerShell `bash`):** `bash` is not on the default PowerShell `PATH`; invoke workflow shell scripts with `& "C:\Program Files\Git\bin\bash.exe" tools/<script>.sh ...`.
- **2026-12-23 (Next.js 16, ports):** a second `next dev` in the same folder exits (lock at `.next/dev/lock`), and port 3000 is the owner's: never stop or drive it. A production build may run beside it, so browser checks and E2E go through `verify-pintar-stat` on port 3100 (D-41). Do not run `npm run test:e2e` directly: it starts a second `next dev` and uses the dev database.
- **2026-12-31 (Windows, short paths):** `os.tmpdir()` gives `C:\Users\MYPCPR~1\...`, Git the long name. Compare paths only after `fs.realpathSync.native`; plain `realpathSync` keeps the short name.
- **2026-12-18 (Windows, PDFs):** the Read tool cannot render PDFs (`pdftoppm` is missing) and Python has no `pypdf`. Extract text with `"C:\Program Files\Git\ucrt64\bin\pdftotext.exe" -layout <file.pdf> <out.txt>` into the scratchpad, then read by line range.

## Skills and roles
- **Size decides who works (D-41).** Small (bug, copy, a tweak on one screen): the main session does it alone. Large (a feature with logic and UI): `worker`, then `designer`, then `reviewer`, one after another; the main session plans and checks. Details: "Feature flow" in `WORKFLOW.md`. Role rules live in `.agents/agents/`; `.claude/agents/` only points there. Outside this flow, create subagents only when I ask.
- **Which skill, where:** whoever writes code, the main session too: `deslop`; for screens also `impeccable`; for motion `emil-design-eng`. `reviewer`: `thermo-nuclear-code-quality-review` for code as soon as it is ready, `better-interface` for UI after I have seen the first version. What needs an independent review and what is small enough for a self-review: "Quality gate" in `WORKFLOW.md`; the gate decides. For these reviews you may start `reviewer` without asking me. Before a large feature I may start `/grill-me`. If a skill is missing in a session, say so instead of imitating it.
- **Browser proof:** `.claude/skills/verify-pintar-stat/`. Every ticket updates the journey of the screens it changed; `maintain-verification-skill` runs before a deploy, not per ticket.
- **Learning skills** in `.claude/skills/` (Antigravity reads that folder through `.agents/skills.json`): `interactive-learning-architect` before designing, building, or changing a Langkah, its texts too (three moments, D-67: a clickable example the owner approves comes before the app); `independent-interactive-learning-reviewer` to judge whether a Langkah really teaches.
- **Antigravity skills** in `.agents/skills/`: `router` (work through the queue), `first-time-user-review`.
- Hooks (D-68): the quality gate in `.claude/settings.json`, `.agents/hooks.json` and `.githooks-pintar/`, and Antigravity's `.env` guard. They ask nothing for questions, reading and plans. A refusal says what is missing: do that, never go around it.

## Document map (open one only when the task needs it)
| Document | Open it when |
|---|---|
| `HANDOFF.md` | continuing earlier work |
| `tickets/<ID>.md` | working on that ticket |
| `TODO.md` | choosing or recording work; untriaged findings are in `docs/INBOX.md`, finished work in `docs/DONE_ARCHIVE.md` |
| `WORKFLOW.md` | running a large feature or the router |
| `PRD.md`, `ARCHITECTURE.md` | a requirement; the module map, data model, API and auth boundaries |
| `DECISIONS.md` | you need the reason for a rule: search the ID (`grep -n "### D-41"`) and read that entry, never the whole file |
| `DESIGN.md` / `DESIGN-APP.md` | UI work: a Langkah inside `IlaShell` / every other page |
| `docs/curriculum-blueprint.md`, `docs/kurikulum/README.md` | learning content; the official PSS/EPSS curriculum |

Read files by line range or search first; do not print whole large files such as `src/app/globals.css`. Older tickets, reports, and drafts are only in git history.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
