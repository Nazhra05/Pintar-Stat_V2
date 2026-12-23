# R-09 learning review: Kelas 6, Surat untuk Penggantimu (Langkah 6.1 to 6.3)

Date: 2026-12-23. App build: commit `7681724`. Evidence folders (local, ignored by git):
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (journeys `b-6-1-mobile` to `b-6-3-mobile`)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (journeys `a67-e6`, desktop and mobile: Kembali, reload, Ulangi; `a67-wrong-desktop`: first and second wrong answers; `a67-form-desktop`: the 6.3 form with bad and with personal data)

"Read from code" marks a point that was not seen in the browser. Domain files are in `src/domain/learning/`, modules in `docs/kurikulum/`.

## 1. Overview of the Learning Experience
- **Object / Scope Reviewed:** routes `/belajar/kelas-6/langkah-1` to `langkah-3`, 11 question screens (4, 4, 3) and 3 summaries, in Microsoft Edge at 1440x900 and 390x844.
- **Evaluation Mode:** Mode A (Live Interactive). Code was read for option rules and data.
- **Identified Learning Goals:** `[Observed]` `docs/curriculum-blueprint.md:183-191`: "the agent can write basic metadata for Dataku." 6.1 why metadata matters when staff rotate; 6.2 the three kinds of metadata; 6.3 write the metadata variabel of the learner's own dataset.
- **Target Audience & Context:** `[Observed]` OPD data managers, per the blueprint. `[Unverified Assumption]` that real learners match its description.
- **Observation Limits:** no real learners, no delayed recall, no judgement of motion. Input was taps and typing, no dragging.

## 2. Learning Methodology & Mechanics Identification
- **Observed Paradigm(s):** `[Observed]` a problem first (a table nobody can read), then sorting, then a form about the learner's own dataset, each with free retries and a named concept at the end.
- **Core Mechanics Inventory:**

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 6.1 | Open 3 question marks, name the risk, attach 3 of 4 notes, name the term | Exploration, choice, selection | Reason and term |
| 6.2 | Open 3 layers, sort 6 questions into 3 slots, 2 cases | Classification, choice | Concept discrimination |
| 6.3 | One reason question, a 5-field form, one access case | Choice, construction | Procedure and judgement |

- **Fit-for-Purpose Assessment:** `[Interpretation]` each mechanic fits its goal on paper. The bare table in 6.1 makes the need for metadata visible, and a form is the right way to practise writing metadata. The form fails because it does not judge what is written (section 6).

## 3. Interaction Quality & Cognitive Engagement Analysis
- **Navigational/Mechanical vs. Cognitive/Meaningful Actions:**

| Langkah | Mostly mechanical | Really cognitive |
|---|---|---|
| 6.1 | Screen 1: every tap on a question mark returns "Tepat!"; screen 3: three of the four notes are right and repeat the slot names | Screen 2, if the learner thinks as the reader |
| 6.2 | Screen 1: open three layers | Screen 2: six questions into three kinds |
| 6.3 | Filling any value on screen 2 | Screen 3: the access decision; screen 2 could be |

- **Lowest-Effort Passing Path:**
  - 6.1: `[Observed]` tap 3 marks, try options from the top, tap all four notes. The bot finished with 4 wrong answers and without reading (E1 `b-6-1-mobile/journey.log`, STATS).
  - 6.2: `[Interpretation]` word matching is enough: the slot "Metadata Variabel" says "aturan isian, dan pertanyaan satu kolom data" and its two questions contain "aturan validasi agar isian kolom" and "Kalimat pertanyaan" (`kelas-6-2.ts`, `METADATA_KINDS`, `SORT_QUESTIONS`).
  - 6.3: `[Observed]` any name of 4 characters, any chip in each row and "Ya" give "Tepat!" (E2 `a67-form-desktop/02-63-nonsense-A-top.png`).
