# R-09 learning review: Kelas 7, Cek Sebelum Kirim (Langkah 7.1 to 7.4)

Date: 2026-12-23. App build: commit `7681724`. Evidence folders (local, ignored by git):
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (journeys `b-7-1-mobile` to `b-7-4-mobile`)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (journeys `a67-e7a` and `a67-e7b`, desktop and mobile: Kembali, reload, Ulangi; `a67-wrong-desktop`: first and second wrong answers; `a67-form-desktop`: Dataku through 7.1 to 7.4, Pustaka; `a67-clip-mobile`: wide tables)

"Read from code" marks a point that was not seen in the browser. Domain files are in `src/domain/learning/`, modules in `docs/kurikulum/`.

## 1. Overview of the Learning Experience
- **Object / Scope Reviewed:** routes `/belajar/kelas-7/langkah-1` to `langkah-4`, 16 question screens (4 each) and 4 summaries, in Microsoft Edge at 1440x900 and 390x844; also the "Dataku OPD" tab in `/pustaka`, which shows the result of this Kelas.
- **Evaluation Mode:** Mode A (Live Interactive). Code was read for rules and data.
- **Identified Learning Goals:** `[Observed]` `docs/curriculum-blueprint.md:193-202`: "the agent checks Dataku for plausibility, completeness, privacy and format." 7.1 akurasi and validasi, 7.2 kelengkapan, 7.3 kerahasiaan, 7.4 format terbuka and interoperabilitas.
- **Target Audience & Context:** `[Observed]` OPD data managers, per the blueprint. `[Unverified Assumption]` that real learners match its description.
- **Observation Limits:** no real learners, no delayed recall, no judgement of motion. All input was taps.

## 2. Learning Methodology & Mechanics Identification
- **Observed Paradigm(s):** `[Observed]` find a problem in a table, decide what to do, then a new case, then the named concept.
- **Core Mechanics Inventory:**

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 7.1 | Find the jump, choose the next step, a real jump with evidence, name the check | Error spotting, judgement | Procedure and judgement |
| 7.2 | Find empty kecamatan, read a wrong total, decide before a deadline, a new case with 130 SD | Error spotting, judgement | Judgement |
| 7.3 | Remove identifying columns, explain a cell of one, widen a cell, choose a package | Selection, manipulable, choice | Concept and judgement |
| 7.4 | Run three files through a reader, judge a colleague's proposal, pack two files, name the principle | Comparison, choice, selection | Concept |

- **Fit-for-Purpose Assessment:** `[Interpretation]` good. These are real decisions of a data manager, and in 7.3 and 7.4 the learner sees the effect of the action. The weak point is difficulty: the errors to be found stand out by themselves.

## 3. Interaction Quality & Cognitive Engagement Analysis
- **Navigational/Mechanical vs. Cognitive/Meaningful Actions:**

| Langkah | Mostly mechanical | Really cognitive |
|---|---|---|
| 7.1 | Screen 1: the only four-digit number; screen 4: the only option about checking figures | Screens 2 and 3: confirm first; keep a high figure that has evidence |
| 7.2 | Screen 1: tap the two cells with a dash | Screens 2 and 3: how a reader sees the total; blank against 0 |
| 7.3 | Screen 3: one tap on "Kecamatan" solves it | Screens 2 and 4: indirect identification; initials are not enough |
| 7.4 | Screen 1: tap the files; screen 3: tap the table files | Screen 2: answer a colleague who trusts a signed scan |

- **Lowest-Effort Passing Path:**
  - 7.1: `[Observed]` two taps solved screen 1 for the bot (E1 `b-7-1-mobile/journey.log`). Every other kecamatan changes by less than 10%, the target by +909,2%.
  - 7.2: `[Observed]` the right option on screens 2 to 4 is number 2, 3 and 4 of the list. On screen 4 it is also the longest and most careful one.
  - 7.3: `[Observed]` from the start position one tap on "Kecamatan" gives 11 orang and "Aman untuk terbit" (E2 `a67-e7b-desktop/journey.log`, "7-3 s3 solved").
  - 7.4: `[Observed]` 5 taps for the screen 3 tray, by trying the files in order (E1 `b-7-4-mobile/journey.log`, STATS).
