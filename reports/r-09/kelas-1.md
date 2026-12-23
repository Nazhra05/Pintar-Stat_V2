# R-09 learning review: Kelas 1, Tabel yang Rapi (Langkah 1.1 to 1.4)

Date: 2026-12-23. App build: commit `7681724`. Evidence folders (local, ignored by git):
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (journeys `b-1-1` to `b-1-4`, mobile, reduced motion)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (journeys `a01-e11` to `a01-e14`, desktop and mobile, normal motion: wrong answers, bar positions, Kembali, reload, Ulangi)

"Read from code" marks a point that was not seen in the browser.

## 1. Overview of the Learning Experience
- **Object / Scope Reviewed:** routes `/belajar/kelas-1/langkah-1` to `langkah-4`, 16 question screens (3, 5, 4 and 4) and 4 summaries in Microsoft Edge at 1440x900 and 390x844.
- **Evaluation Mode:** Mode A (Live Interactive). Player code was read only to explain the bar position and to confirm copy.
- **Identified Learning Goals:** `[Observed]` `docs/curriculum-blueprint.md:127-136`: "the agent tidies a table so it can be counted and combined." 1.1 one value per cell and one kecamatan per row; 1.2 one unit per column; 1.3 one code per region; 1.4 not reported is not zero.
- **Target Audience & Context:** `[Observed]` OPD data managers who work in Excel, starting level zero (blueprint section 1). `[Unverified Assumption]` that real learners match this.
- **Observation Limits:** no real learners, no delayed recall. Dragging was not tried in Kelas 1 (all taps). How the same tables behave in the learner's own Excel was not tested.

## 2. Learning Methodology & Mechanics Identification
- **Observed Paradigm(s):** `[Observed]` spot a symptom in a table and chart, explain or repair it, see the total or chart change, then one case from health or schools, then the official term.
- **Core Mechanics Inventory:**

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 1.1 | Mark the cells a total skips (twice); choose how to rewrite a combined row | Error detection, 3-option choice | Diagnosis |
| 1.2 | Explain a tiny bar; choose the value for a row (3 times); change a whole column | 3-option choice | Diagnosis and conversion |
| 1.3 | Explain split bars; give 5 names a code; predict a merge; choose the safe table | Choice, matching with a live chart | Classification |
| 1.4 | Predict the effect of a false 0; sort 4 situations; compute a mean; choose the right table | Prediction, 2-bin sort, choice | Judgement and calculation |

- **Fit-for-Purpose Assessment:** `[Interpretation]` good. Finding the fault in a small table is what the learner has to do at work, and the total and the chart give the fault a visible cost. The limit is that the learner always picks a finished repair and never types one.

## 3. Interaction Quality & Cognitive Engagement Analysis
- **Navigational/Mechanical vs. Cognitive/Meaningful Actions:**

| Langkah | Mostly mechanical | Really cognitive |
|---|---|---|
| 1.1 | Screen 3 repeats screen 1: tap the cells that contain letters | Why the total is 68; why "31" is not enough although the total is right |
| 1.2 | - | Screen 3: a small value that is correct; screen 4: header and all rows change together |
| 1.3 | "Pauh Duo" to "Pauh Duo", because the code cards also print the names | "Sangir Jujuan" is not "Sangir"; KPGD; what a merge on text does |
| 1.4 | - | Zero that is a fact against a gap; the divisor of the mean |

- **Lowest-Effort Passing Path:** `[Observed]` a bot that never reads and tries options in order:
  - finishes 1.2 with 5 wrong answers in 10 checks and 1.4 with 5 wrong answers (E1 `b-1-2-mobile`, `b-1-4-mobile`, STATS lines, no hints given);
  - needed given answers in 1.1 (three cells at once) and in 1.3 screen 2, so their counts say nothing about guessing. `[Interpretation]` 1.1 screens 1 and 3 resist blind guessing best, but "tap everything with letters" solves both.
