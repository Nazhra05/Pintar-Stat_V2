# Learning review: Kelas 2, Angka Ringkasan (Langkah 2.1 to 2.4)

Ticket R-09, 2026-12-23. Reviewed with the `independent-interactive-learning-reviewer` skill, read-only.

Evidence paths used below:
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (earlier run, mobile 390x844)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (this review, mobile and desktop 1440x900)
- Journeys written for this review: `.verify-runs/r09/a23-*.mjs`

## 1. Overview of the Learning Experience
- **Scope reviewed:** `/belajar/kelas-2/langkah-1` to `langkah-4`: 2.1 Total yang cocok, 2.2 Persen dari apa?, 2.3 Rata-rata atau median, 2.4 Naik berapa? Each has 4 screens and a summary.
- **Evaluation mode:** Mode A (live interactive). Code was read only for causes and exact copy; those points are marked "read from code".
- **Learning goals:** `[Observed]` The Kelas goal is "the agent computes and reads a total, percentage, average and change correctly" (`docs/curriculum-blueprint.md`, section 6, Kelas 2). Terms to be named at the end: Jumlah and konsistensi (2.1), Persentase and penyebut (2.2), Rata-rata, median and pencilan (2.3), Perubahan and pertumbuhan (2.4).
- **Audience:** `[Observed]` OPD sectoral statistics agents, "Starting level: zero" (`docs/curriculum-blueprint.md`, section 1).
- **Covered live:** full run on both viewports, every wrong option, Kembali, reload in the middle, reload on the summary, Ulangi, and a real pointer drag of the 2.3 slider.
- **Limits:** no real learners, no delayed recall, no judgement of how the motion feels, headless Edge only.

## 2. Learning Methodology & Mechanics Identification
- **Paradigms:** `[Observed]` one explorer or discovery question, then practice with immediate feedback, then "Satu kasus lagi" in a new sector, then a summary that names the term.

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 2.1 | Find the cell that breaks the total (screens 2, 4) | Error spotting in a table | Procedural |
| 2.1 | Set Pauh Duo until the total is 100 (screen 3) | Stepper | Arithmetic |
| 2.2 | Switch the comparison base from 25 to 100 (screen 1) | Two-state explorer with a percentage bar | Conceptual |
| 2.2 | Choose the right percentage (screens 2, 4) and the reason (screen 3) | Multiple choice | Conceptual, procedural |
| 2.3 | Drag the fifth household's income (screen 1) | Slider with live mean and median | Conceptual |
| 2.3 | Choose the fair summary number (screens 2 to 4) | Multiple choice | Judgement |
| 2.4 | Switch between difference and percent (screen 1) | Two-state explorer | Conceptual |
| 2.4 | More, faster, and the honest report sentence (screens 2 to 4) | Multiple choice | Conceptual, procedural |

- **Fit for purpose:** `[Interpretation]` The mechanics fit well where the learner's action is the concept: dragging the outlier in 2.3 and hunting the wrong cell in 2.1. The fit is weakest in 2.1 screen 3 (section 4) and in 2.2, where the visual that carries the concept is drawn wrongly (section 8).

## 3. Interaction Quality & Cognitive Engagement Analysis

| Langkah | Mechanical | Cognitive | Lowest-effort pass |
|---|---|---|---|
| 2.1 | Screen 1: the prompt already states both unequal totals | Screens 2 and 4: compare row sums. Screen 3: 100 - 75 | The prompt says the detail columns are verified, so only the three Jumlah cells can be wrong: at most 3 tries |
| 2.2 | Screen 1: press both buttons | Screens 2 and 4: pick the denominator | Always press the last option: 3 of 3 right |
| 2.3 | Screen 1: drag past Rp 15 juta | Screens 2 to 4: is there an extreme value? | Always press the last option: 3 of 3 right |
| 2.4 | Screen 1: press the second button | Screens 2 to 4: difference or rate, and the base | Always press the last option: 3 of 3 right |

