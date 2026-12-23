# R-09 learning review: Kelas 0, Datamu Sudah Statistik (Langkah 0.1 to 0.4)

Date: 2026-12-23. App build: commit `7681724`. Evidence folders (local, ignored by git):
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (journeys `l1` to `l4`, `bars`, both viewports)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (journey `a01-k0`, both viewports: Kembali and reload in 0.3 and 0.4, one real drag in 0.1, timing)

"Read from code" marks a point that was not seen in the browser.

## 1. Overview of the Learning Experience
- **Object / Scope Reviewed:** routes `/belajar/kelas-0/langkah-1` to `langkah-4`, 17 question screens (3, 4, 5 and 5) and 4 summaries as rendered in Microsoft Edge at 1440x900 and 390x844.
- **Evaluation Mode:** Mode A (Live Interactive). Player code was read only for option rules and copy that the browser left open.
- **Identified Learning Goals:** `[Observed]` `docs/curriculum-blueprint.md:114-125`: "the agent sees that their records are data, their recap is statistics, and most of their work is Kompromin." Per Langkah: 0.1 tell data from statistik; 0.2 process records into a recap; 0.3 Sensus, Survei, Kompromin; 0.4 judge whether a typo changes a decision, statistik sektoral.
- **Target Audience & Context:** `[Observed]` the blueprint section 1 describes OPD data managers with a starting level of zero who mostly compile administrative records. `[Unverified Assumption]` that real learners match this.
- **Observation Limits:** no real learners, no delayed recall, no think-aloud. One card was really dragged (0.1); all other input was taps. Whether motion feels good was not judged.

## 2. Learning Methodology & Mechanics Identification
- **Observed Paradigm(s):** `[Observed]` a guess before instruction, then sorting or choice practice with free retries, one "Kasus baru" from another sector, then a summary that names the official term.
- **Core Mechanics Inventory:**

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 0.1 | Sort 6 cards into "Catatan mentah" or "Ringkasan", then one temperature log | Classification, 2 bins | Concept |
| 0.2 | Guess, group 7 slips by kecamatan, "3 baris" or "360 baris", count Pauh Duo | Matching, 2-option choice, stepper | Procedure and concept |
| 0.3 | Try 3 methods on a dot grid, then 4 cases | Exploration, 3-option choice | Judgement |
| 0.4 | Read a rule and a bar table 4 times, then find the stage that can catch the typo | Prediction, choice | Consequence reasoning |

- **Fit-for-Purpose Assessment:** `[Interpretation]` classification fits 0.1 and the last screen of 0.4 fits its goal. In 0.2 the mechanic does the processing for the learner. In 0.3 the mechanic practises the method choice but not the terms. In 0.4 the prediction format is right, but the question can be answered without predicting anything (section 3).

## 3. Interaction Quality & Cognitive Engagement Analysis
- **Navigational/Mechanical vs. Cognitive/Meaningful Actions:**

| Langkah | Mostly mechanical | Really cognitive |
|---|---|---|
| 0.1 | First question (both answers continue) | Two counterexample cards: the weighing slip with numbers that is raw, and the map without numbers that is processed |
| 0.2 | Dropping 7 slips on the name printed on each slip | "360 catatan" question; counting on screen 4 |
| 0.3 | Tapping all three methods to unlock "Lanjut" | Weighing completeness, time and existing records, if the learner reads past the cue words |
| 0.4 | Finding the shortest or longest bar, 4 times | Screen 5: which stage holds both the records and the recap |

- **Lowest-Effort Passing Path:**
  - 0.1: `[Observed]` always tapping "Catatan mentah" first and flipping a card only when it returns finishes the sort in 9 taps for 6 cards (E1 `l1-mobile/journey.log`, line "BRUTE sort finished"). The transfer question has 2 options.
  - 0.2: `[Observed]` match the kecamatan on the slip to the kecamatan on the target; then a 2-option question; then add one and press "Periksa" until it is right, solved on the third try (E1 `l2-mobile/journey.log`, "BRUTE stepper solved after 3 tries").
  - 0.3: `[Observed]` four cases solved with 9 checks by trying options from the top (E1 `l3-mobile/journey.log`).
  - 0.4: `[Observed]` in all four table screens the right answer is the lowest (or, on screen 4, the highest) bar of the visible table: 64%, 73%, 64%, 19 ruang (E1 `l4-mobile/journey.log`, BARS lines).
