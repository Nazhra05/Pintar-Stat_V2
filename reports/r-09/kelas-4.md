# R-09 learning review: Kelas 4, Peranmu di Satu Data (Langkah 4.1 to 4.4)

Date: 2026-12-23. App build: commit `7681724`. Evidence folders (local, ignored by git):
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (journeys `b-4-1` to `b-4-4`, mobile, lowest-effort bot)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (journeys `a45-e41` and `a45-e44`, both viewports: Kembali, reload, Ulangi; `a45-gaming` and `a45-dataku`, desktop)

"Read from code" marks a point that was not seen in the browser. Module 1 is `docs/kurikulum/modul-01-satu-data-indonesia.md`.

## 1. Overview of the Learning Experience
- **Object / Scope Reviewed:** routes `/belajar/kelas-4/langkah-1` to `langkah-4`, 16 screens and 4 summaries, in Microsoft Edge at 1440x900 and 390x844. Also how "Dataku" reappears in 5.3, 6.3, 8.1 and Pustaka.
- **Evaluation Mode:** Mode A (Live Interactive), with domain code read for validation rules and copy.
- **Identified Learning Goals:** `[Observed]` `docs/curriculum-blueprint.md:161-170`: "the agent knows who does what and when, and picks 'Dataku'". 4.1 roles and flow; 4.2 the yearly cycle; 4.3 what belongs in the Daftar Data; 4.4 one Daftar Data row.
- **Target Audience & Context:** `[Observed]` OPD data managers, starting level zero (blueprint section 1). `[Unverified Assumption]` that real learners match this.
- **Observation Limits:** no real learners, no delayed recall. All input was taps, clicks and typing; dragging and motion feel were not tested.

## 2. Learning Methodology & Mechanics Identification
- **Observed Paradigm(s):** `[Observed]` tap to explore, then matching or sorting, then two choice questions, then a summary. 4.3 and 4.4 add a small personal product.
- **Core Mechanics Inventory:**

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 4.1 | Open 4 roles, match 6 duties to 3 roles, 2 cases | Exploration, matching, 3-option choice | Facts (who does what) and judgement |
| 4.2 | Open 4 bars, match 4 stages to 4 periods, 2 cases | Timeline, matching, choice | Facts (when) and consequence |
| 4.3 | Sort 4 desk files, choose 1 file, pick Dataku, name the first receiver | Classification, choice, personal choice | Concept (own duty) and procedure |
| 4.4 | Open 3 columns, complete a row, 2 cases | Form, choice | Procedure |

- **Fit-for-Purpose Assessment:** `[Interpretation]` matching fits roles and months. The timeline in 4.2 is the best visual of the Kelas because it shows that checking and release overlap. The form in 4.4 fits the goal, but it asks for almost nothing (K4-4).

## 3. Interaction Quality & Cognitive Engagement Analysis
- **Navigational/Mechanical vs. Cognitive/Meaningful Actions:**

| Langkah | Mostly mechanical | Really cognitive |
|---|---|---|
| 4.1 | Opening 4 roles | Matching "Memberikan rekomendasi perencanaan pengumpulan data"; the unclear template column on screen 4 |
| 4.2 | Opening 4 bars | Separating the two periods that start in June; "Apa risiko paling nyata" |
| 4.3 | Screen 2 (one health dataset among four) | "Daftar jembatan milik PUPR": real data, but not this OPD's |
| 4.4 | Opening 3 columns, tapping one chip | Schedule for a three-monthly distribution |

- **Lowest-Effort Passing Path:**
  - 4.1 screen 2: `[Observed]` put every duty on Produsen Data, then on the role the feedback names. Finished in 10 placements for 6 duties, without reading the duties (E2 `a45-gaming-desktop/journey.log`, "4.1 s2 finished").
  - 4.2 screen 2: `[Observed]` put "Penyebarluasan Data" on every slot, then the stage the feedback describes. Finished in 7 placements for 4 stages (same log, "4.2 s2 finished").
  - 4.3 screen 1: `[Observed]` two buttons per file; a wrong one can be corrected at once (E1 `b-4-3-mobile/02-s1-wrong.png`).
  - 4.4 screen 2: `[Observed]` one tap on "Bulanan" completes the row (E2 `a45-e44-desktop/journey.log`, "4-4 s2 solved").