- **Cognitive Load Profile:** `[Interpretation]` intrinsic load is moderate. On mobile, extraneous load comes from questions that open above the visible area (K6-6) and from a preview that is below the form while the text says "di samping". Germane load is lowest where it should be highest, in the form.
- **Probing Summary (all live):**
  - Happy path: passed in all three Langkah on both viewports (E2 `a67-e6-*/journey.log`).
  - Misconception: first and second wrong answers on 6.1 and 6.2, both distractor taps in 6.1 (E2 `a67-wrong-desktop/journey.log`); wrong form contents and a personal-data Dataku in 6.3 (E2 `a67-form-desktop`).
  - Brute force: E1 bot runs.
  - Edge cases: `[Observed]` Kembali keeps solved answers. A reload keeps the screen but clears the answers of all screens in 6.1 and 6.2, so going back shows unsolved screens. In 6.3 the form is kept, because it is stored with Dataku. Ulangi starts clean, but in 6.3 the form opens filled in and only "Periksa" is needed.
  - Transfer: section 7.

## 4. Context & Content Accuracy Analysis
- **Accuracy & Internal Consistency:**
  - `[Observed]` the totals in 6.1 are right: 122 + 52 = 174.
  - `[Observed]` the three kinds and their attributes match `modul-01-satu-data-indonesia.md:385-405` (Tabel 1 to 3), and the reference to PerBPS 5/2020 matches `modul-01-satu-data-indonesia.md:285`.
  - `[Observed]` the reason for Aturan Validasi in 6.3 screen 1 (stop impossible values before processing) matches `modul-03-proses-bisnis-statistik.md:758`.
  - `[Observed]` the access question copies the official attribute "Apakah Variabel dapat Diakses Umum" with the answers "ya" or "tidak" (`modul-03-proses-bisnis-statistik.md:762`).
  - `[Observed]` 6.3 calls five attributes "lengkap" and "struktur baku BPS". The official structure has 12 (`modul-01-satu-data-indonesia.md:399`). See K6-2.
  - `[Observed]` 6.1 screen 3 reports "Kejelasan tabel 3/3" while column B is still unexplained (E2 `a67-e6-desktop/06-6-1-s3-solved.png`). See K6-5.
- **Assumptions & Scope Boundaries:** `[Observed]` example figures are marked ("Angka contoh", "Tabel contoh"). The form assumes that every Dataku is an aggregate per kecamatan, although 4.3 lets the learner type any name.
- **Context Sufficiency:** `[Interpretation]` strong. A colleague who has moved on and left `rekap_2026_final.xlsx` is a situation this audience knows.

## 5. Learning Continuity & Progression Analysis
- **Sequence & Dependency Map:** `[Interpretation]` need (6.1), kinds (6.2), own work (6.3) is a sensible order with rising demand.
- **Prerequisite Handling & Scaffolding:** `[Observed]` 6.3 asks for Tipe Data and Referensi Waktu with fixed chips and no explanation of either; 6.2 names "Tipe data" only as an attribute, and Referensi Waktu appears once, in 6.1.
- **Reinforcement & Reuse of Dataku:**
  - `[Observed]` with a Dataku from 4.3, its name and OPD appear on 6.3 screen 1, in the preview and in the summary (E2 `a67-form-desktop/journey.log`, "6-3 s1 personal", "6-3 summary personal").
  - `[Observed]` nothing from the Standar Data card of 5.3 (konsep, definisi, klasifikasi, satuan) is shown or reused in 6.3.
  - `[Observed]` without a Dataku, 6.3 shows "Jumlah Balita dengan Berat Badan Kurang per Kecamatan" of Dinas Kesehatan and still says "Dataku milikmu" (E2 `a67-form-desktop/01-63-nodata-s1.png`, storage value `null` in the log). See K6-4.

