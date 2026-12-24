# HANDOFF: state of the last session

Updated: 2026-12-24 (night). **All work happens directly on `main` in the primary checkout, no worktrees (D-37).**

## When the owner says "mulai"
1. **Ask in one sentence whether there are remarks on 0.4 to 2.4.** Nine Langkah were rebuilt on 2026-12-24 and none is tried by the owner yet. Remarks come first; without any, go on at once.
2. **Then `tickets/C-08.md`: Kelas 3 (3.1 Jenis Grafik, 3.2 Sumbu Grafik, 3.3 Keterangan Tabel).** Start with the three cards, written by the main session, and **stop for the owner's yes before any code**. The ticket holds the sources, first ideas and the brief for the builders. One session for these three.
3. Offer the review of R-14 (code and UI review of the learning review were not done). Only on the owner's word.
4. **Hosting, O-02:** Ubuntu, `pintar-stat.bps1310.cloud` (no DNS record yet). The main domain already runs another site behind nginx, probably on the same VPS: it must not be disturbed. Do not start without a word from the owner. O-07 (message and form) can run beside it.
5. The owner may send display tweaks for the App Shell pages; V-03 waits for them.

**Demo online on 2026-12-28:** 10 agents from 9 OPD, own devices, they judge the whole app. The owner said on 2026-12-24 not to worry about hosting or deadlines: the app itself is the focus. Tickets are committed and pushed once their checks pass, without asking per ticket.

## To ask the owner when they have tried it
- 0.4: are the six figures too easy (own rows all say "kantormu")? 1.1: is the copy button in the kader table found? 1.2: is the trap in the fence screen fair?
- 1.3: the numbers are in sight from the start, too easy? 1.4: is a flood night fitting, or too close to real events?
- 2.1: screen 3 (money boxes) catches nearly everyone, fair? 2.2: is screen 1 too much like the fence of 1.2? 2.4: is the last screen (three posts, then chairs and certificate) too long?
- Everywhere with sums: do people find the calculator icon (D-48)? Does the number keyboard come up on a real phone when the calculator is closed?

## Stories already used
Uniforms, fish harvest, leaking office (0.1); irrigation, fertilizer trucks, training (0.2); houses, street census, complaint book (0.3); job seekers, chairs, regency profile (0.4); vaccination, posyandu, kader (1.1); fence, water, coffee, blankets (1.2); school glasses, van, parcels (1.3); flood night, kitchen, pump (1.4); tickets, costumes, guides, cash boxes (2.1); sick cattle, cattle market (2.2); files on desks, a counter, road and Puskesmas (2.3); mobile library (2.4).

## Current state (verified 2026-12-24)
- All 9 Kelas are built, **32 Langkah**: 5.4 and 7.2 are removed (D-49), the old 7.3 and 7.4 are now 7.2 and 7.3. 0.1 to 2.4 are in the new style; 0.1 to 0.3 are approved by the owner.
- Type-check, lint and Oxlint exit 0. `npm test`: all but one pass; "ranks Diskominfo 7 of 10" fails because the dev database holds real accounts. E2E: 16 of 18; `e2e/foundation.spec.ts:118` is red for an old reason since 2026-12-23.
- Journeys that passed today at least once after the last change to their screens: every `langkah-0-*`, `langkah-1-2` to `2-4`, `sensus-survei-kompromin`, `kelas-3`, `kelas-4-6`, `kelas-7`, `kelas-8`, `kelas-page`, `belajar`, `langkah-8-3`, `langkah-metadata`. `lazy-learner` never reached the summary of 1.3 to 2.4. `langkah-1-1` was not driven after the calculator change (it has no calculator).
- The old 0.4 (a typo in road figures moves the repairs to another kecamatan) is kept in short on the card `04-statistik-dasar-sektoral-khusus.md`, for material 23 Akurasi.
- **Not checked:** a real phone, Safari, a screen reader (O-06), real learners.
- **Small, before the demo:** the landing FAQ still says only two Kelas are available (`docs/INBOX.md`, "Old number in the landing FAQ").

## Good to know
- Practice at OPD, INDAH, ROMANTIK and the DDA: `docs/research/bps-answers-2026-12.md`. Two questions are still open at BPS: Kompromin (K8-2) and the official calendar (4.2). New ones stand under "Belum pasti" on the cards.
- Participant documents are in `docs/others/`, ignored by git; names and phone numbers stay out of the repo.
- The scripts that draw the SVG pictures are only on this machine: `.verify-runs/ui-03-ref/ikon-src/` (ignored by git).
- Before the deploy: add the production callback URL in Google Cloud and set `ADMIN_EMAIL` on the server.
- Idea, not decided: store first answers, 2 to 3 variants per core concept, and bring missed concepts back after some days. Today the app stores finished Langkah only.

## Open for the owner
- WhatsApp number in the footer and on `/privasi`: the one given (`6282180001310`) and the link on bps1310.cloud differ by one zero.
- Direction for the sign-in illustrations (S-03): **ask before any work on them.**
- Read the 32 sentences behind "Yang akan kamu kuasai" (`skill` in `src/domain/learning/langkah-catalog.ts`): demo participants see them.
- C-03 (storyboards for Kelas 4 to 8 of v2) is outdated since D-46: drop it?
- Show the 30 materials to BPS with one question: which of these does an agent not do, and what is missing?