- **Cognitive Load Profile:** `[Interpretation]` intrinsic load is moderate: three roles, four stages, and terms such as "interoperabilitas" that are used but not explained. Extraneous load on mobile is raised by hidden questions (K4-6) and cut-off tables (K4-11).
- **Probing Summary (all live):** happy path, plausible wrong answers, guessing, Kembali, reload and Ulangi were run in every Langkah.
  - `[Observed]` Kembali from screen 2 keeps the solved state in all four. A reload keeps the screen but clears the answers of 4.1, 4.2 and 4.3; only the chosen Dataku and the 4.4 row survive (E2 `a45-e41-*/journey.log`, `a45-e44-*/journey.log`).
  - `[Observed]` Ulangi restarts at screen 1. In 4.4 the row is then already complete, so its only exercise is skipped (E2 `a45-e44-desktop/journey.log`, "4-4 replay s2", primary enabled).
  - Transfer mental check: "Your dataset is monthly. It is August. What do you send, to whom?" `[Interpretation]` Kelas 4 does not prepare the learner to answer this (K4-3).

## 4. Context & Content Accuracy Analysis
- **Accuracy & Internal Consistency:**
  - `[Observed]` the duties in 4.1 match Module 1 lines 473-481, and the return to the Produsen Data matches line 563.
  - `[Observed]` the order Produsen Data, Walidata with Walidata Pendukung, Keputusan Kepala Daerah in 4.3 matches Module 1 lines 619-623.
  - `[Observed]` the months in 4.2 match Module 1 lines 635-643, but the module calls this the "Timeline Penyusunan Daftar Data" (line 625), and gives the January Surat Keputusan for "Kementerian/Lembaga (K/L)" (line 637). The app calls it "siklus resmi SDI" (`kelas-4-2.ts:182`). See K4-3.
  - `[Observed]` 4.4 says "ketiga kolom ini adalah atribut minimal" (`langkah-4-4.tsx:607`). Module 1 line 605 calls the listed attributes the minimum, and line 661 lists nama instansi, nama data, jadwal pemutakhiran, produsen data and tagging SPBE. See K4-8.
- **Assumptions & Scope Boundaries:** `[Observed]` 4.1 does not say that the BPS template flow, the main flow this path must teach, is different from the portal flow it shows (K4-2). The aid figures in 4.1 screen 3 carry real kecamatan names without the "Angka contoh" note that Kelas 5 uses.
- **Context Sufficiency:** `[Interpretation]` the cases (a table without units, an unclear template column, a rushed release in June) are believable office situations.

## 5. Learning Continuity & Progression Analysis
- **Sequence & Dependency Map:** `[Interpretation]` who (4.1), when (4.2), which data (4.3), written down (4.4) is a sound order.
- **Prerequisite Handling & Scaffolding:** `[Observed]` "Walidata Pendukung" first appears in the scenario of the question that uses it (E1 `b-4-3-mobile/journey.log`, screen 4). `[Observed]` metadata is used in 4.1 but taught in Kelas 6.
- **Reinforcement & Reuse (Dataku):**
  - `[Observed]` the promise "akan dipakai kembali pada langkah berikutnya" holds: name and producer reach 4.4, 5.3 and 6.3, the name reaches 8.1, and Pustaka shows the card (E2 `a45-dataku-desktop/journey.log`; E2 `a45-gaming-desktop/03-pustaka-dataku.png`).
  - `[Observed]` it is not protected: opening 4.3 again and tapping a sector erases it (K4-5).
  - `[Observed]` 5.1, 5.2, 5.4 and the first screens of 7.1 and 7.4 use fixed examples, not Dataku.

