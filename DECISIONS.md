# DECISIONS: decision log for PINTAR-STAT

Two series. **W-xx** are workflow decisions inherited from the App Project Workflow plugin; they explain why the rules in `AGENTS.md`, `WORKFLOW.md`, and the subagents look the way they do. Change them only by writing a new project decision that overrides one, with the reason. **D-xx** are this project's own decisions, starting at D-01.

Format per entry: title with status and date, then Reason, Decision, Consequence (files that changed). Files named here that no longer exist are in git history.

## A. Workflow decisions (upgraded to Antigravity 0.5.1, 2026-12-01)
Each rule was added after a concrete failure in real use. The evidence is kept short so the reason is not argued again.

### W-01 Verify through tools; tests are not assumed genuine
- **Reason:** agents reported "done" and "passing" for work that was not. In real use, turning off signature verification entirely left the whole suite green, and a tester twice reported an escape string that was not in the file.
- **Decision:** a claim needs output of a command just run. Agent reports and old documents are not evidence. Status numbers are quoted from command output with a date, or not written. Every new test is proven red before the fix; authorization and security logic also gets a mutation check (break the check, the test must fail, restore, compare with the backup). Existing tests are audited step by step as they become relevant.

### W-02 YAGNI for new and existing code
- **Reason:** earlier agents added many lines nobody used. Auditing tests alone does not touch excess code that still runs.
- **Decision:** every line needs a real user today: a requirement in `PRD.md` or a caller in the code. Three questions per candidate: (1) who calls or uses it (proven by grep or a test)? (2) which requirement ID in `PRD.md` does it serve? (3) what breaks when it is removed (proven by a green suite)? No answer to (1) and (2) makes it a removal candidate. No big refactor in the name of YAGNI. Lists of "unreferenced functions" from tools are a starting point only (many false positives from templates and framework entry points).

### W-03 Legacy code: lock behaviour first; TDD for new logic
- **Decision:** before changing old code of unknown quality: understand the important behaviour, lock it with tests proven honest by mutation (W-01), change in small steps, review the diff with YAGNI (W-02), run the full suite. New logic with clear rules: pure TDD (failing test first). Tests do not replace code review: tests answer "is the behaviour right", review answers "is this code worth keeping".

### W-04 Ticket flow with router, worktree, and subagents
- **Reason:** working one item at a time is slow once the board is ticket-shaped, but unsupervised agents made many mistakes.
- **Decision:** a router main session (`.agents/skills/router/`) plans and verifies; worker, tester, reviewer, and Explore subagents (`.agents/agents/`) work one ticket each in a git worktree created by `tools/wt.sh`. `tools/guard.sh` checks scope and test integrity deterministically; `tools/verify.sh` runs the ticket's Done criteria. Subagent reports are claims; the router reruns guard and verify. Outside the router flow, subagents are created only when the owner asks.

### W-05 Reviewer by risk tier
- **Reason:** in real use a reviewer used 56% to 80% of the tokens of the agent it reviewed, and a lighter reviewer model was sharp enough for test tickets.
- **Decision:** `inherit` (Gemini 4 Neon, or `pro` if main session is not Neon) for auth, session, authorization, security; `flash` (Gemini 4 Hydrogen) for E2E, tests, ordinary logic; no reviewer for text-only changes. One round of fixes may be verified by the router with evidence, except security tickets, which are always reviewed again (replaced by D-69: every fix is reviewed again, but only the difference). This only measures mistakes that were caught; mistakes that pass every layer are not measured.

### W-06 The router runs on its own; approval only for the irreversible
- **Reason:** asking the owner to approve merges, pushes, and doc commits added friction without adding safety, because all of them can be undone.
- **Decision:** the router works through the execution order without `Ready` per ticket, lands each verified ticket via `tools/wt.sh land` (in `LAND_MODE=merge`, merges `--no-ff` into the working branch and reruns `verify.sh` before removing the worktree, then pushes; in `LAND_MODE=pr`, pushes branch `t/<ID>` and opens a Pull Request for team or protected-branch repos), and promotes Inbox items that need no owner decision. After two failures it diagnoses or takes over instead of waiting. Test depth is weighed per ticket. Still needs approval: the list in `WORKFLOW.md`. Ticket boundaries are kept compact-ready. Reports once per ticket pair, plus a session report.

### W-07 Tickets are sized to fit the agent turn limit
- **Reason:** agents stopped at `maxTurns` without a report; on one measured day 36% of subagent tokens were wasted on cut-off runs. Raising the limit only makes failed runs larger.
- **Decision:** budget in the ticket equals the agent's `maxTurns`; work is sized to about 60% of it (tester max 6 to 8 mutations, worker about 8 files, reviewer 5 explicit check items). Every brief names the tool call by which the report must be sent (limit minus 8). Each spawn costs about 20k to 25k tokens of re-reading, so Tier 0 work is done by the router directly and closely related small Tier 1 tweaks are batched into one ticket (keeping worktree and `guard.sh` isolation for application logic). Keep `tools/verify.sh` quiet on pass (last 3 non-empty lines; 30 lines on failure or `VERIFY_VERBOSE=1`), cap `TODO.md` `## Done log` at 10 to 15 entries, and keep `HANDOFF.md` under 40 lines.

### W-08 Five discipline skills plus `.env` hook guard (Superseded by W-12, 2026-12-17)
- **Decision:** the project ships five discipline skills in `.agents/skills/` (`verification-before-completion`, `systematic-debugging`, `test-driven-development`, `receiving-code-review`, `writing-plans`) plus the `router` skill and a `PreToolUse` `.env` guard in `.agents/hooks.json`. Kept out on purpose: any skill or `SessionStart` hook that forces a ritual before every reply (it burns context and collides with "discussion vs execution"). License and changes: `.agents/skills/NOTICE`.

### W-09 One place for status; short instruction files
- **Decision:** work status lives only in `TODO.md` and `HANDOFF.md`; other documents hold no status numbers. `AGENTS.md` stays short and points to documents instead of copying them. No rule obliges an agent to read every document or to report skills in each reply; such rituals were ignored or burned context in real use.

### W-10 Risk-based execution tiers (Tier 0, 1, 2)
- **Reason:** running the full worktree, scoper, tester, worker, and reviewer pipeline on every trivial change burns tokens and slows down routine work, while skipping red-green, mutation checks, or strong reviews on auth, security, or database migrations creates expensive regressions.
- **Decision:** every ticket carries a risk tier in `tickets/<ID>.md`: Tier 0 (trivial docs, config, or one-file copy without logic: executed directly by `router` with verify, no worktree or subagents), Tier 1 (standard features, ordinary bugs, bounded refactors: worktree + `worker` + `wt.sh check` + lower-tier reviewer + `wt.sh land`), and Tier 2 (auth, session, authorization, security, database migrations, or critical business logic: worktree + `tester` red phase + `worker` green phase + mutation check for security + strongest reviewer re-checked after fixes + `wt.sh land`).

### W-11 Optional external Agent Vault with two-tier retrieval
- **Reason:** personal engineering and design lessons repeat across projects, but copying a large rulebook into every repo pollutes team git history and bloats subagent context windows.
- **Decision:** an optional external Agent Vault can be connected locally via `AGENT_VAULT_PATH` or gitignored `tools/workflow.local.conf` (never committed), or initialized cleanly outside the repo with `tools/vault.sh init <dir> --link` (three empty scaffold files only: `index.md`, `_TEMPLATE.md`, `_INBOX.md`, grown via Failure-Driven Vaulting). When configured, the router runs `tools/vault.sh sync` once per session to mirror `*.md` files read-only into gitignored `.vault-cache/`, and `scoper` performs a two-tier lookup (`index.md` -> matching `<domain>/index.md` -> at most 2 to 3 matching rules) and distills them into `tickets/<ID>.md` `## Context` so worktree agents never browse the vault. Project docs always override vault rules. Active vault rules remain 100% read-only from the project; for recurring cross-project mistakes, agents propose a 1-line candidate and the router appends it to `<vault>/_INBOX.md` via `tools/vault.sh inbox` only after explicit owner approval. When unconfigured, `tools/vault.sh sync` exits 0 quietly with zero overhead.

## B. Project decisions
### D-01 Restart under App Project Workflow 0.5.0 (Decided, 2026-11-27)
- **Reason:** the owner judged the results of the earlier sessions (Antigravity/Gemini setup, 2026-11-24 to 2026-11-27) as unusable.
- **Decision:** the workflow is set up again from the 0.5.0 templates for Claude Code only. Removed: `.agents/`, all old tickets, session reports, `docs/concept-lab-architecture.md`, the earlier design outputs (logo candidates and v4, design system v2, mascots v2, mockups, design studies), the unfinished `R-05` worktree and branch, and the content of `C:\Z_Hamdan\Agent Vault`. Kept as base material: the content of PRD v3.1 (now `PRD.md` v4), `docs/kurikulum/`, `docs/PRD-v3.0-draft.md`, the official BPS assets in `references/brand/`, and the owner's own references in `references/inspiration/`. The earlier decision log (W-01 to W-10, D-01 to D-17) is in git history (`DECISIONS.md` at commit `282d36c`); only D-02 and D-03 below carry content from it.
- **Consequence:** every core document, `.claude/agents/`, `.claude/skills/`, `tools/statusline.js`, `.claude/settings.json`.

### D-02 Tech stack (Decided, 2026-11-25; carried from the former D-12)
- **Reason:** smooth vector animation and light pages on 4G, browser support on desktop and mobile, a local PostgreSQL for development, and a VPS at Hostinger for production.
- **Decision:** Next.js (App Router, TypeScript) with npm, Tailwind CSS, Motion, inline SVG; PostgreSQL with Drizzle ORM (`pg`); Vitest for unit and domain tests, Playwright with Microsoft Edge for E2E, `agent-browser` for visual checks; light Domain-Driven Design layout (`src/domain/`, `src/application/`, `src/infrastructure/`, `src/app/`) with TDD for business logic.
- **Consequence:** `CLAUDE.md`, `AGENTS.md`.

### D-03 Official BPS mascots; brand colors not applied directly (Decided, 2026-11-27; carries part of the former D-10)
- **Reason:** the owner keeps the official BPS characters, but using the BPS logo colors directly gave a poor design.
- **Decision:** the official BPS mascots in `references/brand/Karakter BPS (Maskot)/` may be used (no new cartoon mascots, no arcade elements). The palette is chosen at the 3-mockup gate and does not have to use the logo colors directly; the logo files themselves are used unaltered.
- **Consequence:** `PRD.md` section 3, `DESIGN.md`.

### D-04 No LMS integration; standalone development and deploy (Decided, 2026-11-27)
- **Reason:** the owner stated that the BPS LMS (Warkop) is no longer relevant and the app is developed on its own.
- **Decision:** PINTAR-STAT has its own sign-in, users, and records; production runs on a VPS at Hostinger. The former LMS requirements (sign-in bridge, grade sync, nightly user sync, CSV fallback) are dropped. 2026-11-27 (P-01): no integration is targeted for now; one may be added later as its own decision.
- **Consequence:** `PRD.md` (v4), `WORKFLOW.md` ("Still needs owner approval"), `CLAUDE.md` terms.

### D-05 Existing application code marked for rebuild (Decided, 2026-11-27)
- **Reason:** the code in `src/`, `public/`, and `e2e/` was built in the earlier sessions the owner rejected (D-01).
- **Decision:** the code stays untouched during setup and is rebuilt through tickets once the PRD rediscussion and the 3-mockup gate are done. Until then it is not a reference for names, tokens, or components, and its tests are not assumed genuine (W-01).
- **Consequence:** `TODO.md` Inbox, `DESIGN.md` sections 3 and 4.