- **Cognitive Load Profile:** `[Interpretation]` intrinsic load is low and right for a beginner. Extraneous load on mobile is high in 0.4 because the question is off-screen (K0-3). Germane load is lowest in 0.2.
- **Probing Summary (all live):** happy path, plausible wrong answers and brute force were run in every Langkah (in 0.4 by trying every option), reload in every Langkah, Kembali in 0.1, 0.3 and 0.4, Ulangi in 0.2 and 0.3. The transfer check is a mental check (section 7).
  - `[Observed]` Kembali keeps the solved state in 0.1, 0.3 and 0.4; it was not tried in 0.2. A reload keeps the screen but clears the answers of all screens: going back after it shows an unsolved screen (E1 `l1-*/journey.log`; E2 `a01-k0-*/journey.log`).
  - `[Observed]` dragging a card with the mouse in 0.1 works like tapping (E2 `a01-k0-desktop/journey.log`).

## 4. Context & Content Accuracy Analysis
- **Accuracy & Internal Consistency:**
  - `[Observed]` the arithmetic is right: 4 + 2 + 1 = 7 slips, 195 + 102 + 63 = 360, 3 of 6 fertilizer requests from Pauh Duo; every keyed answer in 0.4 follows from its table.
  - `[Observed]` the 0.1 split matches the official short form: data are "Kumpulan fakta atau informasi mentah", statistik is "Data yang sudah diolah" (`docs/kurikulum/ringkasan-pembelajaran-pss.md`, section 01, Hal. 3).
  - `[Observed]` Sensus, Survei and Kompromin and who runs them match `modul-05-sistem-statistik-nasional.md:309-331` and `ringkasan-pembelajaran-pss.md:279-280`. The fourth way, "Cara Lain", is left out; that is a fair simplification.
  - `[Observed]` 0.1 files "Peta sebaran desa rawan banjir" under Ringkasan, and the summary counts "peta pola" as statistik. Modul 1 lists maps such as "peta kawasan pemukiman kumuh" as Data Geospasial, separate from Data Statistik (`modul-01-satu-data-indonesia.md:319-321`). See K0-6.
  - `[Observed]` 0.1 ends with "Data adalah fakta mentah satu per satu", and 0.4 ends with "Data yang kamu hasilkan di OPD adalah statistik sektoral" (`kelas-0-4.ts:199`). See K0-6.
  - `[Observed]` 0.3 explorer: "36 berkas di arsip layanan" for 36 rumah tangga, beside the caption "hanya mencakup yang tercatat di layanan tersebut" (E1 `l3-mobile/04-s1-Ambil.png`). See K0-7.
  - `[Observed]` 0.2 screen 4: "Satu angka ringkas ini sudah cukup untuk membaca kebutuhan pupuk per kecamatan" (`kelas-0-2.ts:288`). One number for one kecamatan cannot show the need per kecamatan, and requests are not amounts. See K0-8.
- **Assumptions & Scope Boundaries:** `[Observed]` Kelas 0 shows plausible figures for real kecamatan (for example "Sangir Jujuan 64%" jalan mantap) and no "Angka contoh" note; Langkah 1.1 and 1.2 do have one (search in `src/components/langkah/`). See K0-9.
- **Context Sufficiency:** `[Interpretation]` the settings (izin usaha, irigasi, akta kelahiran, ruang kelas) are close to OPD work and short enough.

## 5. Learning Continuity & Progression Analysis
- **Sequence & Dependency Map:** `[Interpretation]` the order is logical: what statistik is, how it is made, where the data come from, who uses it.
- **Prerequisite Handling & Scaffolding:** `[Observed]` no term is needed before it is explained. The official term comes last on purpose (blueprint section 3).
- **Reinforcement & Reuse:** `[Interpretation]` weak. 0.2 does not ask whether the recap is data or statistik, 0.3 does not ask which method produced the irrigation recap of 0.2, and 0.4 does not reuse either. The chapter goal "most of their work is Kompromin" is told in the 0.3 summary, never concluded by the learner.