## 6. Feedback & Assessment Evaluation
- **Error Handling & Misconception Diagnosis:** `[Observed]` every wrong option has its own message, for example "Itu tugas dan fungsi Dinas PUPR, jadi masuk ke Daftar Data PUPR, bukan Dinkes." This is a real strength.
- **Assessment Validity & Gaming Resistance:** `[Observed]` the same dock also shows the explanation of the right answer after the first mistake, in all 4 Langkah (K4-1). Wrong options are locked, so a choice question with four options ends after at most three mistakes.
- **Productive Struggle Calibration:** `[Interpretation]` too short. The diagnostic message alone would leave something to think about; the explanation box removes it.

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Targeted Knowledge & Skills:** practised: three roles, four periods, own duty versus another OPD's, choosing an update frequency. Only mentioned: Forum Satu Data, data prioritas, Jadwal Rilis.
- **Retention & Self-Explanation:** `[Observed]` all checks are recognition. The Dataku row is the only production task and it is prefilled.
- **Application & Transfer Readiness:** `[Interpretation]` near transfer exists in 4.1 screen 4 and 4.4 screen 4. Neither uses the learner's own dataset or a new month.

## 8. Educational Usefulness, Visual Communication & Overall Coherence
- **Educational Usefulness:** `[Interpretation]` high relevance. Knowing that incomplete data comes back, and that an unclear definition is reported and not changed quietly, is directly useful.
- **Visual Communication & Usability:** `[Observed]` on desktop every question starts in view (E2 `a45-e41-desktop`, `a45-e44-desktop`). `[Observed]` on mobile 12 of 12 later screens open with the question partly or fully hidden (K4-6), and the timeline shows only October to March at first (E1 `b-4-2-mobile/01-s1-land.png`).
- **Constructive Alignment:** `[Interpretation]` goal and content agree for "who". They come apart for "when" (K4-3) and for "fill in one row" (K4-4).

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 3 | 1 | `[Observed]` matching, timeline, sorting, form. `[Interpretation]` they fit the knowledge, but the form does little work |
| 2 | Contextual Understanding | 2 | N/A | `[Observed]` duties match Module 1; template flow missing, calendar scope widened (K4-2, K4-3) |
| 3 | Interaction Design | 2 | 1 | `[Observed]` first screens unlock by opening everything; the row completes with one tap |
| 4 | Cognitive Engagement | 2 | 1 | `[Observed]` 4.1 and 4.2 matching finished by following feedback text only |
| 5 | Learning Continuity & Progression | 3 | 1 | `[Observed]` Dataku carries over; it can be erased by a tap (K4-5) |
| 6 | Feedback & Assessment | 2 | 1 | `[Observed]` specific messages, cancelled by the answer in the explanation (K4-1) |
| 7 | Knowledge Acquisition & Retention | 2 | 1 | `[Observed]` recognition only, clear summaries |
| 8 | Knowledge Application & Transfer | 2 | 1 | `[Observed]` two near-transfer cases; own dataset is never questioned |
| 9 | Educational Usefulness | 3 | N/A | `[Interpretation]` relevant to yearly duties; no workplace data |
| 10 | Visual Communication & Usability | 2 | 2 | `[Observed]` clear on desktop; hidden questions and cut tables on mobile |
| 11 | Overall Learning Coherence | 2 | 1 | `[Interpretation]` good spine, weak proof |

- Dimensions 2 and 9 have no outcome score: nothing in the app measures them.
- Outcome scores stay at 1 where every check can be passed by elimination or by reading the answer.
- **Overall: potential 2, outcome 1.**

## 10. Critical Findings with Evidence
- **Key Strengths:**
  - `[Observed]` option-specific wrong messages in all choice questions (E2 `a45-gaming-desktop/journey.log`, "FIRST WRONG" lines).
  - `[Observed]` 4.1 screen 4 turns a passive habit (fill in anyway) into the official duty of giving input, as in Module 1 line 481.
  - `[Interpretation]` the bridge file from PUPR is a well-chosen counterexample: it is good data and still does not belong.
  - `[Observed]` Dataku really returns in later Kelas and in Pustaka.
