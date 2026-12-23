# R-09 learning review: Kelas 8, Rutin Tiap Tahun (Langkah 8.1 to 8.4)

Date: 2026-12-23. App build: commit `7681724`. Evidence folders (local, ignored by git):
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (journeys `b-8-1` to `b-8-4`, mobile, lowest-effort bot; 8.3 screen 3 and 8.4 screen 2 were solved with hints)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (journeys `a08-e81` to `a08-e84`, desktop: Kembali, reload, Ulangi; `a08-dataku`, both viewports; `a08-wrong` and `a08-brute`, mobile; `a08-drag`, desktop; also `a45-dataku`, desktop, from the Kelas 4 and 5 review)

"Read from code" marks a point that was not seen in the browser. Modules are the files in `docs/kurikulum/`: M1 = `modul-01-satu-data-indonesia.md`, M2 = `modul-02-kualitas-data.md`, M3 = `modul-03-proses-bisnis-statistik.md`, M5 = `modul-05-sistem-statistik-nasional.md`.

## 1. Overview of the Learning Experience
- **Object / Scope Reviewed:** routes `/belajar/kelas-8/langkah-1` to `langkah-4`, 16 screens and 4 summaries, in Microsoft Edge at 1440x900 and 390x844. Also the "Dataku OPD" tab of Pustaka, where the result of 8.1 is kept, and Beranda after the last Langkah.
- **Evaluation Mode:** Mode A (Live Interactive), with domain code read for rules and copy.
- **Identified Learning Goals:** `[Observed]` `docs/curriculum-blueprint.md:206-213`: "the agent sends a complete package and knows how to make it better each year". 8.1 send the Dataku package and handle a return; 8.2 notify BPS before a survey; 8.3 add a yearly review; 8.4 see the year's work on the GSBPM map, "awareness only".
- **Target Audience & Context:** `[Observed]` OPD data managers with little statistics background (blueprint section 1). `[Unverified Assumption]` that real learners match this.
- **Observation Limits:** no real learners and no delayed recall. Motion feel was not judged. The screen-reader experience was not tested.

## 2. Learning Methodology & Mechanics Identification
- **Observed Paradigm(s):** `[Observed]` every Langkah opens with one sorting, matching or exploring task, continues with choice questions, and ends with a summary card.
- **Core Mechanics Inventory:**

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 8.1 | Answer 3 return notes, then 3 cases | 2-option fixes, 4-option choices | Procedure (complete package), roles |
| 8.2 | Route 4 activities, when to notify, order 4 stages, which BPS unit | Sorting, choice, ordering | Rule (when), procedure |
| 8.3 | Add 2 habits to a ladder, explain a stall, match 4 proofs to 4 rungs, name the assessment | Selection, choice, matching | Concept (yearly improvement), term |
| 8.4 | Open 4 stages, match 4 tasks to 4 stages, why GSBPM, last phase | Exploration, matching, choice | Overview, term |

- **Fit-for-Purpose Assessment:**
  - `[Interpretation]` Ordering fits the ROMANTIK procedure and is the best task of the Kelas.
  - `[Interpretation]` The ladder with the "OPD" marker that only climbs after "Reviu" fits the idea of 8.3 well.
  - `[Interpretation]` The mechanic of 8.1 does not fit its goal. The blueprint asks for "send it; the walidata checklist accepts or returns it with reasons". `[Observed]` the package arrives already returned, and the learner sends nothing.

## 3. Interaction Quality & Cognitive Engagement Analysis
- **Navigational/Mechanical vs. Cognitive/Meaningful Actions:**

| Langkah | Mostly mechanical | Really cognitive |
|---|---|---|
| 8.1 | Screen 1 (the note names the fix), screen 2 | Screen 3 (return route for Data Prioritas); telling a complete package from one without metadata on screen 4 |
| 8.2 | Screen 1 (the word "Survei" decides), screen 2 | Screen 3 (order); choosing between BPS Provinsi and BPS Kabupaten on screen 4 |
| 8.3 | Screen 1 (2 of 3 cards are right), screen 2 | Separating "mengevaluasi" from "memperbaiki" on screen 3 |
| 8.4 | Screen 1 (4 taps), screen 4 | Placing "Mengecek lonjakan angka dan menghapus NIK" on screen 2 |