- **Cognitive load:** `[Interpretation]` Intrinsic load is low and suitable for a zero start. Extraneous load comes from long prompts (2.1 screens 2 and 4), bars that contradict their own axis (2.1, 2.2), and very small chart labels on mobile (2.3, 2.4).

**Probing summary (all live):**
- **Happy path:** `[Observed]` all four Langkah finish on both viewports (`E1/b-2-*-mobile`, `E2/b-2-*-desktop`).
- **Errors:** `[Observed]` every wrong option gets its own explanation; see section 6.
- **Guessing:** `[Observed]` a journey that always presses the last option got 9 of 9 questions of 2.2 to 2.4 right at the first try, on the first visit and on three replays (`E2/a23-last-mobile/journey.log`).
- **Kembali:** `[Observed]` the solved answer and its explanation are still there (`E2/a23-nav-2-*-mobile` and `-desktop`, line "KEMBALI to s2").
- **Reload in the middle:** `[Observed]` the learner returns to the same screen, but answers are gone, and Kembali then shows the earlier screen as unsolved (lines "RELOAD on s3", "KEMBALI after reload").
- **Ulangi:** `[Observed]` starts again at screen 1 with the same cases and numbers. A reload on the summary opens screen 1.
- **Transfer mental check:** "Last year 8 of 40 kiosks had a licence, this year 15 of 50. Write one correct sentence for the head of the OPD." `[Interpretation]` A learner has seen each idea needed, but has never produced a percentage, a median, or a sentence, only recognised one.

## 4. Context & Content Accuracy Analysis
**Accuracy.** `[Observed]` I recalculated the answer keys and they are right:
- 2.1: 12 + 18 = 30 and 25 + 10 = 35.
- 2.2: 30/150 = 20% and 45/50 = 90%.
- 2.3: means of 11.6, 25 and 13; medians of 2, 25 and 5.
- 2.4: +25%, +100% and -25%.

**2.1 screen 3 teaches the wrong habit.**
- `[Observed]` The prompt reads "Total bantuan yang dibagikan tepat 100 paket. Atur angka Pauh Duo agar totalnya cocok dengan 100." The feedback reads "Supaya cocok dengan kuota 100 paket, Pauh Duo harus menerima 25 paket" (`src/domain/learning/kelas-2-1.ts:54`, `:164`).
- `[Interpretation]` "Dibagikan" describes data about something that already happened. The learner changes one kecamatan's figure until the sum looks right, with no source to check. For a data manager this is the practice a consistency check exists to catch.
- `[Observed]` The module's corrective action for doubtful data is confirmation with the field, not adjustment (`docs/kurikulum/modul-02-kualitas-data.md`, Table 7, Hal. 56). That table is about outliers and anomalies in a survey, so it is a related rule, not the same case.

**2.1 stops at agreement.** `[Observed]` The rule is "Total mendatar dan total menurun harus selalu cocok sebelum data dikirim" (`src/components/langkah/langkah-2-1.tsx:1008`). Nothing says that matching totals can still hide two errors, or that the source document decides which cell is wrong; screens 2 and 4 remove that question by declaring the details "sudah terverifikasi".

**2.1 "Konsistensi Data" differs from the module's indicator.** `[Observed]` Modul 2 defines Konsistensi Statistik as agreement "dengan data-data dari sumber lain" (section 4.5.2, Hal. 69). The Langkah uses the term for arithmetic inside one table. Modul 2 does also mention "pengecekan konsistensi" as part of data validation (line 291), so the use is defensible but not the EPSS meaning.

**2.1 screen 1 leaves its error unfound.** `[Observed]` Sungai Pagu shows 18 + 17 = 45. The feedback only says the totals differ (`E1/b-2-1-mobile/02-s1-right.png`).

**2.3 does not question the outlier.** `[Observed]` Modul 2 asks for unexplained outliers to be checked and confirmed (Gate 3, Hal. 55 to 56). 2.3 goes straight from "extreme value" to "use the median". In 2.3 screen 4 the cause (landslide) is given.