- **Cognitive Load Profile:** `[Interpretation]` intrinsic load is well sized: 4 to 7 rows, one fault at a time. Extraneous load is high on mobile (K1-2) and in the charts (K1-1).
- **Probing Summary:** live on both viewports: happy path, plausible wrong answers, Kembali, reload, Ulangi. Brute force live on mobile. The transfer check is mental (section 7).
  - `[Observed]` in all four Langkah: Kembali shows the solved screen again; a reload keeps the screen but clears earlier answers, so Kembali after a reload shows an unsolved screen; Ulangi starts clean at screen 1 (E2 `a01-e1*-*/journey.log`).
  - `[Observed]` on desktop every question was in view when its screen opened (same logs, `pTop` 89 to 94).

## 4. Context & Content Accuracy Analysis
- **Accuracy & Internal Consistency:**
  - `[Observed]` the arithmetic is right: 13 + 24 + 31 = 68, all rows 125, without the last row 94; posyandu 25 and 42; road totals 326.652,6 and 379.200; 18 + 14 + 15 = 47; 15 / 5 = 3, 15 / 3 = 5, 30 / 3 = 10, 30 / 4 = 7,5.
  - `[Observed]` satuan and ukuran as parts of Standar Data match `modul-01-satu-data-indonesia.md:357-361`. The kode referensi summary matches the definition in the same module, section 2.2.4.
  - `[Observed]` the 1.4 summary is wrong on response rate and on the reliability of the mean. See K1-3.
  - `[Observed]` 1.3 says "kode wilayah resmi" and never says whose code it is. Modul 1 speaks of two regional codes, "Kode Wilayah Kerja Statistik BPS" and "Kode Wilayah Administrasi Kementerian Dalam Negeri", that need a bridge (`modul-01-satu-data-indonesia.md:433`, `:845`). See K1-4.
  - `[Observed]` 1.1 says a consistent table "Itulah interoperabilitas data". Modul 1 asks for consistent form, structure and meaning, and also an open format, for sharing between systems (`:413-417`). See K1-7.
- **Assumptions & Scope Boundaries:** `[Observed]` 1.1 and 1.2 carry the note "Angka contoh"; 1.3 and 1.4 do not (search in `src/components/langkah/`).
- **Context Sufficiency:** `[Interpretation]` strong. Every case is a table an OPD could have on its desk.

## 5. Learning Continuity & Progression Analysis
- **Sequence & Dependency Map:** `[Interpretation]` a clear line from cell, to column, to key, to missing row. Each Langkah moves from symptom to repair to a new sector.
- **Prerequisite Handling & Scaffolding:** `[Observed]` 1.4 needs the mean before Kelas 2 teaches it; screen 1 shows the full calculation first (15 / 5 and 15 / 3), which is enough support.
- **Reinforcement & Reuse:** `[Interpretation]` within a Langkah good; between Langkah thin. No screen mixes the four faults, although a real table does. One screen even contradicts the next Langkah: the live chart in 1.3 shows "0" for kecamatan whose records have not been coded yet (E2 `a01-e13-desktop/03-s2-landing.png`), while 1.4 teaches that missing is not zero.

## 6. Feedback & Assessment Evaluation
- **Error Handling & Misconception Diagnosis:** `[Observed]` the best part of this Kelas. Nearly every wrong option has its own text that states the consequence, for example "Sangir akan terbaca 118.400 km" and "Angka 7,5 muncul jika Sangir Jujuan ikut diisi 0 sehingga pembaginya menjadi 4" (E1 `b-1-2-mobile/journey.log`; E2 `a01-e14-desktop/08-s3-wrong.png`). The first miss in 1.3 screen 2 shows only "Belum tepat." (E1 `b-1-3-mobile/04-s2-wrong.png`).
- **Assessment Validity & Gaming Resistance:** `[Interpretation]` medium. Distractors are plausible mistakes (5.260, 7,5, header only), but 2 or 3 options with free retries always give way. Free retries are a product rule, not a finding.
- **Productive Struggle Calibration:** `[Observed]` the texts explain the consequence of the wrong option and mostly do not name the right one. In 1.4 screen 3 the prompt itself gives away the rule: "dari kecamatan yang sudah melapor" and "dibiarkan kosong (tidak diisi 0)".

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Targeted Knowledge & Skills:**

