# R-09 learning review: Kelas 5, Satu Arti untuk Satu Angka (Langkah 5.1 to 5.4)

Date: 2026-12-23. App build: commit `7681724`. Evidence folders (local, ignored by git):
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (journeys `b-5-1` to `b-5-4`, mobile, lowest-effort bot)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (journeys `a45-e44` and `a45-e53`, both viewports: Kembali, reload, Ulangi; `a45-gaming` and `a45-dataku`, desktop)

"Read from code" marks a point that was not seen in the browser. Module 1 is `docs/kurikulum/modul-01-satu-data-indonesia.md`.

## 1. Overview of the Learning Experience
- **Object / Scope Reviewed:** routes `/belajar/kelas-5/langkah-1` to `langkah-4`, 16 screens and 4 summaries, in Microsoft Edge at 1440x900 and 390x844.
- **Evaluation Mode:** Mode A (Live Interactive), with domain code read for validation rules and copy.
- **Identified Learning Goals:** `[Observed]` `docs/curriculum-blueprint.md:172-181`: "the agent can write the Standar Data of Dataku and use reference codes." `[Observed]` D-35 point 6 narrows this: "Kelas 5 teaches applying the BPS Standar Data and giving input, not writing one."
- **Target Audience & Context:** `[Observed]` OPD data managers, starting level zero (blueprint section 1). `[Unverified Assumption]` that real learners match this.
- **Observation Limits:** no real learners, no delayed recall. All input was taps, clicks and typing; dragging and motion feel were not tested.

## 2. Learning Methodology & Mechanics Identification
- **Observed Paradigm(s):** `[Observed]` change something and see the result (5.1, 5.2, 5.4), then explain it, then apply it to another sector. 5.3 is explore, write, then check.
- **Core Mechanics Inventory:**

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 5.1 | Switch definition: 412 or 389; 3 cases | Rule switch, 3-option choice | Cause and effect |
| 5.2 | Switch 3 or 4 age groups; 3 cases | Rule switch with bars, choice | Cause and effect, judgement |
| 5.3 | Open 5 components, write 5 fields, 2 cases | Exploration, free text, choice | Concepts, production |
| 5.4 | Find 3 name mismatches, switch the join key, 2 cases | Error finding, switch, choice | Procedure and reason |

- **Fit-for-Purpose Assessment:** `[Interpretation]` the switches in 5.1 and 5.2 are a very good fit: the learner sees one record set give two answers. Free text fits 5.3, but only with something that responds to what was written (K5-1). The switch in 5.4 hides the step that matters (K5-5).

## 3. Interaction Quality & Cognitive Engagement Analysis
- **Navigational/Mechanical vs. Cognitive/Meaningful Actions:**

| Langkah | Mostly mechanical | Really cognitive |
|---|---|---|
| 5.1 | One tap on Definisi B | Why the number changed; why two kecamatan cannot be compared |
| 5.2 | Switching modes | Seeing that age 5 and ages 15 to 17 fall in different rows (screen 3) |
| 5.3 | Opening 5 components; screen 3 | Writing a definition, if the learner makes the effort |
| 5.4 | Pressing the code button | Finding the three pairs that do not match |

- **Lowest-Effort Passing Path:**
  - 5.1: `[Observed]` one tap, then options from the top: 7 checks for 3 questions (E1 `b-5-1-mobile/journey.log`, STATS).
  - 5.2: `[Observed]` the first option was right twice in the captured order; option order is shuffled by code (E1 `b-5-2-mobile/journey.log`).
  - 5.3 screen 2: `[Observed]` any text of the right length passes (K5-1).
  - 5.4: `[Observed]` compare spelling for 3 rows, press one button, then eliminate (E1 `b-5-4-mobile/journey.log`).
- **Cognitive Load Profile:** `[Interpretation]` intrinsic load is highest in 5.3: five abstract terms, and the official wording of Ukuran ("unit") and Satuan ("besaran") is hard to tell apart. Extraneous load on mobile is highest in 5.4 screen 2, a page of about 1,700 px.
- **Probing Summary (all live):** happy path, plausible wrong answers, guessing, Kembali, reload and Ulangi were run in every Langkah.
  - `[Observed]` Kembali from screen 2 keeps the solved state. A reload keeps the screen but clears answers in 5.1, 5.2 and 5.4; the 5.3 card survives (E2 `a45-e44-*/journey.log`, `a45-e53-*/journey.log`).
  - `[Observed]` after Ulangi the 5.3 card is still filled in, so the writing task is skipped (E2 `a45-e53-desktop/journey.log`, "5-3 replay s2", primary enabled).
  - Transfer mental check: "Two OPD report 'UMKM aktif'. Which component do you check first, and where do you find the official one?" `[Interpretation]` 5.1 and 5.2 prepare the first half. Nothing prepares the second (K5-2).