- **Cognitive Load Profile:** `[Interpretation]` intrinsic load is right for the audience. On mobile, extraneous load is high in 7.2, where long tables and long options push the question out of view (K7-5). Germane load is highest in 7.1 screen 3 and 7.2 screen 3.
- **Probing Summary (all live):**
  - Happy path: passed in all four Langkah on both viewports (E2 `a67-e7a-*`, `a67-e7b-*`).
  - Misconception: first and second wrong answer on every choice question (E2 `a67-wrong-desktop/journey.log`).
  - Brute force: E1 bot runs.
  - Edge cases: `[Observed]` Kembali keeps solved answers and Ulangi starts clean. A reload keeps the screen but clears all answers, so Kembali then shows unsolved screens.
  - Dataku: with a learner-named Dataku and with none (section 5).
  - Transfer: section 7.

## 4. Context & Content Accuracy Analysis
- **Accuracy & Internal Consistency:** `[Observed]` the arithmetic is right: 215 + 118 + 104 + 186 + 132 = 755, plus 148 = 903; 124 of 130 = 95,4%; the CSV total is 620; 325 to 3.280 is +909,2%.
- **Claims checked against the modules:**

| Claim in the app | Source | Result |
|---|---|---|
| 7.1: confirm an unexplained jump with the source first | `modul-02-kualitas-data.md:613-641`, gate "Kewajaran Data", corrective action "konfirmasi" | Supported |
| 7.1: a revision needs evidence and a stated reason | `modul-02-kualitas-data.md:781` | Supported |
| 7.1: "Akurasi berarti data menggambarkan fenomena nyata" | `modul-02-kualitas-data.md:225` | Supported |
| 7.1: changes of -6,4% to +8,3% are "masih dalam rentang wajar" | None found. The modules give no limit | No source; see K7-3 |
| 7.2: record coverage and follow up | `modul-02-kualitas-data.md:575-583` and `modul-03-proses-bisnis-statistik.md:1200` treat response rate as something to check | Supported in spirit; the exact rule "biarkan kosong, beri catatan cakupan" has no module text |
| 7.3: data is confidential if a unit can be identified "secara tidak langsung" | `modul-04-kelembagaan.md:299` | Supported, nearly word for word |
| 7.3: "Batas aman: 10 orang" | None. `modul-03-proses-bisnis-statistik.md:1226-1228` describes disclosure control without a number | No source; see K7-2 |
| 7.4: store data "dalam format terbuka" that systems can read | `modul-01-satu-data-indonesia.md:413-417` | Supported |
| 7.4: CSV and XLSX are the open formats | Modul 1 names no format. `modul-02-kualitas-data.md:839` lists "xlsx, csv, html" as formats for users, without calling them open | Partly supported |
| 7.4: a signed PDF belongs with the data as a cover letter | None found | Reasonable office practice, no source |

- **Contradiction in 7.3:** `[Observed]` screen 2 shows 24 orang aged 60-69 in Nagari Lubuk Gadang. Screen 3 shows 5 orang for "Nagari Lubuk Gadang, Usia 60 tahun ke atas" (E1 `b-7-3-mobile/04-s2-land.png`; E2 `a67-wrong-desktop/journey.log`, "7-3 s3 60+ tahun"). The second group contains the first, so 5 is impossible unless the screen counts only "Kondisi Langka", which it does not say.
- **Dimensions:** `[Observed]` the modules list six quality dimensions: relevansi, akurasi, aktualitas and tepat waktu, koherensi and keterbandingan, aksesibilitas, interpretabilitas (`modul-02-kualitas-data.md:219-241`). Pustaka calls Akurasi, Kelengkapan, Kerahasiaan and Format Terbuka "4/4 dimensi". Only the first is on that list.
- **Assumptions & Scope Boundaries:** `[Observed]` example data is marked on most screens with a table ("Angka contoh", "Data contoh fiktif"), but not on the longsor case of 7.1 screen 3. The limit of 10 is not marked as an example.
- **Context Sufficiency:** `[Interpretation]` strong. The Posyandu jump, the late kecamatan and the colleague who wants to send a scan are recognizable.