| Langkah | Practised | Only mentioned |
|---|---|---|
| 1.1 | Finding text in number cells (twice), splitting a row (once) | Interoperabilitas data |
| 1.2 | Km and m in both directions, a no-change case, changing a whole column | Standar Data |
| 1.3 | Recognising variants of a name | Looking up a code, data induk, whose code it is |
| 1.4 | 0 or empty, mean of reporting units | Response rate, noting who has not reported |

- **Retention & Self-Explanation Opportunities:** `[Interpretation]` summaries hold one usable rule each. No later screen asks for an earlier rule, and the learner never states a rule in their own words.
- **Application & Transfer Readiness:** `[Interpretation]` transfer check used for this review: one table with "12 orang", a value in another unit, "Kec. Sangir" beside "Sangir", and a blank row, with the task "make this ready to send". Each fault was practised alone, so a learner should recognise most of them; finding them unannounced and typing the repair was not practised.

## 8. Educational Usefulness, Visual Communication & Overall Coherence
- **Educational Usefulness (Learning ROI):** `[Interpretation]` high. These are the common faults that make a recap wrong without a warning.
- **Visual Communication & Usability Impact on Learning:** `[Observed]` before and after states of table, total and chart are the right idea. In 1.1, 1.2 and 1.3 screen 2 the bars are centred in their track (K1-1), while 1.3 screen 1 draws them from the left. On mobile six screens open without their question (K1-2).
- **Constructive Alignment (Overall Coherence):** `[Interpretation]` goal, task, feedback and summary point the same way in 1.1, 1.2 and 1.3. In 1.4 the tasks are right and the summary note is not.

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

Scale: `0` Critically Deficient | `1` Weak | `2` Partially Effective | `3` Solid | `4` Exemplary | `N/A` Insufficient Evidence

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 3 | 2 | `[Interpretation]` fault finding fits the goal; no repair is produced by the learner |
| 2 | Contextual Understanding | 2 | 2 | `[Observed]` sums right; wrong note in 1.4; unnamed code system in 1.3 |
| 3 | Interaction Design | 2 | 2 | `[Observed]` right answers change table, total and chart; most wrong answers do not (K1-5) |
| 4 | Cognitive Engagement | 3 | 2 | `[Observed]` counterexamples in 1.2 screen 3, 1.3 "Sangir Jujuan", 1.4 true zeros |
| 5 | Learning Continuity & Progression | 3 | 2 | `[Interpretation]` clear order; no mixed practice |
| 6 | Feedback & Assessment | 3 | 2 | `[Observed]` a text per wrong option; elimination still passes |
| 7 | Knowledge Acquisition & Retention | 2 | 1 | `[Observed]` no retrieval; terms appear only in summaries |
| 8 | Knowledge Application & Transfer | 2 | 2 | `[Observed]` a new sector in every Langkah, same format and one known fault |
| 9 | Educational Usefulness | 3 | 2 | `[Interpretation]` direct use at work |
| 10 | Visual Communication & Usability | 1 | 1 | `[Observed]` centred bars, a reference line that misses its bar, hidden questions on mobile |
| 11 | Overall Learning Coherence | 2 | 2 | `[Interpretation]` well aligned except the 1.4 note and the charts |

**Overall: potential 2 of 4, proven outcome 2 of 4.** `[Interpretation]` the task design alone would earn a 3; the charts, the hidden questions and the 1.4 note hold it at 2. Outcome is capped because checks are recognition and there is no learner data.