- **Lowest-Effort Passing Path:**
  - 8.1 and 8.2: `[Observed]` the bot finished both without hints by trying options from the top: 14 and 20 clicks, 8 and 10 mistakes (E1 `b-8-1-mobile/journey.log`, `b-8-2-mobile/journey.log`, STATS lines).
  - 8.3 screen 3: `[Observed]` putting each card on the first free rung finishes 4 matches in 7 placements (E2 `a08-brute-mobile/journey.log`, "83s3 placements").
  - 8.4 screen 2: `[Observed]` the same method finishes in at most 8 tries (same log, "84s2 placements"; two of these tries were not counted by the app as a placement).
- **Cognitive Load Profile:** `[Interpretation]` intrinsic load is low to moderate. New official terms arrive quickly: ROMANTIK, EPSS, IPS, SDSN, GSBPM, PSS. `[Observed]` EPSS and GSBPM do not occur in the lesson content of Kelas 0 to 7 (search in `src/domain/learning/kelas-[0-7]*` and `src/components/langkah/`, read from code). Extraneous load on mobile comes from questions that open above the visible area (K8-8).
- **Probing Summary (all live):**
  - Happy path: passed in all four Langkah on both viewports.
  - Plausible wrong answers: `[Observed]` first miss "Belum tepat." only; second miss on the same item adds "Kenapa?" (E2 `a08-wrong-mobile/journey.log`). This journey stopped at 8.3 screen 3 because of an error in the probe, not in the app; `a08-brute` covers the rest.
  - Edge cases: `[Observed]` Kembali keeps the solved answers. A reload keeps the screen but clears the answers of every screen. Ulangi restarts cleanly at screen 1 (E2 `a08-e81-desktop` to `a08-e84-desktop`, `journey.log`).
  - Dragging: `[Observed]` works on desktop in 8.3 screen 3 and 8.4 screen 2 (E2 `a08-drag-desktop/journey.log`).
  - Transfer mental check: "Your Puskesmas sends its monthly visit recap and you compile it. Do you need a BPS recommendation?" `[Interpretation]` Kelas 8 does not prepare the learner for this, and its summary points to the wrong answer (K8-2).

## 4. Context & Content Accuracy Analysis
- **Accuracy & Internal Consistency:**
  - `[Observed]` 8.1: the return to the Produsen Data and the route Pembina Data, Walidata, Produsen Data for Data Prioritas match M1 section 4.3 (page 48 to 49, lines 563 and following).
  - `[Observed]` 8.2: the order (own duplicate check and form, walidata, BPS) and the BPS unit per area match M5 line 365 and the numbered list after it (pages 38 to 39).
  - `[Observed]` 8.2: the summary rule goes beyond the module on Kompromin (K8-2).
  - `[Observed]` 8.3: "minimal setahun sekali" matches M2 section 4.1.1 ("minimal 1 (satu) kali dalam setahun"). The definition of EPSS matches the summary module (`ringkasan-pembelajaran-pss.md:53`). The numbering of the ladder does not match the EPSS levels (K8-3).
  - `[Observed]` 8.4: the grouping of 8 phases into 4 stages matches M3 section 2.1 (lines 440-450). Removing identifiers before release fits M3 section 5.2.3 (disclosure control, in the analysis phase).
- **Assumptions & Scope Boundaries:** `[Observed]` 8.1 presents three invented defects as findings about the learner's own dataset, with no note that they are an example (K8-1). "Data Prioritas" is used on screen 3 without an explanation; Kelas 4 only mentions it.
- **Context Sufficiency:** `[Interpretation]` 8.2 gives a clear reason (duplicate surveys). 8.3 gives a believable case (an SOP that stays while the form changes twice).

## 5. Learning Continuity & Progression Analysis
- **Sequence & Dependency Map:** `[Interpretation]` send (8.1), a special case (8.2), improve each year (8.3), overview (8.4) is a sound order. The four Langkah do not use each other's results.
- **Prerequisite Handling & Scaffolding:** `[Interpretation]` 8.1 can rely on Kelas 5 (Standar Data), 6 (metadata) and 7 (checks). 8.2 could rely on 0.3 (Survei against Kompromin) but does not.
- **Reinforcement & Reuse (Dataku thread):**