**Illustrative data is not marked as such.** `[Observed]` Cases use real kecamatan names with invented figures. I found no "contoh" or "ilustrasi" label in the Kelas 2 content.

**No official source for most of the rules.** `[Observed]` I searched the five modules for median, penyebut and percent change and found no teaching text on them. The content rests on general statistics.

## 5. Learning Continuity & Progression Analysis
- **Sequence:** `[Observed]` total, then share of a total, then a typical value, then change over time. `[Interpretation]` The order is sensible, and 2.4 screen 4 depends on the denominator idea of 2.2.
- **Bridges are implicit:** `[Observed]` 2.4 never refers back to "penyebut", although "33,3% membagi penurunan 20 ton dengan hasil tahun ini" is exactly a wrong-denominator error.
- **Scaffolding:** `[Observed]` in 2.3 the mean and median are live on screen 1 before being asked about on screen 2. How to find a median is explained only in feedback ("posisi tengah saat data berurut").
- **Difficulty:** `[Interpretation]` flat. Screen 4 repeats the format of screen 2 in a new sector in 2.1, 2.2 and 2.3. 2.4 is the exception: screen 4 combines difference, percent and base.

## 6. Feedback & Assessment Evaluation
- **Diagnosis is a real strength:** `[Observed]` each wrong option names the slip behind it, for example "5% memakai 600 siswa se-kabupaten sebagai pembanding" (2.2 screen 2) and "20 adalah selisih tonnya, bukan persentasenya" (2.4 screen 4). The explanations are shown at once, without a "Kenapa?" button.
- **Mostly no answer leak:** `[Observed]` the explanation in 2.1 tells the learner which part is fine and what difference to look for. `[Interpretation]` In 2.4 screens 2 and 3 only one other kecamatan exists, so "kecamatan satunya" gives the answer away.
- **Position leak:** `[Observed]` in 2.2, 2.3 and 2.4 the right answer is the last of three options on all nine questions. The order comes from a fixed seed, so every learner gets the same order (`E2/a23-last-mobile/journey.log`; read from code: `seededRandom` and the seeds 2201 to 2403 in `langkah-2-2.tsx:59`, `:420`, `langkah-2-3.tsx:58`, `:736`, `langkah-2-4.tsx:45`, `:713`). Replays change the order of the wrong options at most.
- **Distractors:** `[Interpretation]` strong in 2.2 screens 2 and 4 and 2.4 screen 4. Weak in 2.2 screen 3 and 2.3 screen 3, where "selalu", "hanya sah" and "harus selalu" mark the wrong options.
- **Productive struggle:** `[Observed]` retries are free and wrong options stay available. This is a design rule of the curriculum, not a finding. No screen claims mastery.

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Practised:** finding a row that does not add up; choosing the denominator; spotting an extreme value; separating difference from rate.
- **Only mentioned:** how to calculate a percentage, a mean, a median and a percent change. `[Observed]` The only number the learner ever produces is 25 in 2.1 screen 3, in steps of 5.
- **Retention:** `[Observed]` no retrieval from memory; all answers are visible options. Summaries are short, and each refers to what the learner did.
- **Half a rule in 2.3:** `[Observed]` the summary rule covers only the median case ("Pakai median saat satu nilai ekstrem..."), although screen 3 practised when the mean is fair.
- **Transfer:** `[Interpretation]` near transfer to a new sector is present in every Langkah. The question format and the hints stay the same, so transfer without support is untested.

## 8. Educational Usefulness, Visual Communication & Overall Coherence
**Usefulness.** `[Interpretation]` High relevance: wrong denominators, averages pulled by one value, and "naik" without a base are common reporting errors. Each Langkah is short.

