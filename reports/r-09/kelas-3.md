# Learning review: Kelas 3, Menyajikan Data (Langkah 3.1 to 3.3)

Ticket R-09, 2026-12-23. Reviewed with the `independent-interactive-learning-reviewer` skill, read-only.

Evidence paths used below:
- **E1** = `.verify-runs/2026-12-23T06-08-38-507Z/` (earlier run, mobile 390x844)
- **E2** = `.verify-runs/2026-12-23T06-34-41-517Z/` (this review, mobile and desktop 1440x900)
- Journeys written for this review: `.verify-runs/r09/a23-*.mjs`

## 1. Overview of the Learning Experience
- **Scope reviewed:** `/belajar/kelas-3/langkah-1` to `langkah-3`: 3.1 Grafik untuk pertanyaan, 3.2 Grafik yang menipu, 3.3 Judul, satuan, tahun, sumber. Each has 4 screens and a summary.
- **Evaluation mode:** Mode A (live interactive). Code was read only for causes and exact copy; those points are marked "read from code".
- **Learning goals:** `[Observed]` "The agent picks a fitting chart and labels a table so others read it right" (`docs/curriculum-blueprint.md`, section 6, Kelas 3). Terms to be named at the end: Jenis grafik (3.1), Sumbu and interpretasi (3.2), Interpretabilitas as a bridge to metadata (3.3).
- **Audience:** `[Observed]` OPD sectoral statistics agents, "Starting level: zero" (`docs/curriculum-blueprint.md`, section 1).
- **Covered live:** full run on both viewports, Kembali, reload in the middle, reload on the summary, Ulangi, and real pointer drags of the 3.2 slider and the 3.3 stamps (touch on mobile, mouse on desktop).
- **Limits:** no real learners, no delayed recall, no judgement of how the motion feels, headless Edge only. Not every wrong option was tried live: of 3.1 screens 2 and 3 only the pie chart in screen 3, of 3.2 screen 3 only the first option, and of 3.2 screen 4 none. Those other texts were read from code.

**Answer to the open question on 3.3 screen 2: the bot was at fault, the app does not block the learner.**
- `[Observed]` All four stamps can be placed by tapping and by dragging on both viewports, and the Langkah finishes (`E2/a23-3-3-tap-mobile`, `a23-3-3-tap-desktop`, `a23-3-3-drag-mobile`, `a23-3-3-drag-desktop`).
- `[Observed]` On mobile the feedback panel grows after the first stamp, from 83 px to 179 px, and covers the remaining stamps. The bot used forced clicks, which do not check for covering elements. Repeating its click landed on the panel, and the stamp was not selected (`E2/a23-3-3-drag-mobile/journey.log`, part (a)). On desktop nothing is covered and the same click works.
- `[Observed]` A learner has to scroll to find the other stamps (`01-after-first.png` and `02-after-first-scrolled.png` in the same folder). This is finding K3-3.

## 2. Learning Methodology & Mechanics Identification
- **Paradigms:** `[Observed]` explorer or discovery question, then cases with immediate feedback, then "Satu kasus lagi" in a new sector, then a summary that names the term.

| Langkah | Activity | Mechanic | Knowledge type |
|---|---|---|---|
| 3.1 | Open three charts, each with a caption stating its use (screen 1) | Tab explorer | Declarative |
| 3.1 | Match a question to a chart type (screens 2 to 4) | Multiple choice with icons | Judgement |
| 3.2 | Move the axis start from 90% to 0% (screen 1) | Slider with live bars and ratio text | Conceptual, visual |
| 3.2 | Honest chart, likely misreading, repair (screens 2 to 4) | Multiple choice | Judgement |
| 3.3 | Judge a bare table (screen 1) | Discovery question | Conceptual |
| 3.3 | Put four stamps in place (screen 2) | Tap or drag to build | Procedural |
| 3.3 | Find the missing label (screens 3, 4) | Error spotting, multiple choice | Procedural |

- **Fit for purpose:** `[Interpretation]` 3.2 is an excellent fit: the learner causes the distortion and removes it. 3.3 screens 3 and 4 imitate a real check before sending a table. 3.1 fits less well: choosing a chart is practised without ever seeing the chosen chart with the case's data.

## 3. Interaction Quality & Cognitive Engagement Analysis

| Langkah | Mechanical | Cognitive | Lowest-effort pass |
|---|---|---|---|
| 3.1 | Screen 1: open three tabs | Screens 2 to 4: match the wording to the rule from screen 1 | Match keywords. Each chart type is right exactly once, so the last answer is what remains |
| 3.2 | Screen 1: press the "0%" button | Screens 2 to 4: read the axis start, predict the misreading, choose the repair | Screen 2 has two options, so one retry is enough |
| 3.3 | Screen 2: a stamp only stays in its own slot | Screens 3 and 4: scan a table for what is missing | At most 3 tries per case |