| State of Dataku | What Kelas 8 shows |
|---|---|
| Present | `[Observed]` only the dataset name, in 8.1 (E2 `a45-dataku-desktop/journey.log`, "8-1 land"). The Standar Data card, metadata, schedule and checks are not shown or used |
| Missing (new device or cleared browser) | `[Observed]` 8.1 silently uses "Jumlah Balita dengan Berat Badan Kurang per Kecamatan", also for a learner from another OPD, and then stores it as submitted (E2 `a08-dataku-desktop/journey.log`, "none after 8-1") |
| 8.2, 8.3, 8.4 | `[Observed]` Dataku is not used at all (read from code: no `useDataku` in these players) |

`[Interpretation]` the thread that started in Kelas 4 has no real ending.

## 6. Feedback & Assessment Evaluation
- **Error Handling & Misconception Diagnosis:** `[Observed]` the messages in 8.2, 8.3 and 8.4 belong to the chosen option and are good, for example "Walidata memang memeriksa duplikasi kegiatan, tetapi rekomendasi kelayakan rancangan survei tetap diterbitkan oleh BPS sesuai cakupan wilayah." In 8.1 screens 2 to 4 all three wrong options share one message (`kelas-8-1.ts:104,131,158`). Few learners see any of them (K8-6).
- **Assessment Validity & Gaming Resistance:** `[Observed]` in 6 of the 9 choice questions the right option is the longest one: 8.1 screens 2 to 4, 8.2 screen 2, 8.3 screen 2, 8.4 screen 3. Several questions contain their own answer (K8-4).
- **Productive Struggle Calibration:** `[Interpretation]` holding the hint until the second miss is right for matching and 4-option questions. It fails for 2-option items, where the second try is always right.

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Targeted Knowledge & Skills:** practised: the return route, the ROMANTIK order, the BPS unit for one kabupaten, review before update, the four SDI stages. Only mentioned: what the eight phases mean, how a yearly review is done, what makes the learner's own package complete.
- **Retention & Self-Explanation Opportunities:** `[Observed]` no screen asks the learner to recall or write anything. Every answer is chosen from visible options.
- **Application & Transfer Readiness:** `[Interpretation]` weak. Each Langkah stays in one case with the options in view, and the Kelas has no closing task in a new case (K8-5).

## 8. Educational Usefulness, Visual Communication & Overall Coherence
- **Educational Usefulness (Learning ROI):** `[Interpretation]` 8.2 has the highest value, because skipping the notification is a real and costly mistake. 8.1 has the highest potential and uses the least of it.
- **Visual Communication & Usability Impact on Learning:**
  - `[Observed]` helpful: the return arrow in 8.1 screen 3 that appears with the right answer, the ladder in 8.3, and the coloured phase map in 8.4 (E2 `a08-e81-desktop/06-8-1-s3-solved.png`, `a08-e83-desktop/02-8-3-s1-solved.png`, `a08-e84-desktop/02-8-4-s1-solved.png`).
  - `[Observed]` weak: on mobile the rungs lose their explanations such as "SOP sudah ditetapkan", which desktop shows (E1 `b-8-3-mobile/01-s1-land.png` against E2 `a08-e83-desktop/01-8-3-s1-land.png`).
- **Constructive Alignment (Overall Coherence):** `[Interpretation]` good topics and mostly correct content, followed by checks that are easier than the goal. The largest gap is in 8.1: the goal is a complete package, the check is recognising the word "lengkap".

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

Scale: `0` Critically Deficient | `1` Weak | `2` Partially Effective | `3` Solid | `4` Exemplary | `N/A` Insufficient Evidence

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 2 | 1 | `[Observed]` ordering and ladder fit; 8.1 has no sending or checking |
| 2 | Contextual Understanding | 2 | N/A | `[Observed]` most rules match the modules; Kompromin and the ladder numbers do not (K8-2, K8-3) |
| 3 | Interaction Design | 2 | 1 | `[Observed]` real decisions in 8.2 screen 3 and 8.3 screen 3; many 2-option items |
| 4 | Cognitive Engagement | 2 | 1 | `[Observed]` answers inside the questions (K8-4) |
| 5 | Learning Continuity & Progression | 2 | 1 | `[Observed]` only the dataset name of Dataku returns (K8-1) |
| 6 | Feedback & Assessment | 2 | 1 | `[Observed]` specific messages exist but are seldom shown; the package is approved unseen (K8-1, K8-6) |
| 7 | Knowledge Acquisition & Retention | 2 | 1 | `[Observed]` clear summaries, recognition only |
| 8 | Knowledge Application & Transfer | 1 | 0 | `[Observed]` no new case and no own work; the summary claims a complete package that nobody checked |
| 9 | Educational Usefulness | 3 | N/A | `[Interpretation]` topics are close to the learner's duties |
| 10 | Visual Communication & Usability | 2 | 2 | `[Observed]` clear on desktop; hidden questions on mobile (K8-8) |
| 11 | Overall Learning Coherence | 2 | 1 | `[Interpretation]` goal and check do not meet in 8.1 and 8.4 |