| Langkah | Potential | Outcome | Can a learner finish without understanding? |
|---|---|---|---|
| 1.1 | 2 | 2 | Partly: tapping cells with letters works, but that is close to the skill itself |
| 1.2 | 3 | 2 | Only by elimination; screen 3 punishes the shortcut "small means wrong unit" |
| 1.3 | 2 | 2 | Partly: matching names is enough on screen 2, and the codes are never needed |
| 1.4 | 2 | 2 | Only by elimination; but the summary leaves a wrong idea |

## 10. Critical Findings with Evidence
- **Key Strengths:**
  - `[Observed]` 1.2 screen 3 asks about a small value that is right ("Tetap 0,8, tidak perlu diubah"). `[Interpretation]` it stops the learner from converting every odd number.
  - `[Observed]` 1.4 screens 2 and 4 put true zeros beside gaps, including a broken file. `[Interpretation]` this tests the distinction, not a keyword.
  - `[Observed]` 1.3 puts "Sangir Jujuan" among the variants of "Sangir", and the total rises to 47 as records get their code.
  - `[Observed]` wrong-answer texts say what the mistake would do to the table.
- **Structural Weaknesses & Failure Modes:** see K1-1 to K1-3 in section 11.
- **Cross-Dimension Inconsistencies:** `[Interpretation]` the Kelas teaches that a chart is only as good as its table, with charts that are drawn wrongly themselves. It teaches "missing is not zero" right after a chart that shows missing as zero.

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
None. The answer keys and calculations are right, and the learner can complete and reason through every task.

### P1 - High-Impact Improvements
- **K1-1 / 1.1 screens 1 to 3, 1.2 screens 1, 2, 4 and 5, 1.3 screen 2: bars grow from the middle**
  - **Specific Issue:** `[Observed]` every bar is centred in its track. On desktop in 1.1 the tracks run from 891 to 1086 px, and the bar for 13 from 952 to 1026 (E2 `a01-e11-desktop/journey.log`, `01-s1-land.png`). In 1.3 the dashed line "Acuan 32" does not touch the end of Sungai Pagu's own bar of 32, and the value labels are not at the bar ends (E2 `a01-e13-mobile/04-s2-right.png`). Both viewports, with and without reduced motion. Read from code: the players set a left origin that has no effect in the browser (`langkah-1-1.tsx:92`, `langkah-1-2.tsx:113`, `langkah-1-3.tsx:830`).
  - **Pedagogical Impact:** `[Interpretation]` in these Langkah the chart is the evidence: which bar is missing, tiny or highest. Without a common start line a beginner has to compare widths, and the reference line in 1.3 gives a false reading of 32. Lengths stay proportional and numbers are printed, so this is not a P0.
  - **Conceptual Fix Direction:** all bars and the reference line share one start line.
- **K1-2 / mobile, 1.1 screen 2, 1.2 screens 2 and 5, 1.3 screens 3 and 4, 1.4 screen 4: the question is out of view**
  - **Specific Issue:** `[Observed]` the scroll position is kept, so these screens open with the question 132 to 298 px above the top. In 1.2 screen 5 the learner sees "850 km" in the chart and the options 0,85, 850 and 850.000; the question and the note "850 m" are hidden (E2 `a01-e12-mobile/13-s5-landing.png`; `pTop` values in E1 `b-1-*-mobile` and E2 `a01-e1*-mobile` `journey.log`).
  - **Pedagogical Impact:** `[Interpretation]` in 1.2 the hidden line is the fact needed to reason; without it the learner can only guess or work backwards from the chart.
  - **Conceptual Fix Direction:** a new screen starts at its question, and the field note stays next to the choice.