- **Cognitive load:** `[Interpretation]` Intrinsic load is suitable for a zero start. The main extraneous load is on mobile: the question is off-screen in 3.2, and the stamps are covered in 3.3.

**Probing summary (all live):**
- **Happy path:** `[Observed]` 3.1 and 3.2 in `E1/b-3-1-mobile`, `E1/b-3-2-mobile`, `E2/b-3-1-desktop`, `E2/b-3-2-desktop`; 3.3 in `E2/a23-3-3-tap-mobile` and `-desktop`.
- **Guessing:** `[Observed]` the bot, which does not read, needed 5 checks with 2 errors in both 3.1 and 3.2. The position of the right answer varies in Kelas 3, unlike in Kelas 2.
- **Kembali:** `[Observed]` the solved answer and explanation are still there.
- **Reload in the middle:** `[Observed]` the learner returns to the same screen, but answers are gone; in 3.3, Kembali then shows an empty stamp table (`E2/a23-nav-3-3-mobile`, line "KEMBALI after reload").
- **Ulangi:** `[Observed]` starts at screen 1 with the same cases. The order of options changes in 3.1 and 3.3, and 3.2 swaps Grafik A and B, so "Grafik B" is not always right (`E2/a23-nav-3-1-mobile`, `a23-nav-3-2-mobile`, `a23-nav-3-3-mobile`). `05-failure.png` in the 3.2 folder is left over from a first run in which my journey assumed B.
- **Transfer mental check:** "You have the number of farmer groups per kecamatan for 2023, 2024 and 2025. Which chart, and what must be written around it?" `[Interpretation]` This mixes comparison and time. 3.1 offers only pure cases, so the learner has no way to weigh the two. The labels part is well prepared by 3.3.

## 4. Context & Content Accuracy Analysis
**Accuracy.**
- `[Observed]` The ratios hold. On an axis from 90, 96 looks three times as high as 92. On an axis from 80, 86 looks three times as high as 82. On an axis from 400, 424 looks three times as high as 408. At 0% the app shows "1,04 kali" (`E2/a23-sliders-mobile/journey.log`).
- `[Interpretation]` The zero-start rule is correctly limited to "grafik batang" in the summary of 3.2.

**Official sources.** `[Observed]` I searched the five modules for grafik, diagram batang and sumbu. They mention charts only as dissemination products (Modul 3, section 6.1.2; Modul 2, Hal. 68). They contain no rule on chart choice or axes. The content of 3.1 and 3.2 rests on general practice.

**3.3 against Modul 2.**
- `[Observed]` The definition "kemudahan orang lain memahami angka dengan benar" agrees with Interpretabilitas in Modul 2 (Hal. 27).
- `[Observed]` The module adds that a clear format "harus disertai dengan informasi tambahan berupa metadata". The Langkah does not mention metadata, although the blueprint calls it the bridge to metadata.
- `[Interpretation]` "Setiap tabel selalu butuh empat keterangan dasar" is a useful minimum, but it reads as complete.

**3.1 screen 4.** `[Interpretation]` Three shares of a budget can also be read well from a bar chart. The question asks what shows the "pembagian" most clearly, so the pie is defensible, and the feedback gives a reason instead of calling the bar chart impossible. Still, "Belum tepat" marks a matter of preference as an error.

**3.2 wording.**
- `[Observed]` The summary says "selisih semu langsung menghilang". `[Interpretation]` The exaggeration disappears; the real difference of 4 points stays.
- `[Observed]` "4 poin persen" appears in the feedback of screen 3 (`src/domain/learning/kelas-3-2.ts:155`). In a search of the lesson content this was the only use, and it is not explained.

**Invented figures with real sources.** `[Observed]` For example "Alokasi Belanja Daerah Solok Selatan, 2025 ... Sumber: BPKD Solok Selatan" with 55%, 30% and 15%, and immunisation figures credited to "Dinas Kesehatan Solok Selatan" (`E1/b-3-1-mobile/06-s4-land.png`, `E1/b-3-2-mobile/01-s1-land.png`). I found no label saying the data is an example. `[Unverified Assumption]` I assume the figures are invented; the review material does not say where they come from.