## 5. Learning Continuity & Progression Analysis
- **Sequence & Dependency Map:** `[Interpretation]` four checks in a sensible order that end in one package, continued in 8.1. The checks do not build on each other.
- **Prerequisite Handling & Scaffolding:** `[Observed]` 7.3 screen 2 follows directly from screen 1: names and NIK are gone, and one person can still be recognized. This is the best step in the Kelas.
- **Reinforcement & Reuse of Dataku:**
  - `[Observed]` the name of Dataku appears once in Kelas 7, in the text of 7.1 screen 4. No screen of 7.2, 7.3 or 7.4 shows it (E2 `a67-form-desktop/journey.log`, "shows Dataku name: false", 12 lines). In 7.4 a file is called `dataku_2026.csv` for everybody.
  - `[Observed]` in 7.1 screen 4 the name is dropped into a fixed sentence. With "Daftar Nama dan NIK Penerima Bantuan" it reads "angka salah satu kecamatan turun 95 persen" and says nothing about the personal data (E2 `a67-form-desktop/10-71-s4-personal.png`).
  - `[Observed]` without a stored Dataku, 7.1 screen 4 shows the balita data of Dinas Kesehatan (E1 `b-7-1-mobile/10-s4-land.png`). There it reads as an ordinary example, so it does little harm.
  - `[Observed]` finishing the Langkah marks Dataku as checked. See K7-1.

## 6. Feedback & Assessment Evaluation
- **Error Handling & Misconception Diagnosis:** `[Observed]` the explanations are specific to each wrong option in 7.1, 7.2 and 7.4, for example "Angka 0 berarti tidak ada keluarga penerima di wilayah itu, bukan laporan yang belum masuk" (`kelas-7-2.ts`, `S3_QUESTION`). The learner does not get them on the first mistake: only "Belum tepat.", without a "Kenapa?" button. From the second mistake the button appears, closed (E2 `a67-wrong-desktop/journey.log`). Two screens do better: 7.3 screen 1 opens the reason at once, and 7.1 screen 1 puts the percentage in the label.
- **Assessment Validity & Gaming Resistance:** `[Observed]` in the ten choice questions of this Kelas the first option is never right. `[Interpretation]` retries are free, so every question can be solved by elimination. Many wrong options are not plausible: "Penggantian format berkas menjadi tampilan presentasi" (7.1), "belum memakai koma desimal" (7.3), "Pengumpulan Data Berulang" as an official principle (7.4).
- **Productive Struggle Calibration:** `[Interpretation]` calm and without penalty. In 7.3 screens 2 and 4 all wrong options share one hint, which on screen 2 nearly states the answer.

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Targeted Knowledge & Skills:** practised: confirm before correcting, blank is not zero, state the coverage, remove names and NIK, recognize a cell of one, send a table that a system can read. Not practised: running any of these checks on one's own data, or judging a borderline case.
- **Retention & Self-Explanation Opportunities:** `[Interpretation]` one short rule per summary, easy to remember. No later screen in this Kelas asks for an earlier check, although all four apply to every file.
- **Application & Transfer Readiness:** `[Observed]` 7.2 goes from 7 kecamatan to 130 SD, 7.3 from bantuan sosial to beasiswa. 7.1 screen 3 reverses the rule of screen 2 (a jump that is true). `[Interpretation]` mental check: "Your file shows +35% in one kecamatan, one empty cell and a cell of 4 people. What do you do before you send it?" The learner has a good answer for the empty cell, no way to judge +35%, and for the cell of 4 a rule with an unsourced limit.