## 6. Feedback & Assessment Evaluation
- **Error Handling & Misconception Diagnosis:** `[Observed]` the first wrong answer gives only "Belum tepat.", with no explanation and no "Kenapa?" button. From the second wrong answer "Kenapa?" appears, closed. After a right answer the reason is also closed (E2 `a67-wrong-desktop/journey.log`, `kenapaButton` and `whyVisibleAtOnce`). The texts themselves are good where they exist: 6.2 explains each wrong slot for what it does contain.
- **Assessment Validity & Gaming Resistance:** `[Observed]` in the 6.3 form the check covers the name format, that every field is filled, and that access is "Ya" (`kelas-6-3.ts:256-318`). Meaning is never checked. In the six single-answer questions of this Kelas the first option is never the right one.
- **Productive Struggle Calibration:** `[Interpretation]` retries are free and calm, but a learner who misses once gets no help until the second miss, and by then few options are left.

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Targeted Knowledge & Skills:** practised: why a bare table is risky, and which kind of metadata answers a question. Only appears to be practised: writing metadata variabel.
- **Retention & Self-Explanation Opportunities:** `[Interpretation]` recognition only. The three kinds are used six times in 6.2 and never again in Kelas 6 except inside the word "variabel".
- **Application & Transfer Readiness:** `[Observed]` 6.1 moves to a PUPR road table, 6.2 to education and social affairs, 6.3 to a table with NIK. `[Interpretation]` mental check: "Your new colleague asks how to fill Tipe Data and Aturan Validasi for `status_bantuan`." After this Kelas the learner knows where it belongs (metadata variabel), but has never been told whether a value they chose was right.

## 8. Educational Usefulness, Visual Communication & Overall Coherence
- **Educational Usefulness (Learning ROI):** `[Interpretation]` 6.1 and 6.2 give a clear reason and a clear map in a few minutes. The product of 6.3 is meant as a job aid, and it can be wrong while the app says it is right.
- **Visual Communication & Usability Impact on Learning:** `[Observed]` the live "Pratinjau Pembaca Baru" shows what a reader would see, and the question marks are replaced as fields are filled. `[Observed]` on mobile the question starts up to 222 px above the top (6.1 screen 3; E1 `b-6-1-mobile/journey.log`).
- **Constructive Alignment (Overall Coherence):** `[Interpretation]` goal, content and mechanic agree. The chain breaks at the assessment of 6.3, which is the screen that carries the chapter goal.

| Langkah | Potential | Outcome | In one line |
|---|---|---|---|
| 6.1 Tabel tanpa keterangan | 2 | 1 | A convincing problem, answered by easy recognition |
| 6.2 Tiga jenis keterangan | 2 | 1 | Correct and clear, solvable by matching words |
| 6.3 Metadata variabel Dataku | 2 | 0 | The right task, with a check that confirms wrong work |

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 3 | 1 | `[Interpretation]` problem, classification and form fit the goal; the form proves nothing |
| 2 | Contextual Understanding | 2 | 2 | `[Observed]` kinds and attributes match Modul 1; 5 of 12 attributes called complete |
| 3 | Interaction Design | 2 | 1 | `[Observed]` form choices change the preview but never the verdict |
| 4 | Cognitive Engagement | 2 | 1 | `[Interpretation]` the prompts contain the words of the answers |
| 5 | Learning Continuity & Progression | 2 | 1 | `[Observed]` Dataku name is reused; the 5.3 card is not |
| 6 | Feedback & Assessment | 1 | 0 | `[Observed]` wrong metadata gets "Tepat!", a right "Tidak" gets "Belum tepat." |
| 7 | Knowledge Acquisition & Retention | 2 | 1 | `[Interpretation]` clear summaries, recognition only |
| 8 | Knowledge Application & Transfer | 2 | 1 | `[Observed]` new sectors in every Langkah, same cue words |
| 9 | Educational Usefulness | 3 | 1 | `[Interpretation]` a daily problem of this audience; the job aid is unreliable |
| 10 | Visual Communication & Usability | 3 | 2 | `[Observed]` the preview helps; on mobile the question opens off-screen |
| 11 | Overall Learning Coherence | 2 | 1 | `[Interpretation]` held back by 6.3, the centre of the Kelas |

Overall: potential 2, outcome 1. No learner data exists, so no outcome score exceeds what the built-in checks show.

## 10. Critical Findings with Evidence
- **Key Strengths:**
  - `[Observed]` 6.1 starts from a table with file name, columns A and B and no explanation, and asks what goes wrong when a new colleague reports it. `[Interpretation]` this gives metadata a purpose before giving it a name.
  - `[Observed]` 6.2 is accurate against Tabel 1 to 3 of Modul 1, and its wrong-slot texts say what the question is really about.
  - `[Observed]` 6.3 screen 3 asks for a judgement about NIK and home address, and rejects "Dikosongkan dulu" with a practical reason.
