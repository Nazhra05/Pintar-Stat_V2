# AGENTS.md: PINTAR-STAT

Short on purpose. Details live in the documents it points to; do not copy them here.
Last verified: 2026-12-03. **New session or after compact: read `HANDOFF.md` first.** Status numbers (test counts, versions) are not written here; take them from command output.

## What this is
PINTAR-STAT is a standalone Progressive Web App that supports sectoral statistics coaching in Solok Selatan Regency through learning based on Fun Theory ("Professional Gamification"). It is for OPD data managers (and public leader views of OPD rankings). Its direct goal is the data and statistics awareness and basic competence of OPD staff, which also counters loss of knowledge when staff rotate; the regency's Statistical Development Index (IPS) is long-term context, with no numeric target (`PRD.md` section 1). It is developed and deployed on its own, with no integration target for now (D-04).

| Repo alias | Path | Stack | Working branch |
|---|---|---|---|
| app | . | Next.js (App Router, TypeScript, npm), Tailwind CSS, Motion, Three.js, PostgreSQL + Drizzle ORM, Vitest + Playwright (Microsoft Edge) | main |

Source of truth for names (tables, columns, routes, types): Drizzle schema `src/infrastructure/db/schema.ts`, domain entities in `src/domain/`, requirements in `PRD.md`, and technical boundaries in `ARCHITECTURE.md`. Legacy code from before the rebuild (D-05) is a fact about today's code, not a requirement.

## How to work with me (owner: single developer)
1. **Discussion vs execution.** Default is discussion: when I ask, discuss, or compare, answer only and do not change files. Execute only after a clear work order. Unsure? Ask in one sentence.
2. **Clear, reversible tasks: do them, do not ask for approval per step.** Approval only for what cannot be undone: see "Still needs owner approval" in `WORKFLOW.md`. In the router flow, committing on `main` and pushing is done by the router itself (W-06, D-37).
3. **Change only what was asked.** Report other findings, do not act on them. **Replace** old code, do not stack a new version beside it; delete what becomes dead. **YAGNI:** every line needs a real user today (a requirement in `PRD.md` or a caller in the code); no features, abstractions, options, or fallbacks "for later". The same question applies when reviewing existing code (W-02).
4. **Do not invent** table, column, function, file names, or numbers. Verify them in the source of truth above and in the code.
5. **Verify through tools, not reports.** Claim "done" or "passing" only with output of a command just run; for user-facing behaviour, drive the real app with the `verify-pintar-stat` skill (W-12). Agent reports and old documents are not evidence. Do not weaken or skip tests to make them pass. **Existing tests are not assumed genuine (W-01).** For each change: (a) prove red-green: a new test must fail on the code before the fix; (b) for authorization or security logic, run a mutation check (break the check briefly, the test must fail), then restore and compare with the backup; (c) clean up test leftovers; (d) run the full suite at the end. Text, docs, or config changes without logic need no new test, only the relevant suite.
6. **Do not commit or push unless asked**, except the router in the ticket flow (W-06). All work happens directly in the primary checkout on `main`: no worktrees, no work branches (D-37). Only `main` is pushed, to `origin` (Pintar-Stat_V2). Conventional Commits, subject max 72 characters. Check `git status` first; do not touch local changes outside the task.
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

## Commands (verified 2026-11-27)
- Install: `npm install` (lockfile present)
- Create a safe `.env` (copies `.env.example` and writes a secret): `npm run env:init`
- Dev server: `npm run dev`
- DB: `npm run db:generate`, `npm run db:migrate`, `npm run db:seed` (load a dev state into your own registered account: `npm run db:seed -- course-done <email>`)
- Unit and DB integration tests (Vitest): `npm test` (integration tests need the local PostgreSQL)
- Type-check: `npm run type-check`
- Lint: `npm run lint`, then `npm run lint:oxlint` as the final check (Oxlint 1.98.0; prints nothing and exits 0 when clean, exits 1 on any warning)
- E2E (Playwright, Microsoft Edge, `1440x900` and `390x844`, dev server on port 3100): `npm run test:e2e`
- Production build: `npm run build`

## Proven pitfalls (do not re-guess)
Add an entry only after it has been proven by command output, with the date.
- **2026-11-27 (Windows, `agent-browser`):** Google Chrome is not installed (`C:\Program Files\Google\Chrome\Application\chrome.exe` does not exist). Run `agent-browser` with `--executable-path "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"` or set `AGENT_BROWSER_EXECUTABLE_PATH`.
- **2026-11-27 (npm):** the user-level `~/.npmrc` sets `legacy-peer-deps=true`, so peer dependencies (for example `vite` for Vitest) are not installed automatically and must be listed explicitly in `package.json`.
- **2026-12-01 (Windows, PowerShell `bash`):** `bash` is not on the default PowerShell `PATH`; invoke workflow shell scripts with `& "C:\Program Files\Git\bin\bash.exe" tools/<script>.sh ...`.
- **2026-12-17 (Next.js 16, ports):** a second `next dev` in the same folder exits with "Another next dev server is already running" (the lock is `<distDir>/dev/lock`, so `.next/dev/lock` by default). The owner's server runs on port 3000 in the primary checkout; never stop or drive it. `verify-pintar-stat` and `npm run test:e2e` (port 3100) therefore cannot run in the primary checkout while it is up; how to verify in the browser under D-37 is open (Inbox). Until then, say plainly that a UI change was not checked in a browser.