**Overall: Designed Learning Potential 2 of 4, Evidenced/Proven Learning Outcome 1 of 4.**

Per Langkah (same scale, potential / outcome): 8.1 = 2 / 1, 8.2 = 2 / 1, 8.3 = 2 / 1, 8.4 = 2 / 1. `[Interpretation]` 8.2 is the strongest of the four and would reach 3 with the Kompromin boundary. 8.1 is the furthest from its own goal.

- Dimension 8 has outcome 0 because the app states a result ("mengirim paket ... dengan lengkap") that its checks do not support.
- Dimensions 2 and 9 have no outcome score: accuracy and usefulness for real learners cannot be shown by a walkthrough.

## 10. Critical Findings with Evidence
- **Key Strengths (with evidence):**
  - `[Observed]` 8.2 screen 3 cannot be solved by one keyword, and its hints ask a question instead of giving the answer (E2 `a08-wrong-mobile/journey.log`, "82s3").
  - `[Observed]` 8.3 shows that updating without a review does not lift the OPD: after "Pemutakhiran" alone the marker stays on rung 2 (E1 `b-8-3-mobile/02-s1-wrong.png`).
  - `[Observed]` 8.4 states a sensible limit: "bukan menghafal deretan kode". This fits the awareness goal.
- **Structural Weaknesses & Failure Modes:** approval without looking at the work; a rule taught without its most common exception; official level numbers that mean something else in the app; questions that carry their answer; no closing task.
- **Cross-Dimension Inconsistencies:** `[Observed]` 8.1 teaches that a package without Standar Data and metadata is returned. The app then marks a package without Standar Data and metadata as passed (K8-1).

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
None. `[Interpretation]` no screen blocks learning. K8-1 is the closest: the approval is false, but the rules taught in 8.1 are right.

### P1 - High-Impact Improvements
- **K8-1 / The app approves a Dataku package that it never looked at (8.1 all screens, Pustaka)**
  - **Specific Issue:** `[Observed]` 8.1 shows the same three defects for every learner and never opens the learner's own Standar Data card, metadata or checks. After screen 4 the status is "Terkirim ke Walidata" and "Menuju Portal SDI", and the summary says "mengirim paket ... dengan lengkap". Pustaka then shows "Siap dan telah melewati pemeriksaan Walidata". This happened with a card that says Konsep "abcd", Definisi "tidak tahu apa definisi datanya", Ukuran "orang", Satuan "Jumlah" (E2 `a08-dataku-desktop/12-careless-pustaka-after.png`), and with no Dataku at all (`06-none-pustaka-after.png`). Source: `langkah-8-1.tsx:667`, `pustaka-view.tsx:349`.
  - **Note on the evidence:** the careless state was written into browser storage for this test. The five card values are the ones 5.3 accepted through its own form in E2 `a45-dataku-desktop/journey.log` ("after 5-3").
  - **Pedagogical Impact:** this is the only place where work from Kelas 4 to 7 comes together. The learner gets an official-sounding approval for work that a walidata would return, and keeps it as a job aid.
  - **Conceptual Fix Direction:** let the learner check their own package against the walidata list, item by item, and send them back to the part that is missing. Say "belum lengkap" when it is. Without Dataku, say that an example is used. Never state that the Walidata approved it.