- **K1-3 / 1.4 summary: two wrong statements in the takeaway**
  - **Specific Issue:** `[Observed]` the note says the mean "dihitung hanya dari unit yang benar-benar melapor sehingga tidak meleset, dan status unit yang belum melapor (response rate) tetap tercatat jujur" (`langkah-1-4.tsx:1136`; E2 `a01-e14-desktop/13-summary.png`). Modul 2 uses response rate for the share that did respond (100% when the target is met, `modul-02-kualitas-data.md:575-583`). Modul 3 says nonresponse "dapat mengakibatkan bias estimasi hasil survei" (`modul-03-proses-bisnis-statistik.md:1126`).
  - **Pedagogical Impact:** `[Interpretation]` the learner leaves with a reversed meaning of response rate and the belief that a mean of 3 out of 4 kecamatan is safe. This is the only place in the Langkah that names the term.
  - **Conceptual Fix Direction:** define response rate as reported units out of all units (the "3 dari 4" already on screen), and say that the mean speaks only for the units that reported and must be shown with that share.

### P2 - Refinements
- **K1-4 / 1.3, screens 2 and 4 and summary: which code**
  - **Specific Issue:** `[Observed]` the codes 13.11.01 to 13.11.06 are called "resmi", "unik" and safe to join with other OPD tables, with no source named and no word about the second code system in Modul 1 (section 4). The code cards also print the names, so the learner never has to use a code. `[Unverified Assumption]` these are Kementerian Dalam Negeri codes and differ from the BPS codes; to be checked at sig.bps.go.id, the source Modul 1 names.
  - **Pedagogical Impact:** `[Interpretation]` two tables with "official" codes from different systems will not join, or will join wrongly.
  - **Conceptual Fix Direction:** name the code system, and state that both tables must use the same one.
- **K1-5 / wrong answers do not show their consequence**
  - **Specific Issue:** `[Observed]` in 1.1 screen 2 the text says "totalnya turun menjadi 94" while the screen still shows "Total 125" and a bar of 31 (E2 `a01-e11-desktop/05-s2-wrong.png`). In 1.2 screens 2, 4 and 5 table and chart also stay as they were (E2 `a01-e12-desktop/journey.log`). 1.4 screen 3 does it well: the support moves to 7,5.
  - **Pedagogical Impact:** `[Interpretation]` the learner must believe a text that the picture contradicts.
  - **Conceptual Fix Direction:** show the chosen value in the table and chart before the retry.
- **K1-6 / practice stops at picking**
  - **Specific Issue:** `[Observed]` all repairs are ready-made options. 1.1 screen 3 repeats screen 1 and leaves out the rule "satu baris satu wilayah".
  - **Pedagogical Impact:** `[Interpretation]` weak evidence that the learner can tidy a real table.
  - **Conceptual Fix Direction:** one mixed table at the end of the Kelas with unannounced faults, and at least one repair that the learner writes.
- **K1-7 / smaller content points**
  - **Specific Issue:** `[Observed]` 1.1 calls a tidy table interoperabilitas data although Modul 1 also asks for shared meaning and an open format; 1.3 shows "0" for kecamatan without coded records; 1.3 and 1.4 lack the note "Angka contoh"; a reload clears solved screens.
  - **Pedagogical Impact:** `[Interpretation]` small each; the "0" works against 1.4.
  - **Conceptual Fix Direction:** say that a tidy table is one condition for interoperabilitas; show "belum ada" instead of 0; mark example figures everywhere.

## 12. Overall Learning Effectiveness Conclusion
- **Overall Educational Value Verdict:** `[Interpretation]` Kelas 1 teaches skills the learner needs, with real reasoning in 1.2, 1.3 and 1.4 and feedback that explains consequences. A learner can still get through by elimination, but not without meeting the idea. What holds it back is mostly presentation: charts without a common start line, hidden questions on the phone, and one wrong takeaway. Potential 2, proven outcome 2.
- **Evaluation Confidence Level:** Moderate: live on both viewports with wrong answers and edge cases. Low for lasting effect.
- **Anti-Bias Self-Check:** choice formats were not marked down as such; bars were judged by how they can be read, not by looks; working navigation earned no points.
- **What Requires Real-Learner Verification:** do OPD staff find these faults in their own Excel recap; do they leave a missing report empty and note it; does the centred bar really lead to wrong readings; do they know which code system their office uses.