- **2026-12-18 (Windows, PDFs):** the Read tool cannot render PDFs (`pdftoppm` is missing) and Python has no `pypdf`. Extract text with `"C:\Program Files\Git\ucrt64\bin\pdftotext.exe" -layout <file.pdf> <out.txt>` into the scratchpad, then read by line range.

## Skills
- In `.agents/skills/`: `router`, `first-time-user-review`, `interactive-learning-architect`. Verification uses the project skill `.claude/skills/verify-pintar-stat/` (generated with poteto's `create-verification-skill`, kept current with `maintain-verification-skill`; W-12). Antigravity sees it through `.agents/skills.json`, which registers `.claude/skills/` (D-37).
- **Quality pipeline for UI and code (owner, 2026-12-18 and 2026-12-21):** UI: `anti-ui-slop` or `impeccable` to design or polish, then `better-interface` to review, motion with `emil-design-eng`. Code: `deslop`, then `thermo-nuclear-code-quality-review`, then `npm run lint:oxlint` last. These skills live in the owner's `~/.claude/skills/`; Antigravity loads them through the machine-local `~/.gemini/config/skills.json`. If a skill is not available in a session, say so instead of imitating it. No guard or verify scripts: a clear ticket brief sets the scope, and the router checks `git diff --stat` against `Allow`.
- One hook only in Antigravity: `.agents/hooks.json` running `node ../tools/env-guard.js` on `read_file` (blocks secret `.env` reads while allowing `.env.example`, `.env.sample`, `.env.template`).
- TDD only for business logic (locations above).
- Do not add skills or hooks that force a ritual before every reply, or separate worktree or subagent skills; the ticket flow covers them (W-04, W-12).
- **Ticket flow (W-04, D-37):** every ticket runs as Direct Execution on `main` in the primary checkout, and subagent delegation follows `WORKFLOW.md` in a router session (`router` skill). Parallel subagents edit disjoint files only. Outside the router flow, subagents are created only when I ask. Rules 1 to 8 apply to every agent.

## Interactive Learning Architect Skill
- Read `.agents/skills/interactive-learning-architect/SKILL.md` whenever designing, building, or auditing interactive microlearning modules, visual explainers, diagnostic challenges, Fun Theory mechanics, edtech UI/UX, or learning animations.
- Load only the specific `./references/*.md` and `./templates/*` files mapped to the active task phase in `SKILL.md` (progressive disclosure).
- **Active Visual and Color Override:** Ignore conflicting legacy color tokens when applying this skill. Anchor UI palettes on Sky Azure (`#009FE3` core visuals/borders/Variable A, `#0073A8` accessible white-text CTAs/links, `#005A85` hover/tactile lips, `#F7FAFC` canvas, `#0E1A2B` primary ink, `#F59E0B` Warm Amber delight/Variable B, plus isolated Emerald/Rose feedback) from `.agents/skills/interactive-learning-architect/templates/color-tokens.css` and `.agents/skills/interactive-learning-architect/references/color-palette-system.md`.

## Document map (read what the task needs, not everything)
`PRD.md` (what and why) · `ARCHITECTURE.md` (module map, data model, API and auth boundaries) · `WORKFLOW.md` (ticket flow) · `TODO.md` (the only work board) · `HANDOFF.md` (last session state, start here) · `DESIGN.md` (Langkah player inside `IlaShell`: rules, open-canvas primitives, screen checklist; read before building any Langkah) · `DESIGN-APP.md` (App Shell pages outside `IlaShell`: pruning, open-canvas rules, surface hierarchy, icon scale) · `DECISIONS.md` (decisions and what is waiting) · `AGENTS.md` (working, code, and test rules for any agent) · `docs/curriculum-blueprint.md` (curriculum v2: Part A data literacy, Part B the agent's job, 34 Langkah, mechanics, personalization; D-32) · `docs/kurikulum/README.md` (index of the official PSS/EPSS curriculum converted to Markdown) · `docs/archive/DESIGN.md` (archived UI design notes, history only) · `docs/PRD-v3.0-draft.md` (archived v3.0 draft, history only; its LMS integration parts no longer apply, D-04)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
