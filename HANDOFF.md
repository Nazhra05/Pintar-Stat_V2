# HANDOFF: state of the last session

Updated: 2026-12-24. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).** Latest session report: `docs/sessions/Session_2026-12-24_learning-review-closed.md`.

## When the owner says "mulai"
0. **First: ask what the owner thought of 0.4 to 2.4** (nine Langkah, rebuilt 2026-12-24, none tried by the owner yet; C-07, D-46, D-47). Remarks come first: repair those before anything new.
   - **Open for the owner:** 0.4: are the six figures too easy (own rows all say "kantormu")? 1.1: is the copy button in the kader table found? 1.2: is the trap in the fence screen fair? 1.3: the numbers are in sight from the start, too easy? 1.4: is a flood night fitting, or too close to real events? 2.1: screen 3 (money boxes) catches nearly everyone, fair? 2.2: is screen 1 too much like the fence of 1.2? 2.4: is the last screen (three posts, then chairs and certificate) too long? Everywhere with sums: do people find the calculator icon?
   - **Next three: Kelas 3: 3.1 Jenis Grafik (13), 3.2 Sumbu Grafik (14), 3.3 Keterangan Tabel (15, also takes over 6.1).** No cards yet. The main session writes the cards itself (that cost far less than a subagent per card), the owner says yes, then three subagents build. The approval step of the skill and D-47 holds.
   - 5.4 (now part of 1.3) and 7.2 (now part of 1.4) stay in the app for now: removing them changes the number of Langkah (34 to 32) and saved progress. Asked twice, not answered: do not do it without a clear yes.
   - **Stories already used:** uniforms, fish harvest, leaking office (0.1); irrigation, fertilizer trucks, training (0.2); houses, street census, complaint book (0.3); job seekers, chairs, regency profile (0.4); vaccination, posyandu, kader (1.1); fence, water, coffee, blankets (1.2); school glasses, van, parcels (1.3); flood night, kitchen, pump (1.4); tickets, costumes, guides, cash boxes (2.1); sick cattle, cattle market (2.2); files on desks, a counter, road and Puskesmas (2.3); mobile library (2.4).
   - **How it went well:** one brief for all three builders (files they own, what exists, rules that were needed before, tests, report of 20 lines) and per Langkah a page of notes. The main session changes the shared files first (titles, catalog, seed, feature map), is the only one to use port 3100, and looks at every screenshot as a contact sheet. `npm test` also renames the steps in the dev database (it seeds).
   - **Use what exists:** dragging with `ila/drop-target.ts`; `howToCount` of `IlaShell` for the calculator behind its icon (D-48), `ila/amount-input.tsx` for a field that takes over its result (`useDeskCalculator` for a field of another kind); `readNumber`, `writeNumber`, `calculatorResult` in `calculator.ts`; `term.lead`; `onInstructionToggle` for a clock. The `task` of an instruction must stay the same during the retries of a screen, otherwise the overlay opens again.
   - **Look at the phone first:** at 390 px the result card covers the lower half of the stage, so what happens has to be drawn at the top, and the stage scrolls to the top when something is sent. Button texts next to Kembali: at most about 24 characters.
1. **Offer the review of R-14 (remaining findings of the learning review):** code and UI reviews were not done; on 2026-12-24 the owner asked for the documents first. Start it only on the owner's word.
2. **Hosting, O-02:** Ubuntu, `pintar-stat.bps1310.cloud` (no DNS record yet, Ubuntu version unknown). The main domain already runs another Next.js site behind nginx, probably on the same VPS: it must not be disturbed. Do not start without a word from the owner; publishing on the VPS always needs the owner. O-07 (message and form) can run beside it.
3. The owner may send display tweaks for the App Shell pages; V-03 waits for them.

**Demo online on 2026-12-28:** 10 agents from 9 OPD, own devices, they judge the whole app. The owner said on 2026-12-24 not to worry about hosting or deadlines: the app itself is the focus. Tickets are committed and pushed once their checks pass, without asking per ticket.

## Current state (verified 2026-12-24)
- All 9 Kelas (34 Langkah) are built. R-09 (learning review) is closed; what was left out and why is in `tickets/R-14.md`. Commit `ef02280` is on `origin/main`.
- Type-check, lint and Oxlint exit 0. `npm test`: all but one pass; "ranks Diskominfo 7 of 10" fails because the dev database holds real accounts.
- Journeys that passed on 2026-12-24 after the last change: `langkah-2-2`, `langkah-2-3`, `langkah-2-4` (both viewports), `langkah-0-1`, `langkah-1-4`, `langkah-2-1`, `kelas-page` (mobile), `langkah-1-2`, `kelas-3` (desktop). `langkah-1-3` passed earlier that day. `lazy-learner` never reached the summary of 1.3 to 2.4 (three runs each); it got as far as screen 4 of 2.3 once. `kelas-0-1.mjs` is deleted and `kelas-2-3.mjs` is now `kelas-3.mjs`. `e2e/foundation.spec.ts:118` is red for an old reason since 2026-12-23; the other E2E tests pass (16 of 18, both viewports).
- The old 0.4 (a typo in road figures moves the repairs to another kecamatan) is kept in short on the card `04-statistik-dasar-sektoral-khusus.md`, for material 23 Akurasi.
- **Not checked:** a real phone, Safari, a screen reader (O-06), real learners.
- **Small, before the demo:** the landing FAQ still says only two Kelas are available (`docs/INBOX.md`, "Old number in the landing FAQ").

## Good to know
- Practice at OPD, INDAH, ROMANTIK and the DDA: `docs/research/bps-answers-2026-12.md`. Two questions are still open at BPS: Kompromin (K8-2) and the official calendar (4.2).
- Participant documents are in `docs/others/`, ignored by git; names and phone numbers stay out of the repo.
- The scripts that draw the SVG pictures are only on this machine: `.verify-runs/ui-03-ref/ikon-src/` (ignored by git).
- Before the deploy: add the production callback URL in Google Cloud and set `ADMIN_EMAIL` on the server.
- Idea, not decided: store first answers, 2 to 3 variants per core concept, and bring missed concepts back after some days. Today the app stores finished Langkah only.

## Open for the owner
- WhatsApp number in the footer and on `/privasi`: the one given (`6282180001310`) and the link on bps1310.cloud differ by one zero.
- Direction for the sign-in illustrations (S-03): **ask before any work on them.**
- Read the 34 sentences behind "Yang akan kamu kuasai" (`skill` in `src/domain/learning/langkah-catalog.ts`): demo participants see them.
- C-03 (storyboards for Kelas 4 to 8 of v2) is outdated since D-46: drop it?
- Show the 30 materials to BPS with one question: which of these does an agent not do, and what is missing?