**2.2: the percentage bar contradicts its axis.**
- `[Observed]` The bar grows from the middle of the track instead of from 0%. Measured on both viewports, with normal and reduced motion: 20% is drawn from 40 to 60, 30% from 35 to 65, 9% from 45.5 to 54.5, and 80% from 10 to 90, above tick labels 0%, 50% and 100% (`E2/a23-bars-mobile/journey.log`, `02-no-preference-22-s1-20.png`, `04-no-preference-22-s4-9.png`; same values in `E2/a23-bars-desktop`).
- `[Observed]` Read from code: the player sets the origin to "0px 14px" (`langkah-2-2.tsx:111`), but the rendered style is "transform-origin: 50% 50%".
- `[Interpretation]` The length is right and the number stands beside it, so the answer can still be found. But a learner who reads the bar against its axis sees 9% end just past 50%.

**2.1 screen 3: the same fault makes the total look too high.** `[Observed]` The Pauh Duo segment floats away from the 75 mark. At a total of 90 it already crosses the "Target 100" line while the feedback says "Totalnya masih kurang". At 100 it ends at about 108 on the 0 to 120 scale (`E2/a23-bars-mobile/05-no-preference-21-s3-90.png`, `06-no-preference-21-s3-100.png`, and the measurements in `journey.log`).

**Bars in 2.4 are correct.** `[Observed]` The comparison bars after screens 2 and 3 start at the left (`E1/b-2-4-mobile/04-s2-right.png`).

**Small labels on mobile.** `[Observed]` Chart text in 2.3 screen 1 renders at about 6.9 px, and in 2.4 screen 1 at 6.9 to 8.1 px, including the note "skala dipotong (20..100)" (`E2/a23-bars-mobile/journey.log`, lines "TEXT").

**Cut-off prompts on mobile.** `[Observed]` The scroll position is kept, so some screens open with the first lines of the question hidden: 57 px in 2.2 screen 3, 49 px in 2.3 screen 4, 55 px in 2.4 screen 4 (`E1/b-2-2-mobile/05-s3-land.png`, `E1/b-2-4-mobile/08-s4-land.png`). It did not occur on desktop in Kelas 2.

**Coherence.** `[Interpretation]` Goal, cases and feedback point the same way. The breaks are the goal verb "computes" against recognition-only checks, and visuals that disagree with the numbers.

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 3 | 2 | `[Observed]` error spotting (2.1) and outlier drag (2.3). `[Interpretation]` The action is the concept in both |
| 2 | Contextual Understanding | 2 | 2 | `[Observed]` answer keys correct; 2.1 screen 3 adjusts a figure to reach a total |
| 3 | Interaction Design | 2 | 1 | `[Observed]` one real manipulable; 2.2 and 2.4 explorers are two buttons |
| 4 | Cognitive Engagement | 2 | 1 | `[Observed]` nine questions pass with no reading |
| 5 | Learning Continuity & Progression | 2 | 1 | `[Interpretation]` good order, flat difficulty, unspoken link from 2.2 to 2.4 |
| 6 | Feedback & Assessment | 2 | 1 | `[Observed]` option-specific feedback, but the right answer is always last in 2.2 to 2.4 |
| 7 | Knowledge Acquisition & Retention | 2 | 1 | `[Observed]` recognition only; calculation appears only in feedback |
| 8 | Knowledge Application & Transfer | 2 | 1 | `[Observed]` new sector on screen 4, same format and support |
| 9 | Educational Usefulness | 3 | 2 | `[Interpretation]` common real errors, little filler |
| 10 | Visual Communication & Usability | 2 | 1 | `[Observed]` bars contradict their axis in 2.1 and 2.2; 6.9 px labels on mobile |
| 11 | Overall Learning Coherence | 2 | 1 | `[Interpretation]` "computes" is not practised or checked |

**Overall: potential 2 of 4, proven outcome 1 of 4.** This is a judgement, not an average.

- **Dimension 6** would be 3 for potential without the position leak.
- **Dimension 10** would be 3 for potential with correct bars; the intended encoding is good.
- **All outcome scores** are capped because the checks can be passed without understanding and there is no learner data.