## 8. Educational Usefulness, Visual Communication & Overall Coherence
- **Educational Usefulness (Learning ROI):** `[Interpretation]` high. These four mistakes really happen, and each is handled in about four screens.
- **Visual Communication & Usability Impact on Learning:** `[Observed]` 7.1 draws the jump as a line above six flat lines. 7.3 screen 3 ties the count to a bar and dots. 7.4 shows "0 baris terbaca" beside a readable table with a total. `[Observed]` on mobile the 7.1 chart is below the dock when "Tepat!" appears (E1 `b-7-1-mobile/03-s1-right.png`), and three tables are wider than the screen but can be scrolled (E2 `a67-clip-mobile/journey.log`).
- **Constructive Alignment (Overall Coherence):** `[Interpretation]` content, mechanic and summary agree within each Langkah. The goal of the Kelas speaks about Dataku, and there the chain is broken: nothing of Dataku is checked, yet it is reported as checked.

| Langkah | Potential | Outcome | In one line |
|---|---|---|---|
| 7.1 Wajar atau tidak | 2 | 1 | The right habit, trained only on an unmissable error |
| 7.2 Ada yang hilang | 3 | 2 | The strongest Langkah: blank, zero, old value and hidden row are kept apart |
| 7.3 Nama dan NIK tidak ikut terbit | 2 | 1 | Good idea of indirect identification, unsourced limit and conflicting numbers |
| 7.4 Format yang bisa dipakai | 2 | 1 | Clear demonstration, easy checks |

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 3 | 2 | `[Interpretation]` error spotting plus a decision fits the work |
| 2 | Contextual Understanding | 2 | 2 | `[Observed]` most rules match the modules; limit of 10 and 24 against 5 do not hold |
| 3 | Interaction Design | 2 | 1 | `[Observed]` 7.3 and 7.4 show effects; 7.3 screen 3 is solved by one tap |
| 4 | Cognitive Engagement | 2 | 1 | `[Interpretation]` real decisions beside obvious targets and weak wrong options |
| 5 | Learning Continuity & Progression | 2 | 1 | `[Observed]` Dataku appears on 1 of 16 screens |
| 6 | Feedback & Assessment | 2 | 1 | `[Observed]` specific texts, but none after the first miss; free elimination |
| 7 | Knowledge Acquisition & Retention | 2 | 1 | `[Interpretation]` clear rules, recognition only |
| 8 | Knowledge Application & Transfer | 2 | 1 | `[Observed]` new sectors in 7.2 and 7.3, no borderline case, no own data |
| 9 | Educational Usefulness | 3 | 2 | `[Interpretation]` frequent, costly mistakes, short path |
| 10 | Visual Communication & Usability | 3 | 2 | `[Observed]` visuals explain; on mobile the question of 7.2 is off-screen |
| 11 | Overall Learning Coherence | 2 | 1 | `[Interpretation]` each Langkah is coherent; the goal for Dataku is not met |

Overall: potential 2, outcome 1. No learner data exists, so no outcome score exceeds what the built-in checks show.

## 10. Critical Findings with Evidence
- **Key Strengths:**
  - `[Observed]` 7.1 follows "confirm the jump" with a jump that is true and must be kept with its evidence. `[Interpretation]` this prevents the rule "high means wrong".
  - `[Observed]` 7.2 offers the four real temptations before a deadline (fill 0, copy last year, delete the row, or leave blank with a note) and explains the harm of each.
  - `[Observed]` 7.3 shows that deleting name and NIK is not enough, in line with Modul 4.
- **Structural Weaknesses & Failure Modes:** a recorded check that did not happen (K7-1); a safety limit without a source (K7-2); detection without a borderline case (K7-3).
- **Cross-Dimension Inconsistencies:** `[Observed]` 7.3 teaches that NIK must not be published. In the same run a Dataku named "Daftar Nama dan NIK Penerima Bantuan", with access "Ya", ends with Kerahasiaan listed as checked.

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
None. The exercises teach correct habits and no answer key was found to be wrong. K7-1 comes closest: it makes a false statement about the learner's data, but it does not break an exercise. It becomes more serious together with K6-1 in `kelas-6.md`.

