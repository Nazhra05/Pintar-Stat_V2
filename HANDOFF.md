# HANDOFF: state of the last session

Updated: 2026-12-24. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).** Latest session report: `docs/sessions/Session_2026-12-24_learning-review-closed.md`.

## When the owner says "mulai"
0. **First: what the owner says after the second round on 0.1 and 0.2.** The owner tried both on 2026-12-24 ("so far so fun") and asked for dragging, a calculator with a formula paper, a clock, trucks that can go back, and the needed recap beside the sent one; all of it is built. The trucks can be dragged too, and folders about the same thing stand in pairs: one above the other on desktop, side by side on a phone. (Rebuilt on 2026-12-24 from the cards `docs/content/v3/01-data-dan-statistik.md` and `02-mengolah-data.md`, which the owner approved; D-46, D-47, C-07). Until then both are a trial. Known weak spots: in 0.1 screen 1 passes one random try in four; in 0.2 screen 2 passes one in three and screen 4 is the heaviest for a beginner.
   - **Next material only on the owner's word.** `docs/content/v3/11-rata-rata-dan-median.md` waits for a yes. Way of working that held: card by a subagent, main session checks figures and cuts, owner approves, one subagent builds only its `kelas-<k>-<l>` and `langkah-<k>-<l>` files, main session does shared files, browser and pictures.
   - Look in the modules before calling something open for BPS (owner, 2026-12-24).
1. **Offer the review of R-14 (remaining findings of the learning review):** code and UI reviews were not done; on 2026-12-24 the owner asked for the documents first. Start it only on the owner's word.
2. **Hosting, O-02:** Ubuntu, `pintar-stat.bps1310.cloud` (no DNS record yet, Ubuntu version unknown). The main domain already runs another Next.js site behind nginx, probably on the same VPS: it must not be disturbed. Do not start without a word from the owner; publishing on the VPS always needs the owner. O-07 (message and form) can run beside it.
3. The owner may send display tweaks for the App Shell pages; V-03 waits for them.

**Demo online on 2026-12-28:** 10 agents from 9 OPD, own devices, they judge the whole app. The owner said on 2026-12-24 not to worry about hosting or deadlines: the app itself is the focus. Tickets are committed and pushed once their checks pass, without asking per ticket.

## Current state (verified 2026-12-24)
- All 9 Kelas (34 Langkah) are built. R-09 (learning review) is closed; what was left out and why is in `tickets/R-14.md`. Commit `ef02280` is on `origin/main`.
- Type-check, lint and Oxlint exit 0. `npm test`: 489 of 490; "ranks Diskominfo 7 of 10" fails because the dev database holds real accounts.
- Eleven journeys pass at both viewports, among them `kelas-0-1`, `kelas-2-3`, `kelas-4-6`, `kelas-7`, `kelas-8`. `langkah-0-1`, `langkah-0-2` and `sensus-survei-kompromin` drive the rebuilt Langkah; the older `langkah-0-4` and `langkah-1-*` are stale (V-03). `e2e/foundation.spec.ts:118` is red for an old reason since 2026-12-23; the other E2E tests passed on 2026-12-24 (16 of 18, both viewports).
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