**Per Langkah (potential / outcome):**
- 2.1: 2 / 2. The table search resists blind guessing best, but screen 3 works against it.
- 2.2: 2 / 1. The best distractors in the Kelas, undercut by the bar and the answer position.
- 2.3: 3 / 1. The clearest discovery moment, and screen 3 prevents "always median".
- 2.4: 3 / 1. Screen 4 is the strongest item in the Kelas.

## 10. Critical Findings with Evidence
**Key strengths**
- `[Observed]` Feedback names the slip behind each wrong option (`E1/b-2-2-mobile/journey.log`, `E1/b-2-4-mobile/journey.log`).
- `[Observed]` In 2.3 the mean moves from Rp 3,2 jt to Rp 10,4 jt while the median stays at Rp 3 jt, driven by the learner's own drag; touch and mouse dragging both work (`E2/a23-sliders-mobile`, `E2/a23-sliders-desktop`).
- `[Interpretation]` 2.3 screen 3 is a well-chosen counterexample that stops the rule from being over-applied.
- `[Interpretation]` 2.4 screen 4 asks for a report sentence, close to real OPD work, with two realistic wrong bases.

**Structural weaknesses**
- `[Observed]` Answer position gives away nine questions.
- `[Observed]` Bars in 2.1 and 2.2 show positions that contradict the numbers.
- `[Interpretation]` 2.1 screen 3 rewards changing data to fit a total.
- `[Interpretation]` The learner recognises results but does not calculate them.

**Cross-dimension inconsistencies**
- `[Interpretation]` 2.1 calls detail figures "terverifikasi" on screens 2 and 4, then has the learner edit a detail figure on screen 3.
- `[Interpretation]` The course teaches honest charts in 3.2, one Kelas after showing a percentage bar that does not start at zero.

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
None. Every Langkah can be completed, the answer keys are correct, and an attentive learner can reach the intended ideas.

### P1 - High-Impact Improvements
- **K2-1 / 2.2 screens 1, 2 and 4, and 2.1 screen 3: bars drawn from the wrong starting point**
  - **Specific Issue:** `[Observed]` In 2.2, 20% is drawn from 40 to 60 on a 0-50-100 axis. In 2.1, a total of 90 already crosses the "Target 100" line. Evidence: `E2/a23-bars-mobile/02-no-preference-22-s1-20.png`, `05-no-preference-21-s3-90.png`, and `journey.log` on both viewports.
  - **Pedagogical Impact:** In 2.2 the bar is the visual that should carry the concept; beginners learn to read it against its axis and get a wrong value. In 2.1 the picture contradicts the feedback text.
  - **Conceptual Fix Direction:** Every share must start at 0%, and every added part must start where the previous part ends. The ticket records the same fault in 0.2, so check them together.
- **K2-2 / 2.2, 2.3 and 2.4, screens 2 to 4: the right answer is always the last option**
  - **Specific Issue:** `[Observed]` Nine of nine questions, for every learner, and again on three replays. Evidence: `E2/a23-last-mobile/journey.log`.
  - **Pedagogical Impact:** The pattern can be noticed within one Langkah. After that a learner passes at the first try without reading, and never sees the diagnostic feedback that does most of the teaching.
  - **Conceptual Fix Direction:** Spread the position of the right answer over the questions, and vary it between learners and replays.
- **K2-3 / 2.1 screen 3: a figure is changed until the total fits**
  - **Specific Issue:** `[Observed]` "Total bantuan yang dibagikan tepat 100 paket. Atur angka Pauh Duo agar totalnya cocok dengan 100." Evidence: `E1/b-2-1-mobile/06-s3-land.png`, `src/domain/learning/kelas-2-1.ts:54`.
  - **Pedagogical Impact:** The learner is praised for making data fit a target, the opposite of the consistency check that screens 2 and 4 teach.
  - **Conceptual Fix Direction:** Either make it clearly a plan ("sisa kuota untuk Pauh Duo"), or keep it as data and let the learner decide what to check when the total does not fit.