- **Structural Weaknesses & Failure Modes:** answers handed over after one mistake; a personal row that accepts anything; a calendar that does not fit the learner's own schedule; personal work lost without warning.
- **Cross-Dimension Inconsistencies:** `[Observed]` 4.4 screen 4 marks a schedule wrong when it does not fit the activity, while screen 2 of the same Langkah calls "kalau sempat saja" "Lengkap".

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
None. `[Interpretation]` no screen teaches a false role or duty, and no screen blocks learning.

### P1 - High-Impact Improvements
- **K4-1 / A first mistake gives the answer away (4.1 to 4.4)**
  - **Specific Issue:** `[Observed]` after one wrong answer the dock shows the explanation that belongs to the right answer. 4.1 screen 2: "Walidata menyebarluaskan data dan metadata yang sudah diperiksa" after a wrong role (E1 `b-4-1-mobile/04-s2-wrong.png`). 4.2 screen 2: it names the stage that belongs in the slot just tried (E1 `b-4-2-mobile/03-s2-wrong.png`). The same happens in 4.1 screens 3 and 4, 4.2 screens 3 and 4, 4.3 screens 2 and 4, and 4.4 screens 3 and 4 (E2 `a45-gaming-desktop/journey.log`). Source: `kelas-4-1.ts:240`, `kelas-4-2.ts:295`.
  - **Pedagogical Impact:** the second try tests reading, not knowing. Both matching tasks can be finished without reading the duties.
  - **Conceptual Fix Direction:** after a mistake show only the message for that mistake. Keep the full explanation for the right answer, or for a second mistake as Kelas 5 does.
- **K4-2 / 4.1 leaves out the flow the learner will really meet**
  - **Specific Issue:** `[Observed]` D-35 point 4 and blueprint line 272 say that 4.1 models the flow in which BPS gives Kominfo a template, Kominfo passes it to the OPD, and the OPD fills, checks and returns it. 4.1 screen 1 and its summary start at the OPD and go to Walidata and the portal (E2 `a45-e41-desktop/02-4-1-s1-solved.png`, `11-4-1-summary.png`). A template appears only in the case on screen 4, without saying who sent it.
  - **Pedagogical Impact:** the learner cannot connect the template that arrives on their desk with the roles just learned.
  - **Conceptual Fix Direction:** begin the journey with the incoming template and end with the return to Kominfo; show the portal as what happens after that.
- **K4-3 / The yearly calendar is not connected to data with its own rhythm (4.2 and 4.4)**
  - **Specific Issue:** `[Observed]` 4.2 teaches one collection period, "Feb sampai Jun", as "siklus resmi SDI". 4.4 then lets the learner write "Bulanan" or "Triwulanan" for Dataku and no screen explains how the two fit (E1 `b-4-2-mobile/journey.log`, `b-4-4-mobile/journey.log`). Module 1 lines 625-643 present these months as the timeline for the Daftar Data. Whether Solok Selatan has a local calendar is still an open question in the blueprint (after line 272).
  - **Pedagogical Impact:** `[Interpretation]` a learner with monthly data may conclude that nothing is sent outside February to June. That is the "when" part of the goal of this Kelas.
  - **Conceptual Fix Direction:** say that the calendar plans the list for a year, and that each dataset follows its own schedule inside it. Let the learner place Dataku on the calendar.