- **K8-2 / The survey rule leaves out Kompromin, the learner's most common work (8.2 screen 1 and summary)**
  - **Specific Issue:** `[Observed]` the four activities are two named "Survei ..." and two office lists (attendance, chairs) (E1 `b-8-2-mobile/01-s1-land.png`). No Kompromin case appears, and the word is not used in 8.2. The summary says "Bila OPD merencanakan survei atau kegiatan statistik sektoral baru, beritahukan rancangannya ke BPS" (`13-summary.png`; `kelas-8-2.ts:206`). M3 lines 584 and 586 say the recommendation is required for surveys and not for Kompromin. The blueprint puts Kompromin at about 90% of OPD output (line 219).
  - **Pedagogical Impact:** the word "Survei" is enough to sort the cards. The case the learner meets every month is not covered, and the summary suggests that a new recap also needs BPS.
  - **Conceptual Fix Direction:** replace one office list with a compiled recap, such as monthly Puskesmas visits, and make the learner say why it differs from a survey. Limit the summary rule to surveys. M5 page 34 also speaks of notifying plans for sectoral activities in general, so ask BPS staff to confirm the wording.
- **K8-3 / The ladder uses other numbers than the EPSS levels (8.3 screens 1 and 3, summary)**
  - **Specific Issue:** `[Observed]` the app shows 1 Catat, 2 Bakukan, 3 Reviu Berkala, 4 Perbarui as "tangga kematangan" and titles the summary "Kualitas Berkelanjutan dalam EPSS" (E1 `b-8-3-mobile/12-summary.png`; `kelas-8-3.ts:11`). M1 line 847 puts one shared reference for the whole institution at "kematangan level 3", which is Bakukan. The criteria recorded in `docs/research/epss-foundation.md:72` are: level 3 one rule for all, level 4 periodic review, level 5 update; line 18 lists five levels. The blueprint says 8.3 "climbs from level 3 to 4" (line 212).
  - **What is right:** `[Observed]` the order (standardise, review, update) follows the modules.
  - **Pedagogical Impact:** the final result of the regency is mostly level 3 (`epss-foundation.md:84`). A learner who hears "kita di level 3" will read it as "we already review every year". The review is exactly what is missing.
  - **Conceptual Fix Direction:** use the five official levels with their names, or keep the four habits without numbers and without calling them maturity. Show where the OPD stands now. The full criteria per level are not in the modules, so ask BPS staff to confirm them.
- **K8-4 / Many questions give their answer away (8.1, 8.3, 8.4)**
  - **Specific Issue:** `[Observed]` four patterns:
    - 8.1 screen 1: the note "Metadata variabel belum terlampir" sits above the button "Lampirkan metadata variabel" (E1 `b-8-1-mobile/01-s1-land.png`).
    - 8.3 screen 2: the question says the OPD "tak pernah mengevaluasinya", and the right reason is "Belum ada reviu berkala ..." (`b-8-3-mobile/04-s2-land.png`).
    - 8.4 screen 2: "Mengumpulkan catatan rutin" goes to "Pengumpulan", and screen 1 has just shown almost the same sentences (`kelas-8-4.ts:70-113`). Screen 4 asks for the "fase penutup" of eight numbered phases, and "Fase 8" is an option (`b-8-4-mobile/08-s4-land.png`).
    - 8.1 screens 2 to 4 offer options nobody would defend, such as "Hapus data dari Daftar Data agar tidak perlu diperiksa lagi", and the right option is the longest.
  - **Pedagogical Impact:** the learner matches words. A right answer does not show that they can find a defect or explain a stall.
  - **Conceptual Fix Direction:** show the evidence, not the diagnosis: a small table with one row in another unit, a package to inspect, an SOP with dates. Use mistakes that OPD staff really make as options, and keep the options equal in length.
- **K8-5 / The curriculum ends without a task that uses it (8.4)**
  - **Specific Issue:** `[Observed]` the last four screens are four taps, four matches and two choice questions about GSBPM. The summary says "Anda sudah menyambungkan seluruh keterampilan OPD", then a button leads to Beranda (E2 `a08-brute-mobile/03-84-summary.png`). The tasks are general; Dataku is not used. Reading a table, totals, average against median, and charts from Kelas 1 to 3 do not come back in any exercise of Kelas 8.
  - **Pedagogical Impact:** `[Interpretation]` GSBPM is awareness only by design, and that is fine for 8.4. The problem is that no Langkah after Kelas 7 asks the learner to apply the skills together. Whoever finishes 34 Langkah has no proof, for themselves or for BPS, that they can do the job. The planned test (PRD section 7, question 1) is parked.
  - **Conceptual Fix Direction:** end with one unfamiliar OPD case that goes through the four stages: pick the data, find the defect, complete the description, decide what to do before sending. The map then serves as the review of that case. Alternatively place it in 8.1 and keep 8.4 short. Lower the claim in the summary until such a task exists.