### P1 - High-Impact Improvements
- **K7-1 / 7.1 to 7.4 and Pustaka: Dataku is recorded as checked without being checked**
  - **Specific Issue:** `[Observed]` the learner works on Posyandu, bantuan pangan, beasiswa and sample files. Then Pustaka, tab "Dataku OPD", shows for their own dataset "Cek Kualitas Pra-Kirim: Akurasi, Kelengkapan, Kerahasiaan, Format Terbuka (4/4 dimensi diperiksa)". This also happened for "Daftar Nama dan NIK Penerima Bantuan" with "Akses Umum: Ya" (E2 `a67-form-desktop/12-pustaka-after-74.png`, log line "PUSTAKA after 7.4"; text in `src/components/home/pustaka-view.tsx:345`).
  - **Pedagogical Impact:** `[Interpretation]` the goal is that the agent checks Dataku. The learner never does this, and is told that it is done. Completion is presented as a quality statement about real office data.
  - **Conceptual Fix Direction:** end each Langkah with one question about the learner's own file, such as "Kecamatan mana yang belum masuk?" or "Adakah kolom nama atau NIK?", and record that answer. Until then, say that the check was learned, not that the data was checked.
- **K7-2 / 7.3 screen 3: "Batas aman: 10 orang" has no source, and the example contradicts itself**
  - **Specific Issue:** `[Observed]` the bar carries a fixed mark "Batas aman: 10 orang", and 11 orang becomes "Aman untuk terbit" (E2 `a67-wrong-desktop/12-73-s3-80-kec.png`; `kelas-7-3.ts:4`). No such number is in the modules (section 4), and the screen does not call it an example. `[Observed]` the prompt says "setiap sel", but only one cell is shown. `[Observed]` screen 2 gives 24 orang and screen 3 gives 5 for overlapping groups in the same nagari (section 4).
  - **Pedagogical Impact:** `[Interpretation]` a number on a bar is what learners remember. They may take 10 as an official limit and publish a table in which other cells are still small, or a sensitive group of 11.
  - **Conceptual Fix Direction:** present the limit as an example and say who sets it (the rule of the OPD or guidance from the Pembina Data). Show a small table in which every cell must be safe, and make the numbers of screens 2 and 3 agree.
- **K7-3 / 7.1 screens 1 and 4: the jump cannot be missed, and "wajar" is never explained**
  - **Specific Issue:** `[Observed]` one kecamatan rises by 909,2%, all others change by -6,4% to +8,3% (E2 `a67-e7a-desktop/02-7-1-s1-solved.png`; feedback in `a67-wrong-desktop/journey.log`). The app calls the others "masih dalam rentang wajar" without saying how one knows. Screen 4, the case about Dataku, asks for a name, and "Validasi Akurasi" is the only option about checking figures (E1 `b-7-1-mobile/10-s4-land.png`).
  - **Pedagogical Impact:** `[Interpretation]` the learner practises spotting a long number, not comparing with last year. In real files the doubtful changes are +30% or a small kecamatan that doubles from 3 to 6.
  - **Conceptual Fix Direction:** add a second, less obvious change, and let the learner decide between "wajar", "tanyakan" and "ada buktinya". Say plainly that the modules give no fixed limit and that an unexplained change is the signal. Let screen 4 ask what to do with Dataku.
- **K7-4 / All Langkah: the reason is missing when it is needed most**
  - **Specific Issue:** `[Observed]` after a first wrong answer the learner sees only "Belum tepat." and "Coba lagi", with no way to open a reason. After a right answer the reason is closed (E2 `a67-wrong-desktop/journey.log`; rule in `kelas-7-1.ts:290`, `kelas-7-2.ts:293`, `kelas-7-4.ts:218`). Exceptions are named in section 6.
  - **Pedagogical Impact:** `[Interpretation]` the best teaching text of this Kelas is the harm behind each wrong option. A learner who misses once and then guesses right may never see it.
  - **Conceptual Fix Direction:** show the consequence of the chosen option on the first miss without naming the right one, and open the reason after a right answer.