- **K2-4 / 2.2, 2.3 and 2.4: no calculation is ever done by the learner**
  - **Specific Issue:** `[Observed]` The goal says the agent "computes"; every percentage, mean, median and change is given as an option or shown by the app. Evidence: `docs/curriculum-blueprint.md` section 6, `E1/b-2-2-mobile` to `b-2-4-mobile`, `journey.log`, lines "ELEMENTS".
  - **Pedagogical Impact:** The learner can recognise a right percentage among three but has no practice in producing one from a table, which is the actual work task.
  - **Conceptual Fix Direction:** In each Langkah, let the learner produce one result: pick the two numbers for a percentage, put values in order and mark the middle, or fill in the percent change.

### P2 - Refinements
- **K2-5 / 2.1 summary**
  - **Specific Issue:** `[Observed]` Matching totals are presented as sufficient, and "Konsistensi Data" differs from Modul 2 section 4.5.2.
  - **Pedagogical Impact:** False confidence, and a term that later means something else in EPSS.
  - **Conceptual Fix Direction:** Say that the source decides which number is right, and limit the term to consistency inside one table.
- **K2-6 / 2.1 screens 1, 2 and 4**
  - **Specific Issue:** `[Observed]` The screen 1 prompt states both totals; the error in Sungai Pagu (18 + 17 = 45) is never resolved; the wrong cell is in the Jumlah column both times.
  - **Pedagogical Impact:** Less searching, and a pattern to copy.
  - **Conceptual Fix Direction:** Let the learner find the mismatch, and vary the kind of error.
- **K2-7 / 2.3 summary**
  - **Specific Issue:** `[Observed]` Only the median half of the rule is kept, and checking the outlier is not mentioned.
  - **Pedagogical Impact:** "Outlier means median" may replace "first find out why" (Modul 2, Hal. 55 to 56).
  - **Conceptual Fix Direction:** Name both cases and add one phrase about confirming the extreme value.
- **K2-8 / 2.3 and 2.4 screen 1 on mobile**
  - **Specific Issue:** `[Observed]` Chart labels render at about 7 to 8 px.
  - **Pedagogical Impact:** The markers the prompt asks the learner to watch are hard to read.
  - **Conceptual Fix Direction:** Keep chart labels readable at phone width.
- **K2-9 / 2.2 screen 3, 2.3 screen 4, 2.4 screen 4 on mobile**
  - **Specific Issue:** `[Observed]` The first lines of the question are hidden when the screen opens.
  - **Pedagogical Impact:** The learner may start from half a question.
  - **Conceptual Fix Direction:** Open each new screen at its question.
- **K2-10 / 2.4 screens 2 and 3**
  - **Specific Issue:** `[Observed]` The wrong-answer text refers to "kecamatan satunya" where only two exist.
  - **Pedagogical Impact:** It names the answer.
  - **Conceptual Fix Direction:** Point to the comparison to make, not to the other kecamatan.

## 12. Overall Learning Effectiveness Conclusion
- **Verdict:** `[Interpretation]` Kelas 2 has a sound design: relevant cases, correct numbers, and feedback that explains errors. An attentive learner will probably understand what the ideas mean. The Kelas does not show that the learner can use them: 2.2 to 2.4 can be finished by pressing the last option each time, nothing has to be calculated, and two visuals disagree with their numbers. **Can a learner finish without understanding? Yes in 2.2, 2.3 and 2.4. In 2.1 only by trying cells one by one.**
- **Confidence:** Moderate. Full live access on both viewports, no learner data.
- **Anti-bias self-check:** Sliders and drags earned credit only where the movement showed the concept; multiple choice was not marked down as a format, only for its answer position and for the mismatch with "computes".
- **Needs real learners:**
  - Do they read the 2.2 bar by its length or by its position?
  - Do they notice the last-option pattern?
  - A day later, can they calculate a percent change from two numbers?
  - What do they do at work when a total does not match?