### D-06 Designer runs on opus (Decided, 2026-11-27; overrides the model default in the setup interview)
- **Reason:** the 3-mockup gate starts from zero and carries the visual direction of the whole app.
- **Decision:** `.claude/agents/designer.md` uses `model: opus`; the other roles keep the defaults (router opus, worker and tester sonnet, reviewer by risk tier, scoper and Explore haiku).
- **Consequence:** `.claude/agents/designer.md`, `WORKFLOW.md` Roles table.

### D-07 Keep the `env-guard` hook beside the Read deny (Decided, 2026-11-27; amends W-08 "no hooks")
- **Reason:** the Read deny in `.claude/settings.json` does not cover shell commands that print secret files; the existing PreToolUse hook `tools/env-guard.js` blocks those (it blocked one during this setup).
- **Decision:** both stay. The hook is the only hook in the project; it forces no ritual before replies. Its Antigravity branch was removed.
- **Consequence:** `.claude/settings.json`, `tools/env-guard.js`, `CLAUDE.md` Skills.

### D-08 The KAM is not a target or final reference (Decided, 2026-11-27)
- **Reason:** the owner judged the content of `docs/kurikulum/kam-pembinaan-statistik-sektoral.md` too basic to serve as a goal or benchmark for the project.
- **Decision:** the KAM is background only. The study of what to teach (P-02) works from the five EPSS modules and the EPSS indicators, and every claim in it is marked as document fact, outside knowledge, or hypothesis; agreement between owner and Claude plus sources decides, not either side's word alone.
- **Consequence:** `docs/research/epss-foundation.md`, `TODO.md`.

### D-09 App shape: case sessions as the core, inside a learning path (Decided, 2026-11-27)
- **Reason:** the latest EPSS result shows almost every indicator held at level 3: rules and documents exist, practice and understanding do not (`docs/research/epss-foundation.md`, sections 7 and 8). Users are busy OPD data managers who cannot be forced. Of three candidate shapes (learning path, work cases, "my own data cycle"), work cases build awareness with the least burden.
- **Decision:** the core of the app is short sessions built around one realistic OPD work case each (for example "two offices report different numbers, why?"), solved by choosing and ordering steps. Sessions sit in an ordered learning path with visible progress. Working on the user's own real data is deferred to a later version. Gamification follows this: personal progress and OPD-level recognition, no arcade points.
- **Consequence:** `PRD.md` (requirements to be written in P-01), `DESIGN.md` (3-mockup gate screens).

### D-10 Visual asset sourcing for mockups and the app (Decided, 2026-11-27)
- **Reason:** the owner wants near-production mockups with real visual elements and has Canva with premium elements; Canva premium elements are likely not licensed as standalone assets outside Canva.
- **Decision:** (1) Canva first: the router opens a new Canva design through the Canva MCP, places the needed elements there, and exports them (or uses another legitimate Canva route) into `references/assets/canva/`. (2) If an element cannot be obtained that way, use reputable open-source assets with a clear license (well-known icon and illustration libraries), never low-quality or forced ones. (3) Every asset gets its source and license recorded in `references/assets/SOURCES.md`. The designer cannot call MCP tools, so the router prepares the assets before dispatching it.
- **Consequence:** `HANDOFF.md`, `TODO.md`, `references/assets/`.

### D-11 Owner colour references override the neutral-ratio anchor (Decided, 2026-11-27)
- **Reason:** the rigid 92% to 95% neutral rule produced cold, monotone screens the owner rejected (old D-16 at `282d36c`); the owner ordered that one mockup follow `references/inspiration/Referensi Warna dan Gaya.png`.
- **Decision:** at the 3-mockup gate, the colour-ratio anchor in W-10 and `DESIGN.md` section 2 does not override the owner's colour references (`banner.jpeg`, `Referensi Warna dan Gaya.png`); one option follows the latter. The other numerical anchors (spacing, type, contrast, overflow) still apply. The ratio for the app is set when `DESIGN.md` is locked.
- **Consequence:** `DESIGN.md` section 2 (at lock), U-01 designer brief.

### D-12 Colour direction from mockup option 1; icons and components wait for the skeleton (Decided, 2026-11-27)
- **Reason:** the owner found the colour and background of option 1 "Langit Pagi" comfortable and fun, but its icons and components too shallow; they cannot be designed well before the app skeleton (journey, courses, fun learning concept) exists.
- **Decision:** the colour and background direction of `references/mockups/option-1.html` is chosen, with small tweaks still allowed. Options 2 and 3 are dropped. Icons and components are not locked; they follow the skeleton draft (P-03, `docs/research/app-skeleton-draft.md`) and become a custom vector set instead of generic emoji. `DESIGN.md` is locked only after that.
- **Consequence:** `TODO.md` (U-01, P-03), `DESIGN.md` (at lock).

### D-13 GSBPM is the backbone; the first journey introduces GSBPM (Decided, 2026-11-27)
- **Reason:** the owner observed that the work is framed by GSBPM and the five modules are a knowledge base to draw from; today's OPD staff, and rotated staff even more, do not know GSBPM. IPS is a far target, so the first journey builds awareness, not skills, and must not feel like a lecture.
- **Decision:** (1) GSBPM (8 phases) is the backbone of the learning path; module content is pulled in when a phase needs it. (2) The first journey "Kenalan dengan GSBPM" has 7 sessions: a messy case first, then the map and the name GSBPM, then one data set followed through the 8 phases in 4 sessions, then the user sorts their own tasks onto the map. (3) The story data is the number of births in one kecamatan, shared by all users; personalisation comes in session 7. (4) Phase names appear in plain words with the official term beside them. (5) Session 7 uses "Pilah ke peta", which extends FR-03. Source: `docs/research/app-skeleton-draft.md` revision 2; the owner answered "Ya" to its section 7.
- **Consequence:** `PRD.md` (FR-03, FR-05), `TODO.md`, U-01 (signature element: the 8-phase map and phase icons).

### D-14 No second mockup round; build in Next.js from option 1 and tweak as we go (Decided, 2026-11-27; amends W-10 for this project)
- **Reason:** the owner judged the design direction clear enough (D-12, D-13) and wants one direction built in the real stack, then tweaked continuously.
- **Decision:** the 3-mockup gate is closed without another round. `designer` locks `DESIGN.md` once from `references/mockups/option-1.html` (tokens, type, background, shell) as a living direction that later tickets may adjust, and draws the custom SVG icons (8 GSBPM phases, states) into `references/assets/icons/`. Then the app is rebuilt in Next.js (D-02, D-05) through tickets: foundation (tokens and shell), the first journey map (FR-02, FR-05), the story session (FR-03). Visual tweaks after that go through normal tickets, each checked in a browser.
- **Consequence:** `DESIGN.md`, `TODO.md`, `HANDOFF.md`.

### D-15 Agent Vault as cross-project memory (Decided, 2026-11-27; closes the Inbox item "Agent Vault use")
- **Reason:** the owner wants every piece of reusable material stored where agents can retrieve it later, for this project and for other projects.
- **Decision:** `C:\Z_Hamdan\Agent Vault` holds distilled, reusable knowledge with a pointer to its source: domain facts, decisions with reasons, lessons from failures, proven tool pitfalls, playbooks, design principles. It holds no secrets, no personal names, no internal links, no status numbers, no transcripts. Only the router writes to it, at the end of a ticket pair or a session, or when the owner asks. The protocol and index are in its `README.md`. When a vault note and a project document disagree, the project document wins.
- **Consequence:** `CLAUDE.md` document map, `TODO.md` Inbox, `HANDOFF.md`.

### D-16 The home page is the GSBPM map; no date chip; mascots only inside sessions (Decided, 2026-11-27)
- **Reason:** reviewing F-01, the owner asked what the date was for, found the static cropped mascot PNG in the hero unfit, and asked whether the home would hold only a title.
- **Decision:** the home page shows a short greeting and, directly below it, the first journey map "Kenalan dengan GSBPM" (F-02) with the entry to session 1. No date chip (no learning purpose). Official mascots appear only inside sessions as a speaking colleague (for example the feedback band in F-03), not as a static decoration on the home page.
- **Consequence:** `DESIGN.md` 4.1 and 4.2, `TODO.md` (F-02), F-01 fix round.

### D-17 App architecture: five menus, a course chain on GSBPM, Course 0 first (Decided, 2026-11-27; amends D-13 and D-16)
- **Reason:** the owner separated two things D-13 had merged: introducing GSBPM (awareness of why) and using GSBPM as the backbone. He wants course selection before a journey, the modules retrieved only when the journey needs them, no BPS coach role, and progress at a pace that does not rush.
- **Decision:** (1) Users are only the sectoral statistics agents; no BPS coach role. (2) Menus: Beranda, Belajar, Pustaka, Peringkat (OPD and individual, dummy data for now; the formula comes later from BPS), Saya. (3) Courses form a chain: Course 0 "Kenapa Data Perlu Diurus" (awareness, built in depth first), then Courses 1 to 4 on the 4 SDI stages (groups of GSBPM phases). Course 1 is shown as icon and title only, not clickable; Courses 2 to 4 are not shown yet. (4) Paths have two node types: cerita (story case) and bekal (short knowledge session from the modules, opened when the story needs it, then kept in Pustaka). (5) Beranda: mascot with a job (state-aware greeting and a "Lanjutkan" card), the short course chain, a ranking snippet; this reverses the "no mascot on home" part of D-16. (6) The current `PRD.md` is not a reference for this and will be rewritten from the drafts (P-01). Details: `docs/research/app-architecture-draft.md`.
- **Consequence:** `TODO.md` (F-02 and F-03 replaced by P-04 and U-02), `HANDOFF.md`, `DESIGN.md` 4.1 hero row (at the next design ticket).

### D-18 Compact by context size, not per ticket pair (Decided, 2026-11-27; amends W-06 for this project)
- **Reason:** the owner saw a `/compact` request after B-01 and B-02 at 9% context and judged it needless.
- **Decision:** the router asks for `/compact` only at 50% context or more (or a usage limit), not after every ticket pair. Ticket boundaries stay compact-ready (docs committed, files current).
- **Consequence:** `.claude/agents/router.md` steps 9 and 10 and `WORKFLOW.md` ("Queue, merge, and push", "Context and tokens") aligned the same day. With the owner's approval the router profile also got ten read and export Canva MCP tools (search, list, read, assets, export, shortlink, help), because its `tools:` list had blocked all MCP tools and A-01 could not run; creating, editing, or generating Canva designs stays outside the router.

### D-19 Beranda for a new learner (option C), dev account renamed, build order (Decided, 2026-11-27)
- **Reason:** the wireframes show a learner mid-course; the dev account has zero progress, and its name "Pandu" collides with the mascot Pandu who greets on Beranda. The owner also stated that the Canva exports in `references/brand/` are references only, not assets ready to place in the app.
- **Decision:** (1) Beranda at zero progress follows option C: Pandu (as a speaking colleague) opens with the hook of Course 0 cerita 1 (one kecamatan, two birth numbers 412 and 389) and answer buttons instead of a "Mulai" button, any answer leads into cerita 1; below it a short map of Course 0 (7 cerita, 6 bekal, first node "Mulai di sini") and Course 1 as a locked icon. No zero counters, no empty progress bar. Ranking on Beranda shows the OPD only, after the ranking data exists; the individual rank stays hidden until the learner has activity. Beranda grows by learner state (new, in progress, away, Course 0 done); each state is built when it has content. (2) The dev account becomes "Rahmi", an OPD staff member. (3) Order: simple Beranda for the new learner, then the script of cerita 1 as a document for owner review, then cerita 1 as a full session, then saved progress and the "in progress" Beranda. (4) Mascot and course art: files in `references/brand/` guide style only; the production route for app art is decided separately.
- **Consequence:** `TODO.md` (B-03, U-03, P-05), `HANDOFF.md`, `references/brand/canva-karakter/README.md`.