- **K7-5 / 7.2 screens 3 and 4 on mobile: the question and its data are out of view**
  - **Specific Issue:** `[Observed]` screen 3 opens with the question 281 px above the top and screen 4 with it 342 px above. On screen 4 the learner sees one table row and four options, without the question or "124 dari 130" (E1 `b-7-2-mobile/07-s3-land.png`, `10-s4-land.png`, `promptTop` in the log; repeated in E2 `a67-e7a-mobile`). On desktop screen 4 opens 81 px and screen 3 35 px too low (E2 `a67-e7a-desktop/journey.log`).
  - **Pedagogical Impact:** `[Interpretation]` the options can be judged by tone alone, so the new case of the strongest Langkah is easily answered without reading it.
  - **Conceptual Fix Direction:** a new screen starts at its question.

### P2 - Refinements
- **K7-6 / 7.4: interoperability is reduced to the file type**
  - **Specific Issue:** `[Observed]` Modul 1 gives two conditions: consistent form, structure and meaning, and an open format (`modul-01-satu-data-indonesia.md:413-417`). The first appears only inside a "Kenapa?" text on screen 4. The summary speaks about CSV and XLSX only.
  - **Pedagogical Impact:** `[Interpretation]` the learner may think any CSV can be combined, although 5.4 showed that codes must agree.
  - **Conceptual Fix Direction:** add one CSV that a machine reads but cannot combine, because its names or columns differ.
- **K7-7 / 7.4 screen 3 and the word "PDF"**
  - **Specific Issue:** `[Observed]` the tray is solved by file type; `dataku_2026.csv` has nothing of the learner's Dataku. Only scanned PDF is tested, and a PDF exported from Excel is not mentioned.
  - **Pedagogical Impact:** `[Interpretation]` little is decided, and a common question at work stays open.
  - **Conceptual Fix Direction:** use the learner's Dataku name, and include one borderline file.
- **K7-8 / 7.2 screen 1 and repetition**
  - **Specific Issue:** `[Observed]` the empty cells show a dash beside five numbers. Screens 3 and 4 offer the same four choices with other words.
  - **Pedagogical Impact:** `[Interpretation]` the first task needs no check against a list of kecamatan, and screen 4 is a repeat more than a transfer.
  - **Conceptual Fix Direction:** leave the missing kecamatan out of the table, so that the learner must compare with the full list; that is how a gap looks in a real file.
- **K7-9 / Terms and form of address**
  - **Specific Issue:** `[Observed]` Pustaka calls the four checks "dimensi" (section 4). 7.4 says "rekan Anda" and "Anda telah menguji", while the rest uses "kamu" (E1 `b-7-4-mobile/02-s2-land.png`, `11-summary.png`).
  - **Pedagogical Impact:** `[Interpretation]` small, but the word "dimensi" will clash with the six dimensions in Modul 2.
  - **Conceptual Fix Direction:** call them "pemeriksaan", and use one form of address.
- **K7-10 / Position of the right option**
  - **Specific Issue:** `[Observed]` the first option is never right in the ten choice questions, and in 7.2 screen 4, 7.3 screen 4 and 7.4 screen 2 the right option is clearly the most detailed.
  - **Pedagogical Impact:** `[Interpretation]` a pattern that replaces reading.
  - **Conceptual Fix Direction:** vary the position and keep the options equally long.

## 12. Overall Learning Effectiveness Conclusion
- **Overall Educational Value Verdict:** `[Interpretation]` Kelas 7 teaches useful habits with realistic cases, and 7.2 is a good example of a judgement task. A learner can finish without reading much, because the errors stand out and elimination is free. The stated goal, checking Dataku, is not reached, and the app reports the opposite. Designed potential is moderate to good; proven outcome is low to moderate.
- **Evaluation Confidence Level:** Moderate for behaviour and content (both viewports, all screens, each rule checked against the modules); low for real learning.
- **Anti-Bias Self-Check:** choice questions were not marked down for being choice questions, and the visuals were credited only where they explain something.
- **What Requires Real-Learner Verification:** can learners judge a change of +30% in their own file; do they remember 10 as an official limit; do they leave a cell blank with a note under real deadline pressure; what do they think "4/4 dimensi diperiksa" says about their data.