## 5. Learning Continuity & Progression Analysis
- **Sequence:** `[Interpretation]` choose a chart, draw it honestly, label it. This is a clear line, and a good preparation for Kelas 4.
- **Good modelling:** `[Observed]` charts and tables in 3.1 and 3.2 already carry a title, unit, year and source before 3.3 names them. `[Interpretation]` No text points back to this, so the connection is easy to miss.
- **Weak link to Kelas 2:** `[Observed]` 3.2 screen 3 depends on the difference between percent and percentage points, which 2.4 does not cover.
- **Difficulty:** `[Interpretation]` rises well in 3.2 (see, recognise, predict the reader's mistake, repair). Flat in 3.1. In 3.3 it rises from placing to detecting, but each table has only one gap.

## 6. Feedback & Assessment Evaluation
- **Diagnosis:** `[Observed]` each wrong option has its own explanation (partly read from code, see section 1). In 3.2 screen 4 all wrong options answer a real belief: "Label angka memang membantu, tetapi mata pimpinan tetap membaca tinggi batang lebih dulu" (read from code, `src/domain/learning/kelas-3-2.ts`; not triggered live).
- **Good hints without the answer:** `[Observed]` 3.3 screens 3 and 4 tell the learner what is already there and where to look (`E2/a23-3-3-tap-mobile/journey.log`).
- **3.2 screen 3 has a debatable key:** `[Observed]` the feedback on "Mengira cakupan Sangir sangat rendah" admits that "Batang Sangir memang tampak pendek". `[Interpretation]` The option is a plausible misreading, so the learner is marked wrong for a reasonable answer.
- **Stamp feedback:** `[Observed]` a wrong stamp gets a clue about its meaning, for example "Angka empat digit ini menandai periode". The slots are only called "Keterangan 1" to "Keterangan 4". `[Interpretation]` The learner matches a layout convention and is never asked which stamp is the Judul or the Satuan.
- **Gaming resistance:** `[Interpretation]` moderate. Two or three options with free retries can always be exhausted, but there is no position pattern, and no screen claims mastery.

## 7. Knowledge Acquisition, Retention & Transfer Analysis
- **Practised:** matching question types to three chart types; checking where a bar axis starts; scanning a table for four labels.
- **Only mentioned:** sorting bars, and when a pie stops working ("Tujuh potongan lingkaran sulit dibaca" in feedback).
- **Retention:** `[Observed]` no retrieval from memory. In 3.3 the four labels are listed on screen 1 and used on three following screens. `[Interpretation]` This repetition makes them the most likely content of the Kelas to be remembered.
- **Transfer:** `[Interpretation]` 3.2 screen 4 changes unit, sector and task (repair instead of recognise) and is real near transfer. 3.3 screen 4 does the same with a missing unit. 3.1 screen 4 is the third item of a three-item matching set.

## 8. Educational Usefulness, Visual Communication & Overall Coherence
**Usefulness.** `[Interpretation]` High. Cut axes and unlabelled tables are everyday problems in OPD presentations, and 3.3 gives a checklist that can be used the same day.

**Strong visual in 3.2 screen 1.** `[Observed]` Bars, axis labels and the sentence "Sungai Pagu tampak ... kali tinggi Sangir" change together, by touch and by mouse (`E2/a23-sliders-mobile`, `E2/a23-sliders-desktop`).

**3.2 on mobile opens without its question.**
- `[Observed]` The scroll position is kept. After the "0%" button is used, screen 2 opens with the top of the question 124 px above the visible area, screen 3 with 101 px and screen 4 with 54 px (`E1/b-3-2-mobile/journey.log`, lines "SCREEN"; `02-s2-land.png`, `05-s3-land.png`, `08-s4-land.png`).
- `[Observed]` On screen 2 the learner sees two charts and no question, and the title of Grafik A is cut off too.
- `[Interpretation]` This depends on the path: the buttons are mostly hidden behind the bottom bar on a phone, so using them requires scrolling. Dragging the slider at its first position does not.
- `[Observed]` On desktop only screen 4 is affected (50 px).

**3.3 screen 2 on mobile.**
- `[Observed]` After each placement the feedback covers the remaining stamps; the heading "Stempel keterangan 1 / 4" stays visible and Lanjut stays disabled (`E2/a23-3-3-tap-mobile/03-s2-first.png`).
- `[Observed]` When the learner scrolls down to the stamps, the upper slots move under the header (same folder, `journey.log`, lines "PROBE").
- `[Observed]` The first tap on a stamp after a drag is ignored on both viewports; the second works (`E2/a23-3-3-drag-mobile` and `-desktop`, part (c)).

**3.1 icons.** `[Observed]` The options in screens 2 to 4 are three fixed icons. The chosen chart is never drawn with the case's data, also not after the right answer (`E1/b-3-1-mobile/03-s2-right.png`, `08-s4-right.png`).

**Coherence.** `[Interpretation]` 3.2 and 3.3 are well aligned from goal to summary. In 3.1 the blueprint's visual, "The right chart answers it", is missing exactly where the learner decides.

## 9. 11-Dimension Scoring Matrix & Evidence-Tagged Justifications

| # | Dimension | Designed Learning Potential | Evidenced/Proven Learning Outcome | Primary Evidence & Epistemic Tag |
|---|---|---|---|---|
| 1 | Learning Methodology & Mechanics | 3 | 2 | `[Observed]` axis slider (3.2), label check (3.3). `[Interpretation]` 3.1 is matching |
| 2 | Contextual Understanding | 3 | 2 | `[Observed]` correct ratios, definition agrees with Modul 2; examples not marked as examples |
| 3 | Interaction Design | 2 | 1 | `[Observed]` one strong manipulable; tabs, icons and single-slot stamps elsewhere |
| 4 | Cognitive Engagement | 2 | 1 | `[Interpretation]` 3.2 asks for prediction and repair; 3.1 can be solved by keywords |
| 5 | Learning Continuity & Progression | 3 | 2 | `[Interpretation]` choose, draw honestly, label; links are not spoken |
| 6 | Feedback & Assessment | 3 | 1 | `[Observed]` option-specific feedback, no position pattern; two or three options with free retries |
| 7 | Knowledge Acquisition & Retention | 2 | 1 | `[Observed]` recognition only; four labels reused on three screens |
| 8 | Knowledge Application & Transfer | 2 | 1 | `[Observed]` 3.2 and 3.3 change task and sector; 3.1 has no mixed case |
| 9 | Educational Usefulness | 3 | 2 | `[Interpretation]` direct use in OPD presentations and tables |
| 10 | Visual Communication & Usability | 2 | 1 | `[Observed]` excellent slider; hidden question and covered stamps on mobile |
| 11 | Overall Learning Coherence | 3 | 2 | `[Interpretation]` 3.2 and 3.3 aligned; 3.1 lacks its reacting visual |

**Overall: potential 3 of 4, proven outcome 1 of 4.** This is a judgement, not an average.

- **All outcome scores** are capped because every check is recognition with free retries and there is no learner data.
- **Dimension 10** would be 3 for potential without the two mobile problems.

**Per Langkah (potential / outcome):**
- 3.1: 2 / 1. Clear captions, but keyword matching and no chart after the choice.
- 3.2: 3 / 2. The best Langkah of the two Kelas reviewed here.
- 3.3: 3 / 2. Useful and well repeated, with friction on the phone.

## 10. Critical Findings with Evidence
**Key strengths**
- `[Observed]` In 3.2 the learner turns "3 kali" into "1,04 kali" without changing the data (`E2/a23-sliders-mobile/journey.log`). `[Interpretation]` This is discovery of the concept, not a description of it.
- `[Interpretation]` 3.2 screen 3 asks what a hurried leader would wrongly conclude: the learner has to think as the reader.
- `[Observed]` 3.3 screen 4 uses "1,4" kunjungan, a number that makes no sense without its unit (`E2/a23-3-3-tap-mobile/11-s4-Satuan.png`).
- `[Observed]` Option order changes on Ulangi.

**Structural weaknesses**
- `[Interpretation]` 3.1 tests whether words from screen 1 are recognised: "setiap bulan" is garis, "7 kecamatan" is batang, "pembagian" is lingkaran.
- `[Observed]` 3.2 opens its key comparison on mobile without the question.
- `[Observed]` 3.3 hides the remaining stamps behind its own praise on mobile.

**Cross-dimension inconsistencies**
- `[Interpretation]` 3.3 teaches that a source lets readers confirm a number, while the lessons credit example figures to real agencies without saying they are examples.
- `[Interpretation]` 3.1 says a chart should answer the question directly, but never shows a chart answering the learner's case.

## 11. Prioritized Improvement Recommendations

### P0 - Critical Learning Blockers
None. The suspected blocker in 3.3 screen 2 is not one: it can be completed by tapping and by dragging on both viewports.

### P1 - High-Impact Improvements
- **K3-1 / 3.1 screens 2 to 4: the chosen chart is never shown, and keywords give the answer**
  - **Specific Issue:** `[Observed]` The learner picks one of three icons and gets text; no chart with the case's data appears. Each chart type is right exactly once. Evidence: `E1/b-3-1-mobile/03-s2-right.png`, `05-s3-right.png`, `08-s4-right.png`; captions in `01-s1-land.png`.
  - **Pedagogical Impact:** The learner can pass by matching "setiap bulan", "7 kecamatan" and "pembagian" to the captions, without seeing why another chart fails. The skill needed at work, judging a chart of one's own data, is not practised.
  - **Conceptual Fix Direction:** After each choice, draw the case's data in the chosen chart, also when the choice is wrong, so that the failure is visible. Include a case in which wording alone does not decide.
- **K3-2 / 3.2 screens 2 and 3 on mobile: the question is off-screen**
  - **Specific Issue:** `[Observed]` Screen 2 opens with the question 124 px above the visible area and shows two charts without it; screen 3 opens with the question 101 px above. Evidence: `E1/b-3-2-mobile/02-s2-land.png`, `05-s3-land.png`, `journey.log`. It follows from using the "0%" button on screen 1.
  - **Pedagogical Impact:** The learner sees charts and answer options without knowing what to look for. The likely reaction is to tap one and see, which wastes the best comparison in the Kelas.
  - **Conceptual Fix Direction:** Open every new screen at its question. The ticket records the same behaviour across the Kelas, so one shared solution is enough.

### P2 - Refinements
- **K3-3 / 3.3 screen 2 on mobile**
  - **Specific Issue:** `[Observed]` Feedback covers the remaining stamps after each placement, and the first tap after a drag is ignored.
  - **Pedagogical Impact:** Attention goes to finding the stamps instead of to their meaning. `[Unverified Assumption]` Some learners may think the screen is stuck; if a test shows this, treat it as P1.
  - **Conceptual Fix Direction:** Keep the remaining stamps visible while feedback is shown, and accept the first tap.
- **K3-4 / 3.3 screen 2**
  - **Specific Issue:** `[Observed]` Slots are named "Keterangan 1" to "Keterangan 4".
  - **Pedagogical Impact:** The learner places by layout and never connects a stamp to the words Judul, Satuan, Tahun, Sumber.
  - **Conceptual Fix Direction:** Let the learner use the four words while placing, or ask which question each stamp answers.
- **K3-5 / 3.3 summary**
  - **Specific Issue:** `[Observed]` Metadata is not mentioned, although Modul 2 (Hal. 27) makes it part of Interpretabilitas.
  - **Pedagogical Impact:** Four labels may seem to be the whole requirement.
  - **Conceptual Fix Direction:** Call them the minimum on the table itself, and announce metadata as the next layer.
- **K3-6 / 3.2 screen 3**
  - **Specific Issue:** `[Observed]` One wrong option is a plausible misreading by the feedback's own words, and "poin persen" is used without explanation.
  - **Pedagogical Impact:** A reasonable answer is marked wrong, and a new term distracts from the point.
  - **Conceptual Fix Direction:** Choose clearly weaker wrong options, and explain percentage points or avoid the term.
- **K3-7 / 3.2 screen 2**
  - **Specific Issue:** `[Observed]` Only two options, directly after screen 1 has shown the answer.
  - **Pedagogical Impact:** Little evidence of understanding.
  - **Conceptual Fix Direction:** Ask for the reason together with the choice.
- **K3-8 / 3.1 screen 4**
  - **Specific Issue:** `[Interpretation]` A bar chart is also acceptable for three shares, but is marked "Belum tepat".
  - **Pedagogical Impact:** Teaches a preference as a rule.
  - **Conceptual Fix Direction:** Acknowledge that bars work and say what the pie adds.
- **K3-9 / 3.1 to 3.3**
  - **Specific Issue:** `[Observed]` Figures credited to real agencies carry no example label.
  - **Pedagogical Impact:** Staff of those agencies may take them as real, or lose trust.
  - **Conceptual Fix Direction:** Mark lesson data as examples in one consistent place.

## 12. Overall Learning Effectiveness Conclusion
- **Verdict:** `[Interpretation]` Kelas 3 is well designed and close to daily work. 3.2 teaches its idea through the learner's own action, and 3.3 leaves a checklist that can be used at once. 3.1 is the weak part: it practises matching words to icons. Nothing in the Kelas proves that the learner can choose, draw or label something on their own. **Can a learner finish without understanding? Yes, by trying options, in all three. In 3.2 and 3.3 even the wrong tries give a useful explanation; in 3.1 matching words is enough.**
- **Confidence:** Moderate. Full live access on both viewports, no learner data.
- **Anti-bias self-check:** The slider earned credit because it causes the distortion that is being taught, not because it moves; the stamps earned little credit for being draggable. Multiple choice was not marked down as a format.
- **Needs real learners:**
  - Do phone users find the remaining stamps in 3.3 without help?
  - Do they scroll up to the question in 3.2, or just tap?
  - A week later, do they notice a cut axis in a real presentation?
  - Do their own tables carry the four labels?