### D-20 Laws of UX as a design gate; Beranda shows only what Beranda needs (Decided, 2026-11-27; amends D-19)
- **Reason:** the owner rejected the U-03 Beranda: it had no direction, it departed from the agreed wireframe (`references/wireframes/beranda.html`), and it listed the cerita of Course 0 on the home page. He asked to study the Laws of UX (https://www.uxdesigninstitute.com/blog/laws-of-ux/) and apply them.
- **Decision:** (1) Every UI brief and review uses the Laws of UX checklist (Agent Vault `design/laws-of-ux.md`; project rules in `DESIGN.md`). (2) Beranda carries only what Beranda needs: the Lanjutkan card (Pandu speaking, one primary action to the next session), "Perjalananmu" as course cards only (title, state, link to the course page; no cerita or bekal nodes, which belong on the course's own page), and the OPD ranking snippet once ranking data exists. No empty column, no zero counters. (3) UI briefs build on the agreed wireframe; the router does not invent a layout in brief prose. A new screen gets a `designer` mockup the owner sees before a worker builds it. (4) Amends D-19 item 1 (router's application of Hick's Law and the Von Restorff effect, owner may reverse): the three answer buttons become one primary action; Pandu's question stays on Beranda as the hook and the learner answers it on the first screen of cerita 1.
- **Consequence:** `TODO.md` (U-04), `DESIGN.md` (UX checklist section), `docs/content/course-0/cerita-1.md` section 1, Agent Vault.

### D-21 Framework rebuilt one question at a time; PRD v5 is the single reference (Decided, 2026-11-27; amends D-17, D-19, D-20)
- **Reason:** the owner found that direction was lost: too many overlapping references (PRD v3, PRD v4, two drafts, wireframes, mockups) and decisions amended again and again, while screens were designed before the framework was settled. He asked to stop mockups ("Sudahi mockup-mockup ini"), to leave course content for later, and to restart the framework one question at a time.
- **Decision:** (1) Context: the app is the change project of the Kepala BPS in the current diklat (to the end of 2026); it must be online by then to be shown as the diklat result; use by OPDs is not yet set; development continues. EPSS is every 2 years (Peraturan BPS 3/2022, Pasal 7); the 2026 IPS is 2.93. (2) Measurable goals: used, understood, useful. (3) Roles: agents (likely 2 per OPD), the owner as single admin, leaders without accounts through a public link; no BPS coach role. (4) Google sign-in; registration with an OPD code and admin approval; OPD moves the same way, history kept; personal data limited to name, Google email, OPD. (5) Courses in a fixed order on GSBPM; a skip test is a later extension; session type per course, story-game only for Course 0. (6) Learning is free to repeat and not graded. (7) Test, certificate, and prizes are parked to be matured with the team as one feature; the test is needed because the Kepala BPS intends prizes for good results, drawn among the top. (8) OPD ranking by average per registered agent; individual activity ranking opt-in, top 10 plus own position; monthly reset with every month archived. (9) Public landing page with Google sign-in and a call to action to the public OPD ranking. (10) Agent menus: Beranda, Belajar, Pustaka, Peringkat, Saya; Pustaka stays as a reference at work. (11) No automatic reminders in the first version. Amendments: D-17 (the individual ranking tab becomes opt-in), D-19 item 1 and D-20 items 2 to 4 (Beranda is derived again from this framework; the "designer mockup before build" step is dropped; the Laws of UX checklist stays). Time estimates are not used for scoping (owner).
- **Consequence:** `PRD.md` v5; archive banners on `docs/PRD-v3.0-draft.md`, `docs/research/app-skeleton-draft.md`, `docs/research/app-architecture-draft.md`; `TODO.md` (P-01 done, U-04 dropped, P-05 parked); `HANDOFF.md`; Agent Vault.

### D-22 Beranda, 9 Kelas, titles, and screen terms (Decided, 2026-11-27; amends D-21)
- **Reason:** with the framework settled (D-21), the owner and the router derived Beranda one question at a time, using the owner's dashboard references (`references/inspiration/ref*.jfif`) for structure only, not as a copy.
- **Decision:** (1) Beranda's main job is the next step, supported by the OPD position. (2) Desktop has three areas: a left sidebar (menu, profile with title), the main column, a right column; mobile stacks greeting, path, OPD card, with a bottom navigation bar. The desktop top bar is replaced by the sidebar. (3) Top: a state-aware text greeting with a small title badge; no mascot, no hero button. (4) Main: a gently curved horizontal path of the Langkah of the current Kelas; only the current Langkah shows its title and "Lanjutkan"; the whole path links to the Kelas page at that Langkah. Only the current Kelas appears on Beranda; the chain of Kelas lives in Belajar. (5) Right: OPD card with rank this month, days left in the period, link to Peringkat; a pending agent sees that the account is being checked. The individual top 10 appears only on Peringkat. (6) After registration the first Langkah of the introduction Kelas starts while the agent waits for approval; it can be postponed; progress counts once approved. (7) Finishing a Kelas is a celebration moment (not a card) that awards a title; office theme. (8) Structure: 9 Kelas, the introduction plus one per GSBPM phase; GSBPM sets the order, the five modules supply content, EPSS is the reason for content choices; SDI is content from Module 1, its 4-stage grouping is not used. (9) Titles, Kelas 0 to 8: Melek Data, Penerjemah Kebutuhan, Arsitek Data, Perakit Instrumen, Penjelajah Data, Penjernih Data, Detektif Data, Pencerita Data, Nakhoda Data; invented, avoiding real civil-service position names. (10) Screen terms: Kelas and Langkah, titles instead of numbers; working terms never on screen; "fase" reserved for GSBPM. (11) The OPD ranking weighs activity and progress in completing Kelas, averaged per registered agent; test scores decide prizes only.
- **Consequence:** `PRD.md` v5.1 (FR-02, FR-03, FR-04, FR-06, FR-09 updated; FR-10, FR-11 added); `DESIGN.md` (pending changes note, folded in by U-05); `TODO.md`; `HANDOFF.md`; Agent Vault.

### D-23 Build Beranda first, with its own design and provisional development data (Decided, 2026-11-27)
- **Reason:** the owner chose to build Beranda before the other v5.1 features, and wants every icon, element, and component on it to be the app's own so the result is distinctive and not cheap. Kelas content and the ranking weights are not decided yet, but Beranda's path and OPD card need data.
- **Decision:** (1) Order: U-05 (designer: own SVG icons, title badge frame and 9 emblems, component spec in `DESIGN.md`, no screen mockups), then B-04 (development data), then U-06 (build Beranda). (2) Provisional data for local development only, replaced later: the introduction Kelas "Kenapa Data Perlu Diurus" with the 7 Langkah titles of the archived draft (first: "Satu angka, dua versi"); about 10 dummy OPDs with a rank this month (for example Diskominfo 7 of 10); the dev account Rahmi keeps zero progress, plus a quick way to view other states (in progress at Langkah 3, Kelas finished) to judge the greeting and the path. These titles and counts are fillers, not decisions on Kelas content.
- **Consequence:** `TODO.md` (U-05, B-04, U-06), `tickets/U-05.md`, `tickets/B-04.md`, `HANDOFF.md`.

### D-24 Title badge without a frame; no large badge beside the greeting (Decided, 2026-11-27; amends U-05)
- **Reason:** reviewing the U-05 preview, the owner found the large title badge to the left of the greeting redundant (the small title pill already shows it) and the 16-lobe seal frame around the emblems absurd.
- **Decision:** (1) The Beranda greeting has no large badge or seal beside it; only the small title pill stays. (2) The seal frame (`title-frame.svg`) is removed everywhere for now; title emblems are shown without a frame, including in the Kelas-finished celebration and on Saya.
- **Consequence:** `TODO.md` (U-07: `designer` updates `DESIGN.md` 4.5, `preview.html`, and its screenshots, and deletes `title-frame.svg`; runs before U-06), `HANDOFF.md`.

### D-25 Beranda redesign set by the router from research, no mockups (Decided, 2026-11-28; amends the U-05 and U-08 look, keeps D-22 structure and FR-10)
- **Reason:** the owner judged the built Beranda far from designed and not "fun": the sidebar reads as a floating card, the journey icons are basic icons altered, and template labels such as "OPD kamu · November" are slop. He kept the sidebar icons, ruled out copying the references and making mockups, and told the router to think, learn, and research the dashboard's own form, using web component libraries as tools ("Tidak perlu mockup ... berpikir sendiri, belajar sendiri, mencari referensi ... situs komponen web ... bisa dijadikan senjata").
- **Research (router, 2026-11-28):** Octalysis (8 core drives: accomplishment needs a visible challenge; ownership; social influence; light scarcity; "sensation" as the hidden ninth drive); Duolingo's learning path (one clear path, tactile 3D nodes, motion); Brilliant (adult learners, content itself as the visual, tactile buttons, warm calm surfaces); Magic UI (MIT), React Bits (MIT plus Commons Clause, use inside an app allowed), shadcn/ui (MIT) as component sources.
- **Decision:** (1) The Langkah path becomes the agent's own growth curve: a rising path on chart paper, done part solid with a filled area, the rest dashed like a projection, ending at the emblem of the title the Kelas awards (still the "gently curved horizontal path" of FR-10). (2) Each Langkah token carries hand-drawn tally marks (turus) for its number, a counting sign every Indonesian learns in school, on chunky 3D tokens; the current one is raised, yellow, gently moving, with its numbered title and a tactile "Lanjutkan". (3) The desktop sidebar is a full-height panel on the left edge, not a card; its icons stay. (4) No eyebrow or kicker labels: a label must add information the title does not; numbers read as plain sentences ("Peringkat 7 dari 10 OPD"). (5) The OPD card shows the standing as a strip of all OPDs with the agent's OPD lit, animated numbers, and a ring for the days left. (6) Components are copied as owned source from Magic UI (MIT, attribution kept); motion uses Motion and respects reduced motion. (7) The router judges the built result in the browser against this direction before merge; no separate mockup step.
- **Consequence:** `TODO.md` (U-09 shell and OPD card, U-10 growth curve), `tickets/U-09.md`, `tickets/U-10.md`, `DESIGN.md` 4.1, 4.3, 4.5, and 6 updated by those tickets, `HANDOFF.md`.

### D-26 Beranda as a dashboard after codexrui dashboard-v26; the right column is the OPD ranking; design iterations skip the ticket checks (Decided, 2026-11-28; amends D-22 (5), D-25 (1) and (5), FR-10)
- **Reason:** the owner expected the right column to hold the OPD ranking, as he meant in the D-22 discussion (D-22 (5) recorded only the agent's own OPD rank, a router recording error). He gave `https://codexrui.com/components/dashboard-v26` as the dashboard reference, to be adapted with the app's own components, and said that for designing Beranda the verification, tests, and other steps are skipped for now, because each small visual change took long and many tokens and was revised anyway.
- **Decision:** (1) Beranda layout after dashboard-v26: date and a large greeting with a live line ("OPD-mu di peringkat N dari M bulan ini") beside a card for the next Langkah (tally token, "Lanjutkan"); a row of three stat cards (current Langkah with a bar per Langkah, days left with a month ring, next title with its emblem); a panel listing every Langkah of the current Kelas with tally tokens; the right column is the OPD ranking of the month (all OPDs, the agent's OPD highlighted, link to Peringkat). Calm pale-blue backdrop and white panels instead of the sky gradient. (2) While Beranda is being designed, the router builds directly on `main` (Executor: router) and skips tickets, tests, verify, and reviewer; the owner judges on localhost. Once the owner accepts the look, one cleanup ticket restores tests, `DESIGN.md`, and the PRD text, and removes dead code.
- **Consequence:** `PRD.md` FR-10 text to update at the cleanup; U-10 superseded (its growth curve stays in its worktree for possible reuse); `TODO.md`, `HANDOFF.md`.

### D-27 Beranda main follows dashboard-v26 closely, written as our own code with our data (Decided, 2026-11-28; amends D-26 (1))
- **Reason:** the owner asked for the main area to match `https://codexrui.com/components/dashboard-v26` exactly, up to the Notifications, Assignments, and Calendar row, on one screen. The preview files say "licensed for viewing only. The source code is sold at CodeXr UI", so copying its CSS, markup, or SVG art would breach that licence. The owner chose option (b): own code, same look, and our own data in the text.
- **Decision:** (1) layout, proportions (desktop zoom 0.82), palette, Plus Jakarta Sans, and motion follow the reference as measured from the rendered DOM; markup, class names, icons, and art are our own; no file from the reference enters the repo. (2) Slots: hero = date, state-aware greeting plus "Siap mulai/lanjut Langkah n?", Kelas line, live OPD rank pill; board strip = "Lanjutkan" plus one board per Langkah with a tally token; KPI tiles = Langkah done, OPD rank, days left in the month, next title; panels = OPD ranking top 3 (or top 2 plus the agent's OPD), Langkah deck, week calendar with last completion, today, and the month's ranking close. (3) Breakpoints moved for the 256px sidebar. The `.screen` backdrop outside main is unchanged.
- **Consequence:** wording written by the router is provisional (TODO Inbox); `DESIGN.md`, E2E, and PRD text wait for U-12.

### D-28 Kelas 0 Langkah get animated line illustrations in the dashboard-v26 style (Decided, 2026-11-28)
- **Reason:** the owner pointed at the reference board art ("Stay organized" and the others): inked, layered, and moving, not flat. He wants that kind of icon for the Langkah of Course 0; Kelas icons are a separate, later decision.
- **Decision:** seven own illustrations (viewBox 160x130, ink stroke 2.4 with round caps, ink, paper, and accent fills, one looping motion each: swing, bob, twinkle, marching dashes, growing bars) in `src/components/home/langkah-art.tsx`, one per Kelas 0 Langkah; done and current play, upcoming are grey and paused; hover scales by 1.06. Other Kelas fall back to the tally token. Nothing is copied from the reference.
- **Consequence:** the Langkah boards on Beranda use them now; the Kelas page uses them when built.

### D-29 Lean router briefs, direct design references, and full-file Agent Vault triggers (Decided, 2026-12-02; amends W-11 for this project)
- **Reason:** overly detailed router briefs increase router hallucination because the router does not inspect full source files, and translating visual references into long prose loses visual nuance. Meanwhile, individual Agent Vault rule files are short (about 20 to 50 lines); summarizing them in `scoper` drops their concrete patterns and checklists.
- **Decision:** (1) Keep router ticket briefs lean: capture only the owner's cleaned-up request (`Goal` and explicit constraints) plus the narrow list of relevant target `path:line` files so scope stays tight. (2) For design tasks with visual references (such as files in `references/inspiration/`), point to the reference file paths in the ticket so `worker` (and `reviewer`) view them directly via `read_file`, paired with a 1-line note of how the owner intends to use them. (3) Amend `W-11`: `scoper` still runs the two-tier lookup (`.vault-cache/index.md` -> matching `<domain>/index.md`) by `Trigger`, but lists exact `<repo-root>/.vault-cache/<domain>/<rule>.md` paths (at most 2 to 3) instead of summarizing them. `worker` and `reviewer` read those full rule files directly and may self-trigger by checking `<repo-root>/.vault-cache/<domain>/index.md` when a new concern arises mid-task (opening only the matching rule file, never the whole vault). Project docs still override vault rules.
- **Consequence:** `WORKFLOW.md`, `.agents/skills/router/SKILL.md`, `.agents/agents/scoper.md`, `.agents/agents/worker.md`, `.agents/agents/reviewer.md`, `tickets/_TEMPLATE.md`.

### D-30 Adaptive execution strategy: Direct vs Isolated Execution and worktree optimization (Decided, 2026-12-02; amends W-04, W-07, W-10; generalizes D-26)
- **Reason:** mandatory worktrees for every Tier 1 ticket created ~17+ worktrees (including sequential Beranda iterations U-14 to U-17), duplicating ~523 to 574 MB of `node_modules` and spending minutes on NTFS `npm ci` per worktree without concurrency benefit. In addition, `wt.sh land` refused unrelated dirty files on `main`, and `git worktree remove --force` left 13 empty `.next` reparse-point ghost folders in `_wt/` on Windows.
- **Decision:** (1) Decouple risk tier (`Tier 0/1/2`, which sets verification and review rigor) from execution strategy (`Direct Execution` vs `Isolated Execution`). Execution isolation must be justified by task requirements and risks, not imposed universally. (2) Adopt a soft preference-based policy: Direct Execution is preferred for sequential and iterative development (especially exploratory UI, visual, animation, or prototype iterations and localized fixes) when isolation provides no meaningful benefit; Isolated Execution (git worktree) is selected when justified by genuine concurrency, file/conflict risk, risky refactoring, or separate dependency/environment needs. The Main Agent (`router`) selects and may adapt the strategy contextually as conditions change, preserving workspace integrity and recoverable state on any transition. (3) Direct Execution enforces explicit safety guardrails: inspect `git status` and branch first, preserve pre-existing uncommitted work, allow at most one writer on the main checkout at a time, never run destructive git commands without owner approval, and keep Tier-appropriate verification (`tools/guard.sh --baseline`, `tools/verify.sh`, `reviewer`). (4) Optimize `tools/wt.sh`: reuse main `node_modules` via directory junction/symlink (`NODE_MODULES_REUSE='auto'`) when `package-lock.json` matches `BASE` and dependencies are unchanged (fallback to `INSTALL_CMD` automatically or via `--fresh-deps`), unlink junctions safely before removal, clean residual Windows `.next` reparse-point shells on removal, check file-level overlap in `wt.sh land`, and provide read-only `wt.sh status`.
- **Consequence:** `WORKFLOW.md`, `AGENTS.md`, `.agents/skills/router/SKILL.md`, `.agents/agents/worker.md`, `.agents/agents/tester.md`, `.agents/agents/reviewer.md`, `.agents/agents/scoper.md`, `tickets/_TEMPLATE.md`, `tools/workflow.conf`, `tools/guard.sh`, `tools/wt.sh`.

### D-31 Interactive visual learning (Brilliant-style), 9-Kelas GSBPM curriculum blueprint, and Kelas 0 redesign (Decided, 2026-12-03; amends D-09, D-21, D-22)
- **Reason:** the owner reviewed the learning approach in the uncommitted `langkah-1` prototype and found text-heavy narrative simulation too demanding in reading, context-holding, and attention for busy OPD staff. In addition, Kelas 0 Langkah 1 dove into a narrow definition discrepancy (Dinkes 412 vs Dukcapil 389) rather than introducing GSBPM itself, and a pure 8-phase GSBPM outline left gaps around institutional roles (SDI/SSN), recurring Level 4 EPSS governance habits, and the Kompromin-dominant reality of OPD work (`modul-03` Table 2).
- **Decision:** (1) **Pedagogy:** replace narrative story-game simulations with Brilliant-style interactive visual learning adapted for OPD sectoral statistics: 4 to 6 micro-screens per Langkah (2 to 3 minutes), at most 2 short sentences per screen, direct visual manipulation of simplified work artifacts with instant feedback, Pandu as a compact inline avatar beside the 1-sentence micro-feedback (lightweight, no mandatory VO), and a closing takeaway card saved to Pustaka. All 9 Kelas are built on five reusable visual primitives: `Interactive Pipeline`, `Live Rule Toggle`, `Spot & Fix Artifact`, `Role / Bucket Mapper`, and `Before / After Compare`. (2) **Structure (Option 1):** keep 9 Kelas (Kelas 0 introduction + Kelas 1 to 8, one per GSBPM phase) as a clean 1:1 retrieval anchor, with adaptive Langkah counts (3 to 6 Langkah per Kelas) so lighter Kompromin phases (Fase 3, 4, 8) stay sharp rather than padded. (3) **Three curriculum adjustments:** Kelas 0 introduces both the 8-phase GSBPM map and the institutional ecosystem stage (Produsen Data OPD, Walidata Diskominfo, Pembina Data BPS, SSN Statistik Dasar vs Sektoral, Kompromin vs Survei); examples across Kelas 1 to 8 are Kompromin-first with survey-only subprocesses (sampling frame, weighting) shown as contextual branches; each operational Kelas embeds a recurring governance layer (Quality Gate, metadata/documentation trail, Walidata/BPS coordination) to bridge EPSS Level 3 to Level 4. (4) **Kelas 0 redesign:** 6 Langkah focused on the GSBPM mental model from Langkah 1 onward (`docs/curriculum-blueprint.md`), starting with the owner-approved Langkah 1 "Kenapa Data Tidak Bisa Langsung Jadi?" using the active posyandu dataset (`docs/content/kelas-0/langkah-1.md`). The Dinkes 412 vs Dukcapil 389 case moves to Kelas 1 or 2 as a lightweight `Live Rule Toggle`; the older `docs/content/course-0/cerita-1.md` script and the previous 3D `langkah-1` prototype are superseded for curriculum direction.
- **Consequence:** `PRD.md` (v5.2: FR-02, FR-03, section 7), `docs/curriculum-blueprint.md`, `docs/content/kelas-0/langkah-1.md`, `DECISIONS.md` section C, `TODO.md`, `HANDOFF.md`, `AGENTS.md`.

### D-32 Curriculum v2: data literacy first, then the agent's own job, personalized (Decided, 2026-12-17; replaces the structure of D-31 (2) to (4), keeps its "manipulate first, name later" pedagogy)
- **Reason:** BPS staff told the owner that sectoral agents do not know that their work is statistics work and do not know basic terms such as Kompromin. BPS regency reports elsewhere show the same pattern, plus staff rotation. The D-31 curriculum and the `research/` modules (`MOD-00` to `MOD-06`) start at the BPS framework (GSBPM phases, Standar Data, ROMANTIK) and assume a literacy the agents lack. The owner also found the current sessions not visual or interactive enough, with no sense of statistics on screen.
- **Decision:**
  1. **Structure.** Two parts, 9 Kelas (0 to 8), 34 Langkah (corrected from 31; Part A 15 + Part B 19):
     - Part A "Kenal Data" (Kelas 0 to 3): records are data; tidy tables; summary numbers; presenting data.
     - Part B "Kerjaku sebagai Agen" (Kelas 4 to 8): role and yearly calendar; Standar Data; metadata; checks before sending; the yearly routine.
     GSBPM moves to an awareness Langkah at the end and no longer sets the Kelas order.
  2. **Personalization.** Examples come from the agent's OPD sector and Solok Selatan kecamatan. In Part B the agent carries one dataset their OPD really produces ("Dataku") from the Daftar Data row to a package sent to the walidata.
  3. **Rhythm and mechanics.** Every Langkah follows the same rhythm: Kasus, Coba, Lihat, Namai, Simpan. Each one shows a reacting statistical visual (chart, total, map or flow). Mechanics come from one catalog: mini sheet, slider, rule toggle, kecamatan map, timeline, form card, handover flow, chart switcher. The spreadsheet is one mechanic among them.
  4. **Content.** The `research/` evidence (Kompromin share, defect list, legal updates, misconceptions) feeds Part B. `docs/content/kelas-0/langkah-1.md` to `langkah-6.md` are superseded.

  Details, provisional titles and open questions are in `docs/curriculum-blueprint.md`.
- **Consequence:** `docs/curriculum-blueprint.md` (rewritten), `PRD.md` (v5.3: FR-02, FR-03, FR-11, section 7), `DECISIONS.md` section C, `TODO.md`, `HANDOFF.md`, `AGENTS.md` document map. The code is not changed yet: `MOD-00` to `MOD-06` stay until each new Kelas replaces them.

### W-12 Verification by driving the real app; guard and verify scripts removed (Decided, 2026-12-17; supersedes W-08, amends W-04, W-10)
- **Decision:** remove `tools/guard.sh`, `tools/verify.sh`, and the five obra/superpowers skills. In 76 tickets the guard recorded no catch, it fails when run inside a worktree (Inbox since 2026-11-28), and a clear ticket brief already keeps subagents in scope. The router checks scope with `git diff --stat` against `Allow` and runs the ticket's `## Verify` commands itself. Behaviour is proven with the project skill `verify-pintar-stat` (launch, doctor, drive, evidence, cleanup, plus a feature map), generated with poteto's `create-verification-skill` and kept current with `maintain-verification-skill`. Kept: `TODO.md` (Inbox and execution order), `tickets/`, the router, and `tools/wt.sh`.
- **Consequence:** `AGENTS.md`, `WORKFLOW.md`, `.agents/skills/router/SKILL.md`, `.agents/agents/worker.md`, `tickets/_TEMPLATE.md`, `tools/wt.sh`, `tools/workflow.conf`.

### W-13 New remote Pintar-Stat_V2; only `main` is pushed (Decided, 2026-12-17; amends W-06)
- **Decision:** `origin` is `https://github.com/Nazhra05/Pintar-Stat_V2`, a new repository whose default branch is `main`. Work happens on local branches, is merged into `main`, and only `main` is pushed. The former `origin` (`Nazhra05/pintar-stat`) is kept as the remote `v1` for reading. The first push of `main` carries the full V2 history (the former `feat/research-v2-app` line plus W-12, V-01, U-34 to U-36).
- **Consequence:** `WORKFLOW.md` (Queue, merge, and push), `AGENTS.md` rule 6, `HANDOFF.md`.

### D-33 Reset all learning code tied to the old curriculum; pilot with Langkah 0.1 to 0.3 (Decided, 2026-12-18; amends D-32 consequence and blueprint section 8)
- **Reason:** nothing was built with curriculum v2 yet, so replacing the old modules Kelas by Kelas would keep a parallel app alive for months. The old curriculum types, registry and copy (`src/domain/curriculum/`) also drive the diagnostic Cek Awal (`/mulai`), Alat Kerja (`/alat-bantu`), Kesiapan Tim (`/kesiapan`), Saya and Beranda; none of the last three features is in `PRD.md` v5.3 except Beranda.
- **Decision:**
  1. Remove the old learning code at once: modules `MOD-00` to `MOD-06`, their labs, the diagnostic, spaced retrieval, capstone, job aids, readiness, the old Saya and the old Beranda, with their tests.
  2. Drop the five tables that only served them: `learner_profiles`, `module_progress`, `spaced_retrieval_items`, `workplace_portfolios`, `transfer_evidence_logs` (local development data only). Progress uses `courses`, `course_steps` and `step_completions`.
  3. Build a pilot of three Langkah first: 0.1, 0.2 and 0.3 of Kelas 0, from the approved storyboards in `docs/content/kelas-0/`. Langkah 0.4 shows in the path as not ready. The rest of curriculum v2 waits for the owner's review of the pilot.
  4. Kept: landing (trimmed to what exists), shell, Beranda rebuilt to FR-10 (greeting, Langkah path, OPD card), Belajar, and a Pustaka that lists the takeaway cards of completed Langkah (FR-08).
  5. Google sign-in (FR-06) is discussed later; the dev account stays until then.
- **Consequence:** `PRD.md` FR statuses, `ARCHITECTURE.md` sections 1 to 3, `TODO.md` (L-20), `HANDOFF.md`, `docs/curriculum-blueprint.md` section 8.

### D-34 The official documents in `docs/kurikulum/` are the source of truth for learning content during the UU 28/2026 transition (Decided, 2026-12-18; answers H-01 question 5)
- **Reason:** UU 28/2026 on Satu Data Indonesia (in force 3 November 2026) revokes the SDI rules (Pasal 139, Penjelasan names Perpres 39/2019) and leaves the details to implementing rules due within 1 year (Pasal 140). BPS staff told the owner (verbal) that nothing has been converted yet: during the transition all statistics rules in use stay in use, and the new UU will be adopted step by step later.
- **Decision:**
  1. The PSS and EPSS modules in `docs/kurikulum/` and the regulations they cite (PerBPS 4/2019, 4/2020, 5/2020, 4/2021 on SDSN, 3/2022) are the valid sources for the audit and for all content. No reconciliation of the modules against UU 28/2026 now.
  2. `docs/kurikulum/uu-28-2026-satu-data-indonesia.md` stays as a reference for the later adoption phase, not as a content source.
  3. Claims outside `docs/kurikulum/` that contradict it do not apply until verified, for example "PerBPS 10/2023 replaced PerBPS 4/2021" in `docs/curriculum-blueprint.md` section 7.
  4. Content does not name Perpres 39/2019 as the current legal basis; it describes the practice in use, so it survives the transition.
  5. Review this decision when the implementing rules of UU 28/2026 are issued (due by November 2027) or BPS announces the conversion.
- **Consequence:** `HANDOFF.md`, `docs/curriculum-blueprint.md` section 7 (claim marked unverified).

### D-35 Competency boundary locked; audit tools adopted before the per-Langkah audit (Decided, 2026-12-18; applies H-01 immediate item 1 and structural item 8; amends blueprint section 9 answer 7)
- **Reason:** the audit H-01 drafted the boundary before D-34 and left four points open. The owner, a sole developer and not a PSS specialist, accepted the recommended working answers; the per-Langkah audit corrects them if needed.
- **Decision:**
  1. The competency boundary in `docs/curriculum-blueprint.md` section 2 is the scope for every Langkah objective.
  2. Metadata variabel and indikator are P; metadata kegiatan is A.
  3. Daftar Data: identifying the own unit's data is P; the forum and full procedure are C.
  4. The BPS template to Kominfo flow is the main data flow taught (4.1, 8.1); it replaces the e-Walidata assumption.
  5. Part A adds the prerequisite "one row is one unit, each column is a variabel".
  6. Kelas 5 teaches applying the BPS Standar Data and giving input, not writing one.
  7. The Learning Design Card and the six rejection tests in `docs/content/README.md` apply to every Langkah, including the built 0.1 to 0.3; the per-Langkah audit uses them. (Replaced by D-47: the design card of the skill `interactive-learning-architect`.)
  8. H-01 section C change 5 (UU 28/2026 vocabulary) is dropped under D-34.
- **Consequence:** `docs/curriculum-blueprint.md` (section 2, section 9 answer 7), `docs/content/README.md`, `HANDOFF.md`.

### D-36 Build Kelas 0 and Kelas 1 on the 0.1 pattern without owner stops; no numbers in the learner UI (Decided, 2026-12-18; amends the owner-approval step of DESIGN.md "Building a new Langkah" for this batch)
- **Reason:** Langkah 0.1 is the approved reference (owner, 2026-12-18), so the screens of the other Langkah can follow its pattern without approval rounds. The owner checks the result the next day. Numbers such as "Kelas 0" and "Langkah 0.1" help development but confuse learners.
- **Decision:**
  1. Scope: every Langkah of Kelas 0 and Kelas 1, audited first (C-04, C-05), then built one ticket at a time (Execution order in `TODO.md`), then one review and verify pass over all of them (R-01). Langkah the audit adds are built in course order.
  2. The router approves Learning Design Cards and screen tables in this batch and marks them "approved by router under D-36, owner to check". New learner copy is listed in the ticket report for the owner.
  3. Build tickets use only what building needs: `DESIGN.md`, the shared blocks, the screen checklist with real interaction at both viewports, and `verify-pintar-stat`. The full `better-interface` and `emil-design-eng` review runs once, in R-01.
  4. Learner-facing text never shows Kelas or Langkah numbers; it uses the title, which names what the Langkah teaches. Routes, code, docs and tickets keep the numbers.
- **Consequence:** `TODO.md` (Execution order, V-02 to R-01), `HANDOFF.md`.

### D-37 All work directly on `main`; the project is ready for Antigravity IDE (Decided, 2026-12-21; supersedes the branch rule of W-13 and the isolated execution of D-30)
- **Reason:** the owner wants every change visible at once in their port 3000 dev server and finds worktree landing overhead unnecessary ("Semua progres untuk kedepannya semua pekerjaan di main saja", 2026-12-21). The owner also asked that Antigravity IDE can develop the project directly, but `verify-pintar-stat` lived in `.claude/skills/`, the design and code review skills only in the owner's `~/.claude/skills/`, and Oxlint was not in the project.
- **Decision:**
  1. All work happens in the primary checkout on `main`: no `tools/wt.sh` worktrees, no `t/<ID>` branches. Parallel subagents edit disjoint files. Commit and push only `main`, when the owner or the router flow (W-06) says so.
  2. `.agents/skills.json` registers `.claude/skills/` so Antigravity sees `verify-pintar-stat`. On the owner's machine, `~/.gemini/config/skills.json` (machine-local, not in git) registers the review skills from `~/.claude/skills/`.
  3. Oxlint is a devDependency with `npm run lint:oxlint` (fails on warnings).
  4. Open: browser verification (`verify-pintar-stat`, `npm run test:e2e`) still refuses the primary checkout, because a second `next dev` in the same folder conflicts with the owner's port 3000 server (Inbox).
- **Consequence:** `AGENTS.md` (rule 6, Commands, Skills), `WORKFLOW.md`, `.agents/skills/router/SKILL.md`, `.agents/skills.json`, `package.json`, `TODO.md` (Inbox), `HANDOFF.md`.

### D-38 Interactive Learning Architect (ILA) rebuild pattern and Source Isolation Gate (Decided, 2026-12-21)
- **Reason:** owner reviews of the first Kelas 1.1-1.2 rebuild and the first Kelas 0 rebuild found bias toward untrusted draft storyboards (`docs/content/`) and legacy UI patterns, friction from forcing `Periksa` onto drag-and-drop card sorting, ambiguous typo wording in 0.4, excessive chrome (eyebrow pills, topbar Hint/Reset, status chatter, external links, red error chrome, `·` separators, color-blind hatch patterns), and repetitive summary card diagrams.
- **Decision:**
  1. **Source Isolation Gate:** when designing or rebuilding any Langkah with `/interactive-learning-architect`, read only official modules in `docs/kurikulum/` and the topic/competency boundary in `docs/curriculum-blueprint.md`. Do not read `docs/content/` drafts or legacy `langkah-*.tsx` / `kelas-*.ts` for scenarios, mechanics, data, or copy.
  2. **Minimal focus chrome (`IlaShell` and `IlaSummaryCard`):** topbar shows only `Keluar`, the lesson title, and a thin GPU `scaleX` progress bar. Dock stays empty while idle, with `Kembali` to the left of the primary CTA from screen 2 onward (preserving previous screen state). No eyebrow pills, no topbar Hint/Reset, no red/rose error surfaces (wrong verdicts use calm Warm Amber `#FFFBEB`/`#F59E0B`/`#B45309`), no `✓`/`✕` verdict symbols, no diagonal color-blind hatch patterns (out of scope), no `·` separators, and no status badges or external links on summary cards.
  3. **Dual evaluation physics:** use `direct_instant` (immediate evaluation, zero `Periksa` or `Coba lagi` wall, smooth glide-back on miss) for direct manipulation such as drag-and-drop or tap-to-bucket grouping; reserve `explicit_commit` (`Periksa` + lock-on-wrong + `Coba lagi`, with `Kenapa?` unlocking at attempt #2+ without spoiling the answer) for multi-select, multi-field tallies, and consequential choice prompts.
  4. **Naive-learner prompt clarity and varied summary art:** state explicitly whose perspective is judged whenever data is flawed (for example, a leader who only sees the mistyped table), and give every compact editorial summary card (`max-width: 560px`) a concept-fitted SVG composition in Sky Azure + Warm Amber instead of cloning one `left card -> arrow -> right card` template.
- **Consequence:** `.agents/skills/interactive-learning-architect/`, `src/components/langkah/ila/`, `src/domain/learning/ila-motion.ts`, `src/components/langkah/langkah-0-1..4.*`, `src/components/langkah/langkah-1-1..2.*`, `src/domain/learning/kelas-0-1..4.*`, `src/domain/learning/kelas-1-1..2.*`, `HANDOFF.md`, `TODO.md`.

### D-39 App Shell Brilliant-inspired visual enrichment and separated illustration system (Decided, 2026-12-22)
- **Reason:** App Shell pages outside `IlaShell` felt visually sparse, overly monochromatic blue, and structurally uniform, while Class and Langkah icons shared the same simplified style. A dedicated App Shell design spec was needed so player rules in `DESIGN.md` do not leak across unrelated pages.
- **Decision:**
  1. Separate design docs by scope: `DESIGN.md` governs the Langkah player (`src/components/langkah/`, `IlaShell`, `IlaSummaryCard`) strictly; `DESIGN-APP.md` governs all App Shell pages (`/beranda`, `/belajar`, `/belajar/[kelas]`, `/profil`, `/pustaka`, `/peringkat`). Landing Page (`/`) and ILA stay protected and unchanged.
  2. Expand the Sky Azure `#009FE3` brand anchor into a semantic 7-hue palette with per-Kelas identity in `src/domain/learning/kelas-meta.ts` (`0` Sky `#009FE3`, `1` Teal `#36B9A0`, `2` Violet `#6758E8`, `3` Coral `#FF7970`, `4` Indigo `#5869E8`, `5` Warm Yellow `#FFC857`, plus Cyan `#62D3E8` for Dataku and `#2` podium).
  3. Separate Class illustrations (`public/illustrations/kelas/kelas-0..5.webp`, `512x512` transparent WebP), Editorial spot illustrations (`public/illustrations/editorial/{beranda-complete,peringkat-podium,pustaka-dataku}.webp`), and 23 multi-color 3-layer Langkah SVGs (`src/components/icons/step-icons*.tsx`, `viewBox="0 0 128 128"`), with explicit `flex-shrink: 0` sizing.
  4. Give each App Shell page a distinct Brilliant-inspired composition grounded in real database data, and remove 12 orphaned legacy modules (`langkah-frame.tsx`, `answer-result.tsx`, `finish-card.tsx`, `result-slot.tsx`, `use-drop-targets.ts`, `drop-target.ts`, `drop-target.test.ts`, `langkah.css`, `motion-tokens.ts`, `focus-header.tsx`, `greeting.ts`, `greeting.test.ts`).
- **Consequence:** `DESIGN.md`, `DESIGN-APP.md`, `AGENTS.md`, `ARCHITECTURE.md`, `src/app/globals.css`, `src/app/beranda/page.tsx`, `src/components/shell/navbar.tsx`, `src/components/home/*`, `src/components/icons/*`, `src/domain/learning/kelas-meta.*`, `public/illustrations/kelas/*`, `public/illustrations/editorial/*`, `HANDOFF.md`, `TODO.md`.

### D-40 Google sign-in, registration without an OPD code, and a minimal approval page (Decided, 2026-12-23; answers D-33 item 5, amends D-21 item 4)
- **Reason:** every page acted as the seeded dev account; FR-06 and the auth contracts in `ARCHITECTURE.md` were still open.
- **Decision:**
  1. The owner chose: a minimal `/admin` page that only approves and rejects; pending agents may open all learning pages but not the ranking, and are not counted in it; no OPD code (the admin checks by hand); no automatic dev account.
  2. Technical: Auth.js v5 (`next-auth` 5.0.0-beta.32, pinned; v5 is still beta) with an encrypted cookie instead of a session table, because the account status is read from the database on every request anyway. Guards sit in each page and Server Action, as the Next.js 16 guide advises.
  3. The admin is the Google email in `ADMIN_EMAIL`, not a role column, because there is one admin (more than one since D-53).
  4. A rejected agent keeps the account and progress and can send corrected data.
  5. Dev states are loaded into a registered account with `npm run db:seed -- <state> <email>`.
- **Consequence:** `PRD.md` (FR-01, FR-06), `ARCHITECTURE.md` sections 1 to 4, migration `0004_user_status`, `src/infrastructure/auth/`, `src/domain/account/`, `.env.example`, `public/sw.js`, `verify-pintar-stat` (journeys start signed in).

### D-41 Roles by size, one reading rule, and browser checks beside port 3000 (Decided, 2026-12-23; amends D-37, W-10, W-12)
- **Reason:** the sign-in feature ran in one Claude Code session and grew to 366k tokens, 157k of them reading before any code. The role files existed only for Antigravity, and `designer` still described an abandoned look. Browser checks had been impossible since D-37. The owner develops in both Claude Code and Antigravity because of quota limits.
- **Decision:**
  1. Small work: main session alone. Large features: `worker`, `designer`, `reviewer`, one after another, with quality reviews after the owner has seen the first version.
  2. `deslop` belongs to the worker, `impeccable` to the designer, `thermo-nuclear-code-quality-review` and `better-interface` to the reviewer only, because a restructuring skill during building widens the scope.
  3. Role rules live once in `.agents/agents/`; `.claude/agents/` points there. `CLAUDE.md` only imports `AGENTS.md`.
  4. Switching tools: `## Progress` in the ticket after every role, unfinished work uncommitted, one tool edits at a time.
  5. At session start only `AGENTS.md` is read. The Inbox moved to `docs/INBOX.md` and finished rows to `docs/DONE_ARCHIVE.md`.
  6. `verify-pintar-stat` serves a production build on port 3100, which Next.js 16 allows beside `next dev`. Proven 2026-12-23: dev server and build served together, `e2e/auth.spec.ts` 10/10.
  7. ESLint and Oxlint both stay: on a probe file with planted bugs they reported different problems, with no overlap.
  8. Rejected: ICM (numbered stage folders). It suits fixed sequential pipelines, and tickets already carry the handoff.
  9. Cleanup: finished tickets, reviews of replaced screens, session notes before 2026-12-17, the abandoned `docs/UI_UX_DESIGN_SPEC.md`, unused drafts, and the worktree helper were removed; they stay in git (`git show e1af6e3:<path>`). Finished tickets are deleted from now on. `.claude/settings.json` again denies reading `.env` (D-07).
- **Consequence:** `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`, `WORKFLOW.md`, `TODO.md`, `docs/INBOX.md`, `docs/DONE_ARCHIVE.md`, `tickets/_TEMPLATE.md`, `.agents/agents/`, `.agents/skills/router/`, `.claude/agents/`, `.claude/skills/verify-pintar-stat/`. Follow-up tasks: V-03, H-02, H-03.

### D-42 Part A and Part B open side by side (Superseded by D-43, 2026-12-23)
- **Reason:** the demo on 2026-12-28 must reach Part B, and nobody finishes the 15 Langkah of Part A in one session.
- **Decision:** Kelas 0 and Kelas 4 are open to a new agent. Inside each part the Kelas and Langkah still open in order. Beranda keeps suggesting Part A first. The title stays the one of the highest finished Kelas, so finishing Kelas 4 first gives its title.
- **Consequence:** `buildCourseOverview` in `src/domain/learning/learner-path.ts`, `PRD.md` (FR-02), `docs/curriculum-blueprint.md`.

### D-43 Kelas 0 first, then two Jalur side by side (Decided, 2026-12-23; replaces D-42, amends D-32 on the order)
- **Reason:** the owner wants every agent to start with the basics and wants the path shown in three levels: Jalur, Kelas, Langkah.
- **Decision:**
  1. The 9 Kelas are grouped into three Jalur: Kenal Data (Kelas 0), Olah dan Sajikan Data (Kelas 1 to 3), Kerjaku sebagai Agen (Kelas 4 to 8). The screens show only the title of a Jalur; "Bagian A" and "Bagian B" are no longer used.
  2. Kelas 0 comes first. When all of it is done, Kelas 1 and Kelas 4 open together. Inside a Jalur the order stays. A finished Langkah always stays open.
- **Consequence:** `buildCourseOverview` in `src/domain/learning/learner-path.ts`, `src/domain/learning/kelas-meta.ts`, `PRD.md` (FR-02), `docs/curriculum-blueprint.md`, `verify-pintar-stat` (`journeys/two-parts.mjs`).

### D-44 One family of isometric SVG pictures, moving with CSS (Decided, 2026-12-23; replaces D-39 item 3)
- **Reason:** the owner found the earlier pictures too busy, with a weak main color and too many stars, and the three levels hard to tell apart.
- **Decision:**
  1. All pictures of Jalur, Kelas and Langkah and the three scenes (Beranda, Peringkat, Pustaka) are SVG files in `public/illustrations/`, in one isometric style. The level shows in the content: Jalur = composition with small stars, Kelas = one object, Langkah = one standing piece with a small accent (`DESIGN-APP.md` section 3).
  2. The button of a Kelas has the accent color of its pictures, on Beranda and on the Kelas page.
  3. The selected Langkah hovers over a data tile and now and then moves a part, with CSS inside the SVG file. Not Rive: on the owner's free plan a black splash of about 2.4 seconds shows each time a file loads (tested 2026-12-23), and the runtime adds about 390 KB. A paid plan would reopen this.
- **Consequence:** `public/illustrations/`, `src/components/icons/`, `src/domain/learning/kelas-meta.ts`, `src/components/home/`, `DESIGN-APP.md`, `DESIGN.md`.

### D-45 The consequence of a wrong choice shows at the first mistake (Decided, 2026-12-24; amends D-38 item 3)
- **Reason:** the learning review (R-09: K6-7, K7-4, K8-6) found that the message for a mistake was seldom seen: it waited for a second mistake, and between two options the next try is right. The owner asked for all remaining findings to be fixed.
- **Decision:**
  1. After the first mistake the dock says what the chosen option leads to, without naming the right one.
  2. The full reason shows by itself after the right answer (`IlaShell`). In Kelas 4 and 5 `Kenapa?` still offers it after a second mistake.
- **Consequence:** `DESIGN.md` section 4, `src/components/langkah/ila/`, `src/domain/learning/kelas-*`. Where `interactive-learning-architect` still says that `Kenapa?` waits for the second mistake, `DESIGN.md` wins.

### D-46 Curriculum v3: 30 materials, chosen by what an agent does at the desk (Decided, 2026-12-24; replaces the 34 Langkah of D-32, amends D-35)
- **Reason:** the owner tried 8.4 and finished it by clicking until it fit, without reading, and found that most Langkah tell first and ask afterwards. Looking for the root: v2 mixed two yardsticks (the modules and the desk), titles did not say what is learned, and nothing followed from the EPSS level where Solok Selatan is stuck (3 of 5; level 4 needs a regular review).
- **Decision:**
  1. A material is in when the agent does it or decides it at their own desk. The rest goes to Pustaka.
  2. 30 materials in the same 9 Kelas (`docs/curriculum-blueprint.md` section 6): five merges, three new ones (Relevansi dan Aktualitas, Objektivitas, Pemutakhiran), new content for Statistik Dasar, Sektoral, Khusus and for Reviu Data. GSBPM, the national calendar and the names of the EPSS levels move to Pustaka.
  3. The title of a Langkah is the name of its material.
  4. Reviu Data stands for level 4 and Pemutakhiran for level 5; both practise on the earlier materials.
- **Not decided:** how each material is taught, the order of building, and the Kelas names in the app.
- **Consequence:** `docs/curriculum-blueprint.md`, `PRD.md` (FR-02, section 7). No code changed; the app still has the 34 Langkah of v2.

### D-47 PINTAR-STAT teaches in its own way: do it first, the instruction in an overlay (Decided, 2026-12-24; amends D-38 item 2 and the instruction rule of DESIGN.md)
- **Reason:** the owner tried the rebuilt 0.3 (Sensus, Survei, Kompromin) and likes it. Copying Duolingo and Brilliant closely is over: the app has a style of its own.
- **Decision:**
  1. What the learner does is the lesson: they carry it out, see what happens because of it, and then read its name. Explanations stay, but the activity must be understandable without them. Extra screens are fine when they avoid monotony or show whether the learner has understood.
  2. Trying until it fits must not pass: a wrong try brings new figures or new cases, and in the last task the results show only after everything has been sent.
  3. The instruction of a screen is an overlay like "Yang akan kamu kuasai" (centre on desktop, from below on phones), and the stage holds only the activity. It opens once per task; the question mark in the top bar opens it again.
  4. The explanation after the primary button is where most of the learning happens. It is a card that slides out from behind the button bar and floats above it (chosen by the owner from four drawn variants): apart from the buttons it reads as content, the buttons do not move, and the stage stays bright, so that action and consequence are seen together. The place it talks about is marked on the stage when the text names it. The official name has a strip of its own below the explanation, a little larger than the text, with its note under it. Kembali stays on the left. One color per state, for the card and its button alike: amber (dark text) when something has to be tried again, blue when the learner can go on. No green.
  5. Each material gets the activity that fits it. 0.3 is an example of the approach, not a template.
  6. The skill `interactive-learning-architect` is rewritten around this (one page, its references and templates deleted). It asks for a design card that the owner approves before any code. It replaces the Source Isolation Gate and the evaluation modes of D-38.
  7. The idea of a Langkah is made in the main session. Subagents build approved cards on the model of the main session, at most two at a time (owner); three since 2026-12-24, each with its own Langkah (owner).
- **Consequence:** `IlaShell` (`instruction`, `resultCard`), `src/components/langkah/langkah-0-3.*`, `DESIGN.md` sections 1 and 4. The other Langkah keep the heading on top and the dock until they are rebuilt (C-07).

### D-48 The calculator stands behind an icon in the top bar, closed until the learner opens it (Decided, 2026-12-24)
- **Reason:** the owner saw that several screens need no calculator. Open on the stage it took half a phone screen, and it told the learner that something had to be worked out, also where noticing that is the lesson.
- **Decision:**
  1. An icon of a calculator left of the question mark, on every screen of a Langkah that has sums and on none of the others. Coming and going per screen would be a hint.
  2. Closed at first. It opens from below on phones and beside the stage on wide screens, stays open until the learner closes it or the Langkah ends, and steps aside for the result card.
  3. Open, a tap on a field writes down the result. Closed, the field brings up the number keyboard of the phone.
  4. "Cara menghitung" is a button inside the calculator. There is one question mark on the screen.
  5. The first instruction says where the calculator is, and the icon moves once. The square behind an open icon is light (owner).
- **Consequence:** `IlaShell` (`howToCount`), `ila/desk-calculator.tsx`, `ila/amount-input.tsx`; 0.1, 1.2, 1.4 and 2.1 to 2.4. Whether learners find the icon has to show in the demo.

### D-49 The old 5.4 and 7.2 are removed (Decided, 2026-12-24; carries out two merges of D-46)
- **Reason:** what they taught is in 1.3 (Kode Referensi) and 1.4 (Data Kosong dan Nol). The owner agreed to remove them if they were no longer needed.
- **Decision:** 32 Langkah instead of 34. The old 7.3 and 7.4 move up to 7.2 and 7.3. The question whether the own Dataku covers every kecamatan moves to the end of 7.1, because the package of 8.1 needs the answer.
- **Consequence:** steps are matched by position, so finished steps of Kelas 7 can shift for an account that was in the middle of it. No such account existed; on the server nobody has registered yet. The next removal has to check this again.

### D-50 The old 6.1 is removed (Decided, 2026-12-25; carries out a merge of D-46)
- **Reason:** "Tabel tanpa keterangan" is part of material 15, which the rebuilt 3.3 (Keterangan Tabel) teaches, including the meaning of a column and the successor who opens the table later. The owner agreed together with the cards of Kelas 3.
- **Decision:** 31 Langkah instead of 32. The old 6.2 and 6.3 move up to 6.1 and 6.2; 8.1 links to the new 6.2 for the metadata of Dataku.
- **Consequence:** checked as D-49 asks: the only account that had reached Kelas 6 had finished all of it, so no progress shifts.

### D-51 The old 4.2, 4.4 and 8.1 are removed before the first account on the server (Decided, 2026-12-25; carries out two merges and one move of D-46)
- **Reason:** the rebuilt 4.1 (Produsen Data dan Walidata) contains the returned package of 8.1, the rebuilt 4.2 (Daftar Data) contains the old 4.3 and 4.4. The calendar is something to look up. Steps are matched by position (D-49), so a removal after the demo would shift the progress of the participants. The owner agreed together with the cards of Kelas 4.
- **Decision:** 28 Langkah instead of 31. The old 8.2 to 8.4 move up to 8.1 to 8.3. The calendar is a fixed part of Pustaka. The check of the own package is dropped without a replacement: the tab Dataku in Pustaka shows what is filled in and which checks are open, but not which fields are missing. `packageSubmitted` leaves Dataku.
- **Consequence:** checked as D-49 asks: in the dev database one account had reached Kelas 4 and 8, and it had finished all of it. The choice of a Dataku and its schedule is in `src/domain/learning/dataku-choice.ts`, because 0.4 uses it too.

### D-52 Relevansi dan Aktualitas and Objektivitas become 7.4 and 7.5 (Decided, 2026-12-25; carries out two additions of D-46)
- **Reason:** both are materials of Kelas 7 in curriculum v3 and had no Langkah yet. Finished steps are matched by position (D-49), so a new Langkah between two old ones would give finished steps another material.
- **Decision:** 30 Langkah instead of 28. The two new ones stand at the end of Kelas 7, although their materials 24 and 26 come earlier in the curriculum. The owner agreed together with the cards of Kelas 7.
- **Consequence:** every finished step keeps its material. An account that had finished Kelas 7 sees two open Langkah there again. The number 30 equals the number of materials only by chance: 8.3 still has to go to Pustaka, and material 30 has no Langkah yet.

### D-53 More than one admin (Decided, 2026-12-25; amends D-40 item 3)
- **Reason:** with a single admin nobody can approve registrations when that person is away, for example during the demo of 2026-12-28.
- **Decision:** `ADMIN_EMAIL` holds one or more Google emails, separated by commas. All admins have the same rights. Still no role column.
- **Consequence:** the first decision on a registration counts, as before. The app does not record which admin decided.

### D-54 Kelas 8 holds the materials 28 to 30; GSBPM and the EPSS levels go to Pustaka (Decided, 2026-12-25; carries out the last part of D-46)
- **Reason:** the old 8.2 and 8.3 taught names to remember. An agent needs to review and update; GSBPM and the levels are something to look up.
- **Decision:** 8.1 ROMANTIK, 8.2 Reviu Data, 8.3 Pemutakhiran. The number of Langkah stays 30. Pustaka shows the eight phases and the five levels below the calendar.
- **Consequence:** finished steps are matched by position (D-49), so an account that had finished the old 8.2 or 8.3 counts the new material as finished. The owner accepted this, because the new version goes online before participants reach Kelas 8.

### D-55 Equal scores in the ranking go to the OPD that was first (Decided, 2026-12-25)
- **Reason:** equal scores were ordered by name, which nobody can explain to an OPD.
- **Decision:** with the same score, the OPD that reached it first stands above. An OPD without a Langkah in the month has no number and reads "Belum mulai". Peringkat says how many Langkah bring the own OPD past the next one.
- **Consequence:** the score itself stays the placeholder of FR-04 until BPS gives the weights. Rules in `src/domain/beranda/standings.ts`.

### D-56 The first Langkah opens every Kelas (Decided, 2026-12-26; replaces D-43 item 2)
- **Reason:** participants of the demo should be free to look around in all nine Kelas. Opening everything from the start would leave nothing to earn. The Langkah hang together inside a Kelas, hardly across Kelas; only Dataku is carried on (4.2, 5.3, 6.2, 7.3), with an example for who has none.
- **Decision:** 0.1 comes first. When it is done, the first Langkah of every Kelas opens; inside a Kelas the order stays. A page shows this once, right after 0.1 (`/belajar/semua-terbuka`). Beranda keeps suggesting the earliest Kelas that is not finished. The title is the one earned last, as the Kelas are no longer finished in order. The three Jalur of D-43 stay as groups on the screen.
- **Consequence:** `src/domain/learning/learner-path.ts`, `src/components/home/all-open.tsx`, `PRD.md` (FR-02), `docs/curriculum-blueprint.md`, `DESIGN-APP.md`, journeys `two-parts.mjs` and `all-open.mjs`.

### D-57 Short sounds in the learning shell, no music (Decided, 2026-12-26; amends D-03 on arcade elements)
- **Reason:** the owner wants the learning to feel more rewarding, with sounds that people of any age accept.
- **Decision:** seven short, soft, marimba-like sounds: pick, put, right, try again, next screen, Langkah finished, all Kelas open. No background music, no voices, no buzzer for a mistake. They are on from the start; the button in the instruction dialog switches them off, and the device remembers it.
- **Consequence:** `public/sounds/`, `src/components/langkah/ila/sound.ts` and `stage-sounds.ts`, `ila-shell.tsx`, `all-open.tsx`, `DESIGN.md` section 7.

### D-58 The Gelar are real roles in statistical work, shown by the BPS mascots (Decided, 2026-12-26; amends D-16 and D-19)
- **Reason:** the owner wants agents to be proud of being agents of sectoral statistics. The old names were metaphors, and the pictures were those of the Kelas.
- **Decision:** names without metaphor that fit what each Kelas teaches (list in `docs/curriculum-blueprint.md`); no names of civil-service positions (Statistisi) and no roles of others (Walidata, Pembina Data). Under every Gelar stands "Agen Statistik Sektoral" with the OPD. The pictures show Pandu, Susi and Tani from the official files, unchanged, on a medal in the color of the Kelas; the last Gelar shows all three. After the last Langkah of a Kelas a page celebrates its Gelar, once, also for who leaves without "Lanjut" (the next page of the app leads there), in the lively version the owner chose, different for every Kelas and with a sound of its own (adds ten sounds to D-57). The mascots stay out of the Langkah, which have their own people.
- **Consequence:** `public/illustrations/gelar/`, `src/components/home/gelar-moment.tsx`, `/belajar/kelas-<K>/gelar`, `src/infrastructure/db/seed-data.ts` (the server takes the names over with `db:seed:server`), `DESIGN-APP.md`, journey `gelar.mjs`.

### D-59 BPS and the public can register, outside the ranking (Decided, 2026-12-27; amends D-40)
- **Reason:** colleagues of BPS already try the app, and the form offered only the nine OPD of the demo, so they had to choose an office that is not theirs.
- **Decision:** the form asks "Mendaftar sebagai" with Agen OPD, BPS or Umum. BPS waits for the admin like an OPD; the public is active at once, because there is nothing to check. Neither counts in the OPD ranking, and their Gelar and Profil do not call them agents. All Kelas are the same for everybody. BPS is one choice for any BPS office.
- **Consequence:** `opds.kind` (migration `0005_opd_kind`), with one row for BPS and one for the public, so `users.opd_id` stays required. `statusAtRegistration` in `src/domain/account/registration.ts`, `opd-rank.ts`, the registration form, Profil, Peringkat, the Gelar page. In 0.4 somebody without an OPD imagines being an agent of Dinas Kesehatan. `/privasi` tells how to have an account deleted; that and moving an account are done by hand (`docs/hosting.md`). The full list of OPD is still open (`tickets/F-01.md`).

### D-60 The learner completes the summary card before going on (Decided, 2026-12-27; adds to D-47)
- **Reason:** friends of the owner who tried the app felt that they learned too little: they went on without reading the reason after a right answer. The title there tells how the story ends, and "Lanjut" can be pressed at once.
- **Decision:** on the summary card of every Langkah the rule has two or three gaps and three words to put in, so one order in six is right. All are looked at together; when one is wrong all go back, without a word about right or wrong. After the third time "Beri petunjuk" comes in the card itself. The whole card, the names in its picture, the note and "Lanjut" are the reward. No extra screen, no score. Progress is saved when the card opens. Pustaka always shows the whole card.
- **Consequence:** `fill` in `src/components/langkah/cards/`, `rule-fill.ts` and `rule-fill.tsx`; `cards.test.ts` holds the rules for the words. Whoever tries at random still gets through, with more effort. Not proven yet that people learn more. Not built: a stronger reason after a right answer and a "Lanjut" that waits about 2 seconds.

### D-61 Dataku is stored with the account (Decided, 2026-12-27)
- **Reason:** Dataku was in the browser without the name of an account. On a shared office computer the next agent saw it and could overwrite it, and nobody had it on a second device. The owner wanted this fixed before the demo.
- **Decision:** one column, `users.dataku` (migration `0006_user_dataku`), empty until a dataset is chosen in 4.2. A Langkah sends only the part it changes, so an older screen on another device does not undo the rest. A save that fails is sent again with "Coba simpan lagi" on the summary. Nothing is taken over from the browser, because nobody knows whose it is.
- **Consequence:** who chose a Dataku before this version chooses it again in 4.2; finished Langkah stay. `checkDatakuPatch` in `dataku-store.ts`, `src/infrastructure/db/dataku.ts`, `saveDataku`, `DatakuProvider`, `/privasi`, journey `dataku-accounts.mjs`. The position inside a Langkah still lies in the browser without an account (`docs/INBOX.md`).

### D-62 A public account can register again for an OPD or BPS (Decided, 2026-12-27; adds to D-59)
- **Reason:** the review of D-59 found that an agent who chose "Umum" by mistake was active at once, outside the ranking, unseen by the admin, and could only be moved by hand on the server.
- **Decision:** Profil of a public account leads to the form (`/daftar/ubah` since D-63), where it registers for an OPD or BPS and then waits for the admin; progress and Dataku stay. A decision of the admin counts only for the name and the OPD that were on the screen (there is more than one admin, D-53).
- **Consequence:** `registerAgent`, `decideRegistration`. Known and accepted: who is rejected can still go on as "Umum", so rejecting blocks nobody.

### D-63 An approved agent can ask to move to another OPD (Decided, 2026-12-27; replaces the form of D-62, carries out FR-06)
- **Reason:** staff rotate, which is one reason for this app, but an approved account could only be moved by hand on the server.
- **Decision:** Profil of every approved account leads to `/daftar/ubah`. The request goes to the queue of the admin, with "Pindah dari ...". While it waits the person counts in no OPD ranking and does not see it; progress, Gelar and Dataku stay. After approval the Langkah of this month count for the new OPD. A request that waits cannot be sent over. A rejected one is corrected in `/daftar` like any registration. "Umum" is not offered there.
- **Consequence:** `users.previous_opd_id` (migration `0007_move_opd`), kept only until the admin approves; `registerAgent`, `decideRegistration`, `/privasi`. `/daftar` itself leads an approved account to Beranda.

### D-64 The OPD ranking has no months (Decided, 2026-12-27; amends D-21, D-55 and D-63)
- **Reason:** the ranking is a race through the material, and in the end everybody finishes. A Langkah counts once, so a monthly reset would have put the OPD that finished everything last in the next month, and the scores of the demo would have been gone on 1 January.
- **Decision:** the score is all Langkah finished so far by the approved agents, divided by their number. With the same score, also when all are done, the OPD that was first stands above. An agent who moves takes all their Langkah to the new OPD. No archive of months.
- **Consequence:** `opd-rank.ts`, `standings.ts`, Peringkat, Profil, `PRD.md` (FR-04, FR-07, FR-10). When the Langkah left cannot bring the own OPD past the next one, Peringkat counts these instead. Open: a new agent lowers the average of an OPD that had finished.

### D-65 Clear before hard: the screen says what decides, the hint explains the own mistake (Decided, 2026-12-27; amends D-47 items 1 and 3)
- **Reason:** the owner and friends often did not know what a screen wanted, even after "?". Instructions, small notes and reasons are overlooked, and a longer wait only annoys. Not knowing which answer is right is where people learn; not knowing what the task is teaches nothing. Our rules had no order among them, so "learning by doing" was used as an excuse for unclear tasks.
- **Decision:**
  1. The rules have an order, the upper one wins: the aim and what decides are clear before the first try; everything needed to be right can be seen before it; the careless way has a consequence that shows; pressing at random does not get through. Whoever reads and thinks can be right at the first try.
  2. One sentence stays on the stage and says what decides, never what is wrong. A last screen leaves it out when an earlier one already taught it.
  3. From the third mistake the hint works out the case that just went wrong, with what the learner chose, and asks one question for the next case. When the case stays the same it works out only one part.
  4. A text that decides the answer stands inside the thing that is tapped, as large as its data. No timers to make people read.
  5. Tables on the stage follow what the app teaches (1.1, 1.4, 3.3), unless tidying is the task.
- **Consequence:** `tickets/C-14.md` (all 30 Langkah), `DESIGN.md` "Clear before hard", the skill `interactive-learning-architect`. Whether people are less confused is not measured yet: the app does not store first tries.

### D-67 A screen in three moments, starting with 0.1 (Decided, 2026-12-31; replaces for 0.1 the instruction, the sentence on the stage and the result card of D-47 and D-65)
- **Reason:** the owner about the demo of 2026-12-28: the opening of 0.1 was not clear ("Dua tamu menunggu di mejamu. Kertas mana untuk siapa?"). It named guests and papers nobody had seen yet, gave a clue before the question, and mentioned an exception and the calculator. The result stood at the bottom, where the eye passes over it, and its button came at the place of the one just pressed. Too much was on the screen at once.
- **Decision:**
  1. One screen has three moments, each alone: it is told what is going on, the work is done, and it is told what came of it.
  2. What is told comes word by word, with the thing it is about right below the text, and the button only after the last word. A tap shows the whole text at once.
  3. The heading above the work says what to do, with the word of the control. A person who has read only the story and the heading can say who they are, what happened and what to do.
  4. After a mistake the one who was not helped says it. After a right answer the official name is put on the thing itself. No guide character in a Langkah, not even at the opening: Pandu drew the eye away.
  5. Beside the work stands only what is needed for it: no disabled button, no calculator where nothing is worked out, no small notes. The clock and the rising water of the leaking roof are gone (owner, 2026-12-31): they hurried people who have to read, and nothing happened when the time was over.
  6. Choices about the same thing stand in one panel, and only one of them can be taken: at the leaking roof people could carry the records and the statistic of one thing, and did not see that they belong together (owner, 2026-12-31). That it gets easier is accepted. The statistics there are a figure, a chart and a table or another chart, so that nobody learns that a statistic is only a report.
  7. The screens of a Langkah are one stretch of time in one place: in 0.1 a day at the office, morning, noon and afternoon.
- **Consequence:** `moments` of `IlaShell`, `moments.tsx`, `caption.ts`, `DESIGN.md` "Three moments". `story-parts.tsx`. 0.1 was judged by the owner first. 0.2 follows since 2026-12-31, after a clickable example the owner approved: one week at the agriculture office, two requests instead of three, no recap of everything together, no stacking per reporter. The owner approved it the same day and wants the way of working written down for the other Langkah. They follow one at a time, first the example, then the app (skill `interactive-learning-architect`, `TODO.md` C-17). The same text can later be spoken. 0.3 (example approved by the owner) and 0.4 (built at once, because the owner asked to go on until Kelas 0 was done) follow on 2026-12-31: June and July at the office of a camat; two weeks at the labour office and back to the own one. Their last screens ask one thing at a time (`one-at-a-time.ts`), 0.4 has four screens instead of three.

### D-68 A quality gate that enforces the workflow (Decided, 2026-12-31; amends D-41 items 1 and 2, W-04, W-05)
- **Reason:** the audit of 2026-12-31 (`reports/2026-12-31-harness-usage-audit.md`): 72 of 109 commits came from the main session, where nobody loaded `deslop`; after UI-03 none of 47 large changes had a structural review; one of seven auth tasks had a separate reviewer; `df8b7cb` was pushed before its failing test was read. Rules in documents were not enough.
- **Decision:**
  1. Hooks in Claude Code, Antigravity and Git refuse an edit without the skills of its surface, a commit without its reviews and checks, and a push of a commit that was not verified here. Policy: "Quality gate" in `WORKFLOW.md`. Use and limits: `tools/PS-QA.md`.
  2. `deslop` belongs to everybody who writes code, not only to `worker`. The structural review stays with an independent `reviewer`.
  3. Every change of code gets an independent code review, also a small one (replaced by D-69 on the same day).
  4. The code review does not wait for the owner's look at the first version; the UI review does.
  5. Evidence belongs to the content of the code, as Git blob ids. Documents never make a review stale, and what is staged is compared with what was reviewed.
  6. One final check, `node tools/ps-qa.cjs verify`, picks what applies from the changed files. Check, commit and push stay separate commands.
- **Not decided here:** checks on the GitHub side. Locally a person can still pass the gate with `--no-verify`.
- **Consequence:** `tools/ps-qa.cjs`, `tools/ps-qa/`, `tools/PS-QA.md`, `.githooks-pintar/`, `.claude/settings.json`, `.agents/hooks.json`, `.agents/agents/`, `.agents/skills/router/`, `WORKFLOW.md`, `AGENTS.md`, `tickets/_TEMPLATE.md`, `eslint.config.mjs`, `.gitattributes`, `package.json`.

### D-69 Reviews by risk, and a next review that reads only what is different (Decided, 2026-12-31; replaces D-68 item 3)
- **Reason:** the review of H-04 took three rounds (`reports/2026-12-31-h04-review-audit.md`). Both refusals were right, but round 2 read 80% and round 3 read 97% unchanged text again, the reviewer was started before the writer had read the change, and a reviewer woken after 8 minutes wrote its whole context to the cache once more.
- **Decision:**
  1. A small ordinary change needs `self` and `checks`; everything else keeps the independent review. The limits and the guarded parts are in `WORKFLOW.md`, "Quality gate", and in `tools/ps-qa/repo.cjs`.
  2. `self` comes before the first independent review.
  3. The first review reads everything. The next one reads the difference and the open findings, by a new `reviewer`. The whole again when more than half is different or the starting point moved.
  4. Findings are on record with a number and close only by a reviewer.
  5. Refused: a limit of tokens or rounds. It would end reviews early, not make them better.
- **Consequence:** `tools/ps-qa/`, `tools/PS-QA.md`, `WORKFLOW.md`, `AGENTS.md`, `.agents/agents/reviewer.md`, `.agents/hooks.json`, `.claude/settings.json`.

## C. Waiting for the owner
- **Build order** of the `PRD.md` v5.2 features (next discussion).
- **Test, certificate, and prizes** (`PRD.md` section 7, question 1): parked until the owner has discussed them with the team.
- **Curriculum v3 (D-46):** how each material is taught, starting with one trial (proposed: Sensus, Survei, Kompromin), and whether `C-03` (storyboards of v2) is dropped.
- **Curriculum open questions** (`docs/curriculum-blueprint.md` section 9): working answers adopted on 2026-12-17 from desk research and likely assumptions. Optional for BPS staff: a local Daftar Data calendar, the OPD Daftar Data list, and whether OPD enter data in e-Walidata themselves.