## 6. Feedback & Assessment Evaluation
- **Error Handling & Misconception Diagnosis:** `[Observed]` good in 0.1 (a text per card that does not give the answer), 0.3 (a text per wrong method) and 0.2 screen 4 (special texts for 0, 2 and 6). In 0.4 both wrong options on a screen get the same text (E1 `l4-mobile/journey.log`). In 0.2 screen 2 the first miss shows only "Belum tepat."; the reason comes at the second miss.
- **Assessment Validity & Gaming Resistance:** `[Interpretation]` weak. Retries are free and immediate, options are 2 to 4, and an option that was just rejected stays available but recognisable. Free retries are a product rule (blueprint section 3), so the fix is better questions, not penalties.
- **Productive Struggle Calibration:** `[Observed]` wrong-answer texts in Kelas 0 give a hint and do not name the answer, except 0.2 screen 4 at the value 2 ("Masih ada satu pengajuan Pauh Duo yang terlewat").

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Targeted Knowledge & Skills:**

| Langkah | Practised | Only mentioned |
|---|---|---|
| 0.1 | Raw or processed | The words data and statistik (summary) |
| 0.2 | Matching a slip to a group, counting one group | Building a recap |
| 0.3 | Choosing all, a part, or the archive | Sensus, Survei, Kompromin; that a register can be incomplete |
| 0.4 | Reading the extreme of a table; where a typo can be checked | Statistik sektoral, Produsen Data |

- **Retention & Self-Explanation Opportunities:** `[Observed]` none of the 17 question screens asks the learner to recall a term or a rule from an earlier screen. Summaries are short and clear.
- **Application & Transfer Readiness:** `[Interpretation]` transfer check used for this review: "Your OPD's monthly recap leaves out two Puskesmas that do not use the register. Which method made this recap, what is it called, and can the leader trust the total?" Kelas 0 does not prepare a learner for any of the three parts except choosing "Ambil dari arsip".

## 8. Educational Usefulness, Visual Communication & Overall Coherence
- **Educational Usefulness (Learning ROI):** `[Interpretation]` the topic is exactly right for this audience and each Langkah is short. The seven slips of 0.2 cost the most taps for the least thinking.
- **Visual Communication & Usability Impact on Learning:**
  - `[Observed]` the dot grid of 0.3 shows "all" and "a part" at a glance.
  - `[Observed]` on mobile the caption that explains each method starts under the dock (E1 `l3-mobile/02-s1-Datangi.png` to `04-s1-Ambil.png`), so the one sentence about the limit of registers is easy to miss.
  - `[Observed]` the 0.2 bars grow from the middle of the track: with track 29 to 361 px, Sungai Pagu spans 112 to 278 (E1 `bars-mobile/journey.log`; also desktop).
  - `[Observed]` after "Lanjut" the new cards or buttons are fully visible after about 0.75 s (E2 `a01-k0-*/journey.log`).
- **Constructive Alignment (Overall Coherence):** `[Interpretation]` goal and content align. The break is between practice and what is named: 0.3 and 0.4 name terms that no exercise uses, and 0.4 practises table reading more than consequence.

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

Scale: `0` Critically Deficient | `1` Weak | `2` Partially Effective | `3` Solid | `4` Exemplary | `N/A` Insufficient Evidence

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 2 | 2 | `[Observed]` 0.1 sorting fits; 0.2 grouping copies a printed name. `[Interpretation]` fit is uneven |
| 2 | Contextual Understanding | 2 | 2 | `[Observed]` arithmetic and definitions match the modules; four smaller content conflicts (K0-6 to K0-9) |
| 3 | Interaction Design | 2 | 1 | `[Observed]` bars and dots react, but most taps need no decision (section 3) |
| 4 | Cognitive Engagement | 2 | 1 | `[Observed]` lowest-effort paths in section 3. `[Interpretation]` 0.1 counterexamples and 0.4 screen 5 are the exceptions |
| 5 | Learning Continuity & Progression | 3 | 2 | `[Interpretation]` logical order, little reuse between Langkah |
| 6 | Feedback & Assessment | 2 | 1 | `[Observed]` specific texts in 0.1 and 0.3; every check yields to elimination |
| 7 | Knowledge Acquisition & Retention | 2 | 1 | `[Observed]` official terms are never retrieved (K0-1) |
| 8 | Knowledge Application & Transfer | 2 | 1 | `[Observed]` each Langkah has a "Kasus baru", but in the same format and with the same cue |
| 9 | Educational Usefulness | 3 | 2 | `[Interpretation]` relevant and short; proven value limited by dimensions 4 and 7 |
| 10 | Visual Communication & Usability | 2 | 2 | `[Observed]` good dot grid; question hidden in 0.4 on mobile; centred bars in 0.2 |
| 11 | Overall Learning Coherence | 2 | 1 | `[Interpretation]` practice and named concept separate in 0.3 and 0.4 |