- **K4-4 / The Daftar Data row accepts anything (4.4 screen 2)**
  - **Specific Issue:** `[Observed]` name and producer are already filled in, so one tap completes the row. A tourism dataset with Dinas PUPR as producer and the schedule "kalau sempat saja" shows a green "Lengkap" and is printed in the summary (E2 `a45-dataku-desktop/03-44-careless.png`, `04-44-summary.png`). 4.3 offers six sectors only and sets the producer and the unit from the sector; the producer can be edited in 4.4, the unit "km" stays (E2 `a45-dataku-desktop/01-43-renamed.png`, `06-53-s2-land.png`). Rule: `kelas-4-4.ts:223`.
  - **Pedagogical Impact:** the only task on the learner's own data gives approval without judgement, and an OPD outside the six sectors is led to a wrong owner.
  - **Conceptual Fix Direction:** ask the learner to justify the schedule against how the data is made, limit it to real frequencies, and start the producer from the learner's own OPD.
- **K4-5 / Opening 4.3 again erases Dataku without warning**
  - **Specific Issue:** `[Observed]` tapping the same sector again resets the typed name and the schedule. Tapping another sector also clears the five Standar Data fields, and tapping back does not restore them (E2 `a45-dataku-desktop/journey.log`, the four "4-3 revisited" lines). Pustaka invites this with "Ubah Daftar Data", which opens Kelas 4. Source: `kelas-4-3.ts:299`.
  - **Pedagogical Impact:** the thread from Kelas 4 to 8 is the learner's job aid. Reviewing a lesson should not destroy it.
  - **Conceptual Fix Direction:** treat a repeat visit as a review: show the current Dataku and ask before replacing it.

### P2 - Refinements
- **K4-6 / Hidden questions on mobile:** `[Observed]` screens 2 to 4 of every Langkah open with the question above the visible area, up to 225 px in 4.4 screen 2 (E1 journey logs, `promptTop`; confirmed in E2 `a45-e41-mobile`, `a45-e44-mobile`). Learners meet options before the question. Start each screen at its question.
- **K4-7 / Easy options in 4.3:** `[Observed]` screen 2 offers one health dataset beside a duty-roster memo, a road dataset "yang dirawat PUPR" and a chat note. The word "kesehatan" is enough. Use a second health file that is not planned data.
- **K4-8 / "Atribut minimal" in 4.4:** `[Observed]` three columns are called the minimum, while Module 1 lines 605 and 661 list more. Say that these are the three the learner fills in first.
- **K4-9 / An arguable wrong option in 4.4 screen 3:** `[Observed]` "Walidata harus menebak sendiri frekuensi pembaruannya" is marked wrong because Walidata "tidak boleh menebak" (`kelas-4-4.ts:135`). As a description of what goes wrong in practice it is defensible. Reword it.
- **K4-10 / The November case in 4.2 avoids its own problem:** `[Observed]` the leader asks for figures on the portal this week, but the question only asks which stage it is (E1 `b-4-2-mobile/06-s3-right.png`). Ask what the agent should answer.
- **K4-11 / Cut-off tables on mobile:** `[Observed]` in 4.4 screen 1 the "Jadwal" column is cut (E1 `b-4-4-mobile/01-s1-land.png`), although it is the column the Langkah is about.
- **K4-12 / Reload and storage:** `[Observed]` a reload clears solved answers in 4.1 to 4.3. Dataku sits in the browser under one key without an account (`dataku-store.ts:47`, read from code), so another device has none and two people on one browser would share it. Tell the learner, or keep it with the account.

## 12. Overall Learning Effectiveness Conclusion
- **Overall Educational Value Verdict:** `[Interpretation]` 4.1 teaches roles reasonably well and 4.3 makes "our data, not theirs" clear. 4.2 teaches the order of stages but not how it applies to the learner's data. 4.4 lets the learner finish without a decision. All four can be completed without understanding, because one mistake reveals the answer. Potential 2, proven outcome 1.
- **Evaluation Confidence Level:** Moderate for behaviour and content (both viewports, live). Low for real learning.
- **Anti-Bias Self-Check:** no points were given for the icons, animation or number of taps, and none were taken for using choice questions as such.
- **What Requires Real-Learner Verification:** Can an agent say a week later who checks and who publishes? What do they answer for a monthly dataset in August? Do agents from an OPD outside the six sectors correct the producer?