### P2 - Refinements
- **K8-6 / The reason is seldom seen:** `[Observed]` after a right answer the reason stays behind "Kenapa?". After a first mistake there is only "Belum tepat." (E2 `a08-wrong-mobile/journey.log`). In the seven 2-option items (8.1 screen 1, 8.2 screen 1) the next try is right, so the message for the mistake appears only if the learner repeats the same wrong choice. The bot finished 8.1 and 8.2 without opening one explanation. Show the reason at once after a right answer, and after the first mistake on 2-option items.
- **K8-7 / The BPS template flow is missing in 8.1:** `[Observed]` D-35 point 4 names 8.1 as a place for the flow in which BPS gives a template that the OPD fills and returns to Kominfo. 8.1 shows the return from Diskominfo but no template. See also K4-2 in `kelas-4.md`.
- **K8-8 / Hidden questions on mobile:** `[Observed]` 8.1 screens 2 to 4, 8.2 screen 4, 8.3 screen 3 and 8.4 screen 2 open with the question partly or fully above the visible area, up to 275 px in 8.4 screen 2 (E1 journey logs, `promptTop`; `b-8-4-mobile/03-s2-land.png`). There the learner sees tasks but not the first two stages. Desktop is not affected.
- **K8-9 / Dataku lives in one browser:** `[Observed]` it is kept in `localStorage` only (`dataku-store.ts`), while progress is kept in the account. On another device Kelas 8 is finished but Pustaka says "Belum ada Dataku tersimpan" (E2 `a08-dataku-desktop/01-none-pustaka-before.png`). Tell the learner, or keep it with the account.
- **K8-10 / Status steps in 8.1 do not follow the story:** `[Observed]` screen 1 ends with "Siap kirim ulang", screen 2 has the package returned again for a definition, and on screen 4 one right answer moves it past the Walidata to "Menuju Portal SDI". The check by the Walidata, the topic of the Langkah, is never shown.
- **K8-11 / Update before review is called right (8.3 screen 1):** `[Observed]` tapping "Pemutakhiran ... dari hasil reviu" first gives "Tepat!" and lights rung 4 while rung 3 is empty (E1 `b-8-3-mobile/02-s1-wrong.png`). The marker stays on rung 2, but no text says why. Explain that an update needs a review first.
- **K8-12 / A reload clears the answers:** `[Observed]` the screen is kept, the answers of all screens are not (E2 `a08-e8N-desktop/journey.log`, "RELOAD").
- **K8-13 / One area case only (8.2 screen 4):** `[Observed]` the question and the right option both contain "Solok Selatan". Add a survey across two kabupaten so that the learner has to use the rule.
- **K8-14 / Terms and address:** `[Observed]` 8.4 uses "Anda" on screen 1 and in the summary; 8.1 to 8.3 use "kamu". "Data Prioritas" (8.1) and phase names such as "Pembangunan" and "Proses" (8.4) are not explained; "Pembangunan" can be read as construction. M3 line 442 uses "implementasi rancangan".
- **K8-15 / Button wider than its card:** `[Observed]` in the 8.2 summary on mobile the button "Lanjut: Catat, bakukan, reviu, perbarui" reaches the card border (E1 `b-8-2-mobile/13-summary.png`).

## 12. Overall Learning Effectiveness Conclusion
- **Overall Educational Value Verdict:** `[Interpretation]` Kelas 8 picks the right topics and is mostly faithful to the modules. A learner will probably remember that data can come back from the Walidata, that a survey needs BPS first, and that an SOP needs a yearly review. But every Langkah can be finished without understanding, by trying options or matching words. As the end of the curriculum it promises more than it checks: it approves a package it did not read and closes without a combined task. Potential 2 of 4, proven outcome 1 of 4.
- **Evaluation Confidence Level:** Moderate. All screens were driven live on both viewports and the claims were checked against the modules. There is no learner data.
- **Anti-Bias Self-Check:** no score rests on looks, on the number of interactions, or on a preferred method. 8.4 was judged against its awareness goal, not as a skills lesson. UU 28/2026 was not used against the content (D-34).
- **What Requires Real-Learner Verification:**
  - After 8.2, does an OPD data manager say that a monthly recap needs a BPS recommendation?
  - After 8.3, what do they understand by "level 3"?
  - After 8.1, can they name what is missing in their own package?
  - Do they open "Kenapa?" at all?