**Overall: potential 2 of 4, proven outcome 1 of 4.** Outcome scores are capped because all checks are recognition with free retries and there is no learner data.

| Langkah | Potential | Outcome | Can a learner finish without understanding? |
|---|---|---|---|
| 0.1 | 3 | 2 | Partly: two bins can be guessed, but two cards break the "has numbers means statistik" shortcut |
| 0.2 | 2 | 1 | Yes: match names, then guess |
| 0.3 | 2 | 1 | Yes for the terms; the method choice follows from cue words |
| 0.4 | 2 | 1 | Yes for screens 1 to 4; screen 5 needs thought or elimination |

## 10. Critical Findings with Evidence
- **Key Strengths:**
  - `[Observed]` 0.1 attacks a real misconception: the numbers on the weighing slip are raw and the map without numbers is processed; the feedback explains each. The temperature log repeats the trap in a new sector.
  - `[Observed]` 0.4 screen 3 shows that a typo does not always change the decision, so the learner cannot answer "always the wrong one". `[Interpretation]` this is good contrast design.
  - `[Observed]` 0.4 screen 5 gives the learner a reason to check at their own desk: only there are the records and the recap together.
  - `[Observed]` wrong-answer feedback guides without naming the answer.
- **Structural Weaknesses & Failure Modes:** see K0-1 to K0-4 in section 11.
- **Cross-Dimension Inconsistencies:** `[Interpretation]` 0.3 has careful feedback on a choice whose official name the learner never uses. 0.4 has a strong story, but the story can be skipped.

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
None. No screen teaches a false rule that would block the chapter goal, and no check is broken.

### P1 - High-Impact Improvements
- **K0-1 / 0.3, all screens: the official terms are never practised**
  - **Specific Issue:** `[Observed]` in all four cases the learner chooses between "Datangi semua", "Tanya sebagian" and "Ambil dari arsip". Sensus, Survei and Kompromin first appear in a table after the last answer is already right, and in the summary (E1 `l3-mobile/16-c4-right.png`, `17-summary.png`). `[Observed]` Later, Kompromin returns only as a word in brackets in 8.4 (`kelas-8-4.ts:83`, `:152`; search over `src/domain/learning/`).
  - **Pedagogical Impact:** `[Interpretation]` the blueprint's starting problem is that agents "do not know basic terms such as Kompromin" (`docs/curriculum-blueprint.md:6`). Naming a term last is fine, but here nothing follows the naming, so a learner can finish without connecting Kompromin to their own work.
  - **Conceptual Fix Direction:** after the terms are named, add one retrieval question that uses them, ideally on the learner's own kind of recap, and reuse the word in a later Kelas.
- **K0-2 / 0.4, screens 2 to 4: the typo can be ignored**
  - **Specific Issue:** `[Observed]` each of these screens (and the typo-free screen 1) asks which kecamatan the leader picks from the visible table. The answer is always the lowest or highest bar shown. The prompt gives the true figure, but nothing asks for a comparison with it (E1 `l4-desktop/03-s2.png`, `07-s3.png`, `11-s4.png`; `l4-mobile/journey.log`).
  - **Pedagogical Impact:** `[Interpretation]` the target is to judge whether a typo changes the decision. A learner who only reads the smallest number passes three times without making that judgement, and nothing in the tasks tells them that the wrong kecamatan loses the aid.
  - **Conceptual Fix Direction:** ask for the judgement itself, for example whether the decision differs from the one with the true figure and who gains or loses.
- **K0-3 / 0.4, screens 3 and 4 on mobile: the question is above the visible area**
  - **Specific Issue:** `[Observed]` the scroll position is kept, so screen 3 opens with the question 206 px and screen 4 with it 122 px above the top; on screen 3 the learner sees only "Tabel yang diterima pimpinan" and three buttons (E1 `l4-mobile/07-s3.png`, `11-s4.png`; size lines in `journey.log`). Screens in 0.1, 0.2 and 0.3 open with the question partly cut (`l1-mobile/07-s3.png`, `l2-mobile/06-s3.png`, `l3-mobile/05-c1.png`).
  - **Pedagogical Impact:** `[Interpretation]` the hidden text says which number was mistyped and, on screen 3, the rule. The layout itself invites the shortcut of K0-2.
  - **Conceptual Fix Direction:** a new screen starts at its question.