## 4. Context & Content Accuracy Analysis
- **Accuracy & Internal Consistency:**
  - `[Observed]` the arithmetic is right: 389 + 23 = 412; 112 + 96 + 32 = 240; 86 + 26 + 96 + 32 = 240. The five sample rows in 5.1 give 5 visits and 3 patients, consistent with both definitions.
  - `[Observed]` the five components in 5.3 follow Module 1 lines 351-361.
  - `[Observed]` NIK as the single reference for residents matches Module 1 line 431.
  - `[Observed]` 5.1 switches from "412 kunjungan" to "389 pasien unik". The unit changes together with the scope (K5-3).
  - `[Observed]` Module 1 lines 433 and 845 describe two regional code systems, the BPS working-area code and the Kementerian Dalam Negeri administrative code, linked on sig.bps.go.id. 5.4 speaks of one "kode wilayah resmi", 13.11.xx, and does not name its source (K5-5).
- **Assumptions & Scope Boundaries:** `[Observed]` 5.1, 5.2 and the 5.4 tables are marked "Angka contoh".
- **Context Sufficiency:** `[Interpretation]` strong. "Pimpinan menyimpulkan layanan Kecamatan A jauh lebih sibuk" shows why a definition matters in one sentence.

## 5. Learning Continuity & Progression Analysis
- **Sequence & Dependency Map:** `[Interpretation]` one component (5.1), a second (5.2), all five (5.3), then codes (5.4). This is a good build-up. Ukuran and Satuan first appear as answer options in 5.2 screen 4 and are explained in 5.3.
- **Prerequisite Handling & Scaffolding:** `[Observed]` 5.3 gives an example for each component, but Konsep and Definisi use balita and the other three use jalan rusak (`kelas-5-3.ts`, `STANDAR_COMPONENTS`). `[Interpretation]` the learner never sees one complete card for one dataset before writing one.
- **Reinforcement & Reuse:** `[Observed]` Dataku appears in 5.3 only. `[Observed]` 5.3 screen 4 asks the same duty as 4.1 screen 4 and has the same answer; `[Interpretation]` that is useful recall.

## 6. Feedback & Assessment Evaluation
- **Error Handling & Misconception Diagnosis:** `[Observed]` each wrong option gets its own message, for example "Persentase dari definisi yang berbeda tetap tidak sepadan untuk dibandingkan langsung." After the first mistake no explanation is shown, so the learner has to think again (E2 `a45-gaming-desktop/journey.log`, "FIRST WRONG" lines). This is better than Kelas 4.
- **Assessment Validity & Gaming Resistance:** `[Observed]` the choice questions can be passed by elimination. The 5.3 card cannot fail (K5-1), and 5.3 screen 3 states its answer (K5-4).
- **Productive Struggle Calibration:** `[Interpretation]` good in 5.1, 5.2 and 5.4. `[Observed]` after a right answer the reason stays behind "Kenapa?", so a lucky guess can go on without it (K5-7).

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Targeted Knowledge & Skills:** practised: a definition sets what is counted; group limits must match; a unique code joins tables. Only mentioned: Data Induk, interoperabilitas, giving input on a standard. Not present: finding and applying an existing standard.
- **Retention & Self-Explanation:** `[Observed]` 5.3 is one of the few places where the learner writes in their own words, and Pustaka keeps the card (E2 `a45-gaming-desktop/03-pustaka-dataku.png`).
- **Application & Transfer Readiness:** `[Observed]` 5.1 moves from health to schools, 5.2 from ages to road condition, 5.4 from regions to residents. `[Interpretation]` this is the best transfer design in Kelas 4 and 5.