- **Structural Weaknesses & Failure Modes:** false confirmation in 6.3 (K6-1); a partial structure presented as complete (K6-2); word matching instead of discrimination (K6-3).
- **Cross-Dimension Inconsistencies:** `[Observed]` 6.3 screen 3 teaches that personal data must be marked "Tidak", while screen 2 of the same Langkah rejects "Tidak" for a Dataku of names and NIK.

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
- **K6-1 / 6.3 screen 2: the metadata form confirms wrong metadata and rejects a right answer**
  - **Specific Issue:** `[Observed]` for "Jumlah Balita dengan Berat Badan Kurang per Kecamatan" the learner enters `abc_kolom`, Tipe Data "Teks / Kategori" and Aturan Validasi "Mengikuti kode wilayah resmi". The app answers "Tepat!" and "pembaca baru bisa langsung memahami isi kolom" (E2 `a67-form-desktop/02-63-nonsense-A-top.png`, `03-63-nonsense-A-bottom.png`). "Numerik (desimal)" with "Rentang 0 sampai 100 persen" for a count of children is also "Tepat!" (`04-63-nonsense-B.png`). `[Observed]` the opposite also happens: a learner who named their Dataku "Daftar Nama dan NIK Penerima Bantuan" in 4.3 and answers "Tidak" gets "Belum tepat." and the text "Dataku ini merupakan rekap agregat per kecamatan tanpa nama atau NIK perorangan". Only "Ya" passes (`06-63-personal-tidak-2.png`, `07-63-personal-ya.png`; rule in `kelas-6-3.ts:296`).
  - **Pedagogical Impact:** `[Interpretation]` this is the only screen where the learner writes metadata, so it carries the goal of the Kelas. It confirms misconceptions about data type and validation, and in the second case it teaches the learner to open personal data to the public. The result is stored and shown in Pustaka as their own work (`12-pustaka-after-74.png`).
  - **Conceptual Fix Direction:** judge the content against what is known about the dataset: a count is a whole number, a percentage rule belongs to a percentage. Where the app cannot know, let the learner compare with an example and do not say "Tepat!". Accept "Tidak" when the learner's dataset is about individuals.

### P1 - High-Impact Improvements
- **K6-2 / 6.3 screen 2 and summary: 5 of 12 attributes are presented as the complete standard**
  - **Specific Issue:** `[Observed]` the feedback says "Kelima atribut metadata variabel Dataku sudah lengkap" and the summary says "Setiap variabel perlu dilengkapi nama, referensi waktu, tipe data, aturan validasi, dan status akses umum sesuai struktur baku BPS" (E1 `b-6-3-mobile/09-summary.png`; `kelas-6-3.ts:155`, `:310`). The official structure has 12 attributes, among them Konsep, Definisi and Domain Value/Klasifikasi Isian (`modul-01-satu-data-indonesia.md:399`).
  - **Pedagogical Impact:** `[Interpretation]` a learner who repeats this at work hands in metadata without a definition. That is the very gap 6.1 warned about ("Arti Kolom A").
  - **Conceptual Fix Direction:** say that these five are a first part, show the fields already written in 5.3 (konsep, definisi, klasifikasi) in the same preview, and name what remains.
- **K6-3 / 6.2 screens 2 to 4: the questions contain the words of the right kind**
  - **Specific Issue:** `[Observed]` screen 3 shows a request for "rumus penghitungan, satuan, variabel pembangun, dan cara membaca", which repeats the description of Metadata Indikator. Screen 4 asks about "nilai yang boleh diisi dan aturan validasi pada kolom", which repeats Metadata Variabel (E1 `b-6-2-mobile/05-s3-land.png`, `08-s4-land.png`).
  - **Pedagogical Impact:** `[Interpretation]` the learner can finish by matching words. The hard case never comes up: whether a figure such as "jumlah balita per kecamatan" or "cakupan imunisasi 86,4%" is a variabel or an indikator. 6.3 then simply treats Dataku as a variabel.
  - **Conceptual Fix Direction:** use work questions without the attribute names, include one pair that is easily confused, and let the learner decide which kind their own Dataku needs.