- **K0-4 / 0.2, screen 2: grouping needs no processing by the learner**
  - **Specific Issue:** `[Observed]` each of the 7 slips prints "Kecamatan: Sangir" and the learner taps the button "Sangir"; the app does the counting (E1 `l2-mobile/04-s2-wrong2.png`, `05-s2-done.png`). The only production is counting one group on screen 4, which can be stepped to the answer.
  - **Pedagogical Impact:** `[Interpretation]` this is label matching. The learner sees a recap appear but never makes one or decides what to group by, although the summary says "Itulah pengolahan data menjadi statistik".
  - **Conceptual Fix Direction:** fewer slips, and one decision that is really about processing, such as filling the recap counts or choosing the grouping that answers a leader's question.

### P2 - Refinements
- **K0-5 / 0.2, screens 2 and 3**
  - **Specific Issue:** `[Observed]` bars are centred in their track instead of starting at the left (E1 `bars-mobile/01-bars.png`, `03-recap.png` and `journey.log`; `l2-desktop/05-s2-done.png`).
  - **Pedagogical Impact:** `[Interpretation]` the first bar chart of the course lacks a common start line, which makes comparison harder. Lengths stay proportional and numbers are printed, so it does not mislead here. It weighs more in Kelas 1.
  - **Conceptual Fix Direction:** one shared start line for all bars.
- **K0-6 / 0.1 and 0.4 wording**
  - **Specific Issue:** `[Observed]` "data" means only raw facts in 0.1 and the OPD's finished output in 0.4; a map counts as statistik in 0.1 while Modul 1 files maps under Data Geospasial (section 4).
  - **Pedagogical Impact:** `[Interpretation]` a careful learner meets two meanings of "data" within four Langkah.
  - **Conceptual Fix Direction:** use "catatan mentah" for the raw side throughout, and use a processed example that is clearly statistical, or say why the map counts.
- **K0-7 / 0.3 explorer and case 1**
  - **Specific Issue:** `[Observed]` the archive holds 36 files for 36 households, so it looks as complete as a census. Case 1 needs "jumlah seluruh warga usia kerja" through a census, while Modul 5 gives a labour indicator (TPAK) as a survey product (`modul-05-sistem-statistik-nasional.md:277`). Every case contains its cue: "menyeluruh", "hanya 5 hari", "sudah mencatat", "laporan rutin sekolah sudah masuk".
  - **Pedagogical Impact:** `[Interpretation]` the main weakness of Kompromin, incomplete coverage, is told but contradicted by the picture and never tested.
  - **Conceptual Fix Direction:** show fewer files than households, use a plain population count for the census, and include one case where the register is incomplete.
- **K0-8 / 0.2, screen 4 feedback**
  - **Specific Issue:** `[Observed]` the claim that one number is enough to read the need per kecamatan (section 4).
  - **Pedagogical Impact:** `[Interpretation]` it teaches an over-reading of a single count.
  - **Conceptual Fix Direction:** claim only what the number shows: how many requests came from Pauh Duo.
- **K0-9 / figures and reload**
  - **Specific Issue:** `[Observed]` no "Angka contoh" note on figures for real kecamatan; a reload clears solved screens and, in 0.2, the stored guess (E1 `l2-mobile/journey.log`, last line).
  - **Pedagogical Impact:** `[Interpretation]` example figures may be taken as real; the comparison with the learner's own guess is lost after a reload.
  - **Conceptual Fix Direction:** mark example figures the same way as in 1.1 and 1.2; keep the guess with the step.

## 12. Overall Learning Effectiveness Conclusion
- **Overall Educational Value Verdict:** `[Interpretation]` Kelas 0 chooses the right ideas and explains them correctly and kindly. 0.1 really practises its concept. The other three explain more than they make the learner think: a learner can finish 0.2, 0.3 and most of 0.4 without understanding. Potential 2, proven outcome 1.
- **Evaluation Confidence Level:** Moderate for what the screens demand and how they can be bypassed (live, both viewports). Low for what real learners take away.
- **Anti-Bias Self-Check:** no score was raised for polish, characters or drag, and none lowered because the format is choice or sorting. Free retries were treated as a product rule.
- **What Requires Real-Learner Verification:** can OPD staff say a day later what Kompromin is and name one from their office; do they scroll back up to the 0.4 question on a phone; do they call their own recap statistik.