## 8. Educational Usefulness, Visual Communication & Overall Coherence
- **Educational Usefulness:** `[Interpretation]` high. Mixed definitions and free spelling are among the most common reasons why OPD tables cannot be combined.
- **Visual Communication & Usability:** `[Observed]` the bars in 5.2 and the row status in 5.1 change with the switch and carry the meaning (E2 `a45-e44-desktop/28-5-2-s1-solved.png`, `15-5-1-s1-solved.png`). `[Observed]` the join table in 5.4 shows orphan rows clearly on desktop (E2 `a45-e53-desktop/16-5-4-s2-land.png`).
- **Constructive Alignment:** `[Interpretation]` tight in 5.1 and 5.2. In 5.3 the goal is production, but no part of the screen judges the product.

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 3 | 2 | `[Observed]` switches show cause and effect in 5.1 and 5.2 |
| 2 | Contextual Understanding | 2 | N/A | `[Observed]` components and NIK match Module 1; unit change and code source not explained (K5-3, K5-5) |
| 3 | Interaction Design | 3 | 2 | `[Observed]` visible consequences; the join is one button |
| 4 | Cognitive Engagement | 3 | 1 | `[Observed]` real reasoning is possible, none is required |
| 5 | Learning Continuity & Progression | 3 | 1 | `[Observed]` builds from one component to five; Dataku only in 5.3 |
| 6 | Feedback & Assessment | 2 | 1 | `[Observed]` good messages in choices; the card approves anything (K5-1) |
| 7 | Knowledge Acquisition & Retention | 3 | 1 | `[Observed]` own-words task and clear summaries, unchecked |
| 8 | Knowledge Application & Transfer | 3 | 2 | `[Observed]` a new sector at the end of 5.1, 5.2 and 5.4 |
| 9 | Educational Usefulness | 3 | N/A | `[Interpretation]` common real problems; no workplace data |
| 10 | Visual Communication & Usability | 3 | 2 | `[Observed]` meaningful visuals; hidden questions on mobile |
| 11 | Overall Learning Coherence | 2 | 1 | `[Interpretation]` held back by 5.3, the centre of the Kelas |

- Dimensions 2 and 9 have no outcome score: nothing in the app measures them.
- Dimension 11 is not averaged up: the Kelas goal is the card, and the card is not checked.
- **Overall: potential 2, outcome 1.** Without 5.3 the potential would be 3.

## 10. Critical Findings with Evidence
- **Key Strengths:**
  - `[Observed]` 5.1 and 5.2 let the learner cause the change before naming the term.
  - `[Observed]` 5.2 screen 3 has a precise reason, ages 5 and 15 to 17, and highlights it after the answer (E1 `b-5-2-mobile/05-s3-right.png`).
  - `[Observed]` first mistakes get a diagnosis without the answer in 5.1, 5.2 and 5.4.
  - `[Interpretation]` 5.4 screen 1 asks for a check that agents can do on their own tables tomorrow.
- **Structural Weaknesses & Failure Modes:** the central product is approved whatever it says; the learner drafts a standard but never looks one up; the join works without showing where the codes come from.
- **Cross-Dimension Inconsistencies:** `[Observed]` 5.3 screen 3 teaches that Ukuran and Satuan differ, one screen after the app accepted them swapped, and the learner is not sent back to the card.

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
- **K5-1 / The Standar Data card confirms wrong answers (5.3 screen 2)**
  - **Specific Issue:** `[Observed]` for the dataset "Jumlah Kunjungan Wisatawan per Objek Wisata" these entries were accepted: Konsep "abcd", Definisi "tidak tahu apa definisi datanya", Klasifikasi "km dan meter", Ukuran "orang", Satuan "Jumlah". Every field got a green dot and border, "Lanjut" opened, and the summary said the draft was saved "sebagai bahan penerapan dan masukan kepada Pembina Data" (E2 `a45-dataku-desktop/07-53-swapped-top.png`, `08-53-swapped-bottom.png`, `09-53-summary.png`, and `journey.log`). The check only counts letters and words (`kelas-5-3.ts:188`).
  - **Pedagogical Impact:** this is the only task that tests the goal of the Kelas. Swapping Ukuran and Satuan is a likely mistake, because the official wording calls Ukuran a "unit". The green mark tells the learner that the mistake is right, and Pustaka keeps it as a job aid. The placeholders ("Misalnya: Panjang, Jumlah, Luas") help a careful reader, but they do not correct anyone.
  - **Conceptual Fix Direction:** stop marking a field as right only because it is filled in. Give the learner something to judge with: a complete example card for their sector next to their own text, a short self-check per component ("Bisakah dua petugas menghitung orang yang sama dengan definisi ini?"), and a check of the Ukuran and Satuan pair, which has few valid values.

### P1 - High-Impact Improvements
- **K5-2 / The learner drafts a standard but never applies one (5.3)**
  - **Specific Issue:** `[Observed]` D-35 point 6 says Kelas 5 teaches applying the BPS Standar Data, and the competency table puts writing one out of scope (blueprint lines 58 and 68). 5.3 asks "Susun draf Standar Data untuk Dataku OPD" (E2 `a45-e53-desktop/03-5-3-s2-land.png`). No screen of Kelas 5 mentions that BPS already publishes standards, although Module 1 (section 6.1, point 3) names the Standar Data Statistik Nasional and where to get it.
  - **Pedagogical Impact:** the learner may think each OPD writes its own standard, which is the opposite of "Satu Arti untuk Satu Angka".
  - **Conceptual Fix Direction:** start from an existing standard, compare the learner's data with it, and note what is missing or unclear as input for the Pembina Data. The blueprint goal of Kelas 5 needs the same correction.