- **K6-4 / 6.3 without a stored Dataku: another office's data is called "Dataku milikmu"**
  - **Specific Issue:** `[Observed]` with no Dataku in the browser, 6.3 shows the balita data of Dinas Kesehatan, asks for metadata "untuk Dataku milikmu", and saves the result under that name (E2 `a67-form-desktop/01-63-nodata-s1.png` and log lines "no Dataku chosen", "after nonsense A"). The seeded learner works at Dinas Komunikasi dan Informatika. Dataku is kept only in the browser (`dataku-store.ts:47`, read from code).
  - **Pedagogical Impact:** `[Interpretation]` on a second device, or after clearing the browser, the learner practises on data that is not theirs without being told. The personal link, which is the point of Part B, is gone.
  - **Conceptual Fix Direction:** say that no Dataku was found, and offer to choose one (4.3) or to continue with a named example.

### P2 - Refinements
- **K6-5 / 6.1 screens 1 and 3**
  - **Specific Issue:** `[Observed]` column B and its share of the total are never explained, yet the meter shows "Kejelasan tabel 3/3". On screen 1 every tap gives "Tepat!" although nothing was decided.
  - **Pedagogical Impact:** `[Interpretation]` the learner is told a table is clear when half of it is not.
  - **Conceptual Fix Direction:** let the learner notice that B is still open, or label B from the start.
- **K6-6 / Hidden questions**
  - **Specific Issue:** `[Observed]` on mobile, later screens open with the question above the top: up to 222 px in 6.1, 141 px in 6.2 and 167 px in 6.3 (E1 `journey.log`, `promptTop`). On desktop 6.1 screens 2 and 3 also open slightly too low, by 27 and 8 px (E2 `a67-e6-desktop/journey.log`).
  - **Pedagogical Impact:** `[Interpretation]` the learner sees options before the question.
  - **Conceptual Fix Direction:** a new screen starts at its question.
- **K6-7 / Explanations come late**
  - **Specific Issue:** `[Observed]` no reason after a first mistake, and a closed "Kenapa?" after a right answer (section 6).
  - **Pedagogical Impact:** `[Interpretation]` the good explanations are easy to miss, above all after a lucky guess.
  - **Conceptual Fix Direction:** a short hint after the first miss, and the reason open after a right answer.
- **K6-8 / Smaller points**
  - **Specific Issue:** `[Observed]` the first option is never right in the six choice questions; "Rekapitulasi Anggaran" and "Daftar Hadir Survei" are not plausible for 6.1 screen 4; "di samping" is wrong on mobile, where the preview is below (E1 `b-6-3-mobile/05-s2-right.png`); after Ulangi or a reload the 6.3 form is already filled in.
  - **Pedagogical Impact:** `[Interpretation]` small cues that replace thinking; a replay of 6.3 is no practice.
  - **Conceptual Fix Direction:** vary the position, use nearer terms such as Standar Data or Kode Referensi, and let a replay start with an empty form while keeping the stored one.

## 12. Overall Learning Effectiveness Conclusion
- **Overall Educational Value Verdict:** `[Interpretation]` a learner will probably leave Kelas 6 convinced that a table needs an explanation, and knowing the names of three kinds of metadata. The Kelas does not show that they can write metadata: 6.3 can be finished with values that are wrong, and the app calls them right. Designed potential is moderate and mostly blocked by one screen. Proven outcome is low.
- **Evaluation Confidence Level:** Moderate for behaviour and content (both viewports, all screens, checked against the modules); low for real learning.
- **Anti-Bias Self-Check:** the form was not marked down for being a form, but for what it confirms. The easy tone and finished look earned nothing.
- **What Requires Real-Learner Verification:** can learners fill Tipe Data and Aturan Validasi for their own file a week later; do they notice that a definition is missing; do they open "Kenapa?" at all; how often is Dataku missing on the device they use.
