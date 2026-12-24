# HANDOFF: state of the last session

Updated: 2026-12-24. **All work happens directly on `main` in the primary checkout, no worktrees (D-37).** Latest session report: `docs/sessions/Session_2026-12-24_learning-review-closed.md`.

## When the owner says "mulai"
0. **First: build 1.3, 1.4 and 2.1 with three subagents (owner, 2026-12-24; C-07, D-46, D-47).** One session for these three only. Start with the cards at once and **build straight after them, without asking the owner to confirm the cards** (owner, 2026-12-24; for these three only, it overrides the approval step of the skill and D-47).
   - **1.3 Kode Referensi** (material 7, also takes over 5.4; `modul-01` section 2.2.4), **1.4 Data Kosong dan Nol** (material 8, also takes over 7.2; desk practice, response rate in `modul-02:575-583`), **2.1 Konsistensi Total** (material 9, desk practice). The card for 2.3 (`11-rata-rata-dan-median.md`) waits for its turn.
   - 5.4 and 7.2 stay in the app for now: removing them changes the number of Langkah and saved progress. Ask the owner before doing that.
   - **0.4, 1.1 and 1.2 are built but not yet tried by the owner.** Do not wait for it; when remarks come, repair those first. Open for the owner: is the trap in the fence screen of 1.2 fair, is the copy button in the kader table of 1.1 found, are the six figures of 0.4 too easy (own rows all say "kantormu")?
   - **Stories already used:** uniforms, fish harvest, leaking office (0.1); irrigation, fertilizer trucks, training (0.2); houses, street census, complaint book (0.3); job seekers, chairs, regency profile (0.4); vaccination, posyandu, kader (1.1); fence, water, coffee, blankets (1.2).
   - **Cards:** load the skill `interactive-learning-architect`, then three subagents in parallel on the model of the main session, one card each in `docs/content/v3/`. Give each its own story world and kind of activity, so that they do not resemble each other or 0.1 to 1.2. The main session checks every figure, looks in the modules before calling something open for BPS, corrects the card itself, and goes on to building. The status line of a card says "belum dilihat owner", not "disetujui". Doubts for the owner go into the closing summary, together with a short account of each card.
   - **Building:** at most three subagents, each with only its own `kelas-<k>-<l>` and `langkah-<k>-<l>` files and its journey. Shared files (`ila/`, `kelas-meta.ts`, `langkah-catalog.ts`, `seed-data.ts`, `kelas-page.mjs`, `features/`) and the browser on port 3100 belong to the main session, which changes titles and shared parts first.
   - **Use what exists:** dragging with `ila/drop-target.ts`, `ila/desk-calculator.tsx` (with a paper behind its question mark), `term.lead`, `onInstructionToggle` for a clock.
   - **Look at the phone first:** at 390 px the result card covers the lower half of the stage, so what happens has to be drawn at the top, and the stage scrolls to the top when something is sent.
1. **Offer the review of R-14 (remaining findings of the learning review):** code and UI reviews were not done; on 2026-12-24 the owner asked for the documents first. Start it only on the owner's word.
2. **Hosting, O-02:** Ubuntu, `pintar-stat.bps1310.cloud` (no DNS record yet, Ubuntu version unknown). The main domain already runs another Next.js site behind nginx, probably on the same VPS: it must not be disturbed. Do not start without a word from the owner; publishing on the VPS always needs the owner. O-07 (message and form) can run beside it.
3. The owner may send display tweaks for the App Shell pages; V-03 waits for them.

**Demo online on 2026-12-28:** 10 agents from 9 OPD, own devices, they judge the whole app. The owner said on 2026-12-24 not to worry about hosting or deadlines: the app itself is the focus. Tickets are committed and pushed once their checks pass, without asking per ticket.

## Current state (verified 2026-12-24)
- All 9 Kelas (34 Langkah) are built. R-09 (learning review) is closed; what was left out and why is in `tickets/R-14.md`. Commit `ef02280` is on `origin/main`.
- Type-check, lint and Oxlint exit 0. `npm test`: 543 of 544; "ranks Diskominfo 7 of 10" fails because the dev database holds real accounts.
- The journeys `langkah-0-1`, `langkah-0-4`, `langkah-1-1`, `langkah-1-2`, `sensus-survei-kompromin`, `kelas-0-1` (now only 1.3 and 1.4) and `kelas-page` passed after the rebuild; the first four and 0.3 on mobile, 0.4, 1.1 and 1.2 also on desktop. `lazy-learner` does not get past the first screen of 0.4, 1.1 and 1.2 (three runs each). `langkah-1-3` and `langkah-1-4` are stale (V-03). `e2e/foundation.spec.ts:118` is red for an old reason since 2026-12-23; the other E2E tests passed after the rebuild (16 of 18, both viewports).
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