- **K5-3 / 5.1 explains a change of unit as a change of definition**
  - **Specific Issue:** `[Observed]` Definisi A counts "412 kunjungan" and Definisi B "389 pasien unik" (E1 `b-5-1-mobile/01-s1-land.png`, E2 `a45-e44-desktop/15-5-1-s1-solved.png`). The keyed reason is only "Batas cakupan berubah".
  - **Pedagogical Impact:** `[Interpretation]` visits and people are different things to count, so the unit changes too. The learner is asked to keep Definisi and Satuan apart two Langkah later, and the main example of Definisi mixes them. The screen also does not say that both numbers are useful: visits for workload, patients for reach.
  - **Conceptual Fix Direction:** use two definitions with the same unit, for example patients with and without referrals, or say openly that the unit changes as well and when each number is the right one.
- **K5-4 / 5.3 screen 3 states its own answer**
  - **Specific Issue:** `[Observed]` the text says twice that the reader does not know whether 18 means "km, meter, atau cm", and the options are the five component names (E1 `b-5-3-mobile/03-s3-land.png`; `kelas-5-3.ts:95-101`).
  - **Pedagogical Impact:** the only check on the five components tests one word. Konsep, Definisi and Klasifikasi are never tested in 5.3.
  - **Conceptual Fix Direction:** show the table alone and let the learner find what is missing. Use two or three tables that each lack a different component.
- **K5-5 / The join in 5.4 works without showing where the code comes from**
  - **Specific Issue:** `[Observed]` the tables on screen 1 have no code column. On screen 2 one button changes "4 dari 7 tergabung" to "7 dari 7 tergabung" (E2 `a45-e53-desktop/15-5-4-s1-solved.png`, `17-5-4-s2-solved.png`). The code is called "resmi" without its source, while Module 1 line 433 describes two code systems that need a bridge.
  - **Pedagogical Impact:** the work an agent must do, adding the right code to each row, is missing. `[Unverified Assumption]` BPS templates and OPD applications may use different codes, so a learner could join on two "official" codes that do not match.
  - **Conceptual Fix Direction:** let the learner fill the code for the three problem rows from a reference list, then join. Name the source of the code and say that both tables must use the same one.

### P2 - Refinements
- **K5-6 / Hidden questions on mobile:** `[Observed]` most later screens open with the question above the visible area, up to 314 px in 5.4 screen 2; 5.4 screens 3 and 4 are fine (E1 journey logs, `promptTop`). On desktop only 5.4 screen 2 is affected, by 99 px of scroll (E2 `a45-e53-desktop/journey.log`). Start each screen at its question.
- **K5-7 / The reason stays closed after a right answer:** `[Observed]` in all 10 choice questions "Kenapa?" must be tapped (E2 `a45-gaming-desktop/journey.log`, "RIGHT" lines). Show the reason at once after a right answer, above all when it came after mistakes.
- **K5-8 / Losing progress in 5.4 screen 1:** `[Observed]` three taps on matching rows clear the pairs already found (E2 `a45-gaming-desktop/02-54-reset.png`; `kelas-5-4.ts:220`). The blueprint promises free retries. Keep what was found.
- **K5-9 / Wording in 5.2:** `[Observed]` the total is "240 kunjungan", then "lonjakan 86 kasus". Visits become cases, and "lonjakan" suggests a rise over time that the data does not show. Screen 3 says "kedua laporan di atas" while the reports are below the text.
- **K5-10 / Weak wrong options in 5.4 screen 4:** `[Observed]` options such as "Agar setiap OPD bebas memakai singkatan nama lokal" contradict the previous screen. The word "unik" in the subprompt of screen 3 also points to NIK.
- **K5-11 / Same numbers, new meaning in 5.1:** `[Observed]` 412 and 389 are first one record set, then two kecamatan. Use new numbers on screen 3.
- **K5-12 / Form of address:** `[Observed]` the 5.3 summary says "Dataku Anda"; the rest uses "kamu". 5.4 has one more "Anda" (`langkah-5-4.tsx:448`, read from code).

## 12. Overall Learning Effectiveness Conclusion
- **Overall Educational Value Verdict:** `[Interpretation]` 5.1 and 5.2 really teach: the learner causes the change, explains it and meets it again in another sector. 5.4 teaches why free spelling fails, but not how to add the code. 5.3 does not yet teach what it promises, because a wrong card is praised. Potential 2, proven outcome 1.
- **Evaluation Confidence Level:** Moderate for behaviour and content (both viewports, live). Low for real learning.
- **Anti-Bias Self-Check:** the switches earned points because they show cause and effect, not because they move. Free text was not penalised as a format, only for its missing response.
- **What Requires Real-Learner Verification:** What do agents really write in the five fields? Do they tell Ukuran from Satuan afterwards? Which regional code do their templates use? Do they tap "Kenapa?"?
