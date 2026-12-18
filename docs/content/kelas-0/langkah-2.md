# Langkah 0.2: Mengolah data jadi statistik

Last updated: 2026-12-18. Authority: `D-32`, `D-33`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: card approved by the owner 2026-12-18 (D-35); audit fixes applied; screens rebuilt on the 0.1 pattern (L-23).

## Learning Design Card
| Field | Content |
|---|---|
| Objective | Constructs a count per kecamatan from a raw register and checks that the total equals the number of records (P) |
| Why at work | The head of the Puskesmas asks where today's patients come from; the agent answers from the register |
| Source anchor | `docs/kurikulum/ringkasan-pembelajaran-pss.md:19` "Data yang diperoleh dengan cara pengumpulan, pengolahan, penyajian, dan analisis"; `:27` "pengumpulan, pengolahan, penyajian, dan analisis" |
| Prerequisite | 0.1 |
| Misconception | [Inference] A summary grows as long as the records; counting by hand is not "processing" |
| Cognitive act | Construct, then predict |
| Evidence | Four counts typed from the register (no count is shown on screen) and a total the learner sums |
| Transfer item | A 5-row list of bansos recipients (social affairs): "Berapa penerima dari Sangir?" |
| Minutes | 3 (plus about 30 seconds for the transfer item) |

## Audit (2026-12-18)
| Test | Result | Finding and proposed fix |
|---|---|---|
| 1 Copy | **Fail (minor)** | Total 8 can be copied: the `No` column ends at 8 and the instruction says the total equals the rows. Fix: instruction "Jumlahkan angka rekapmu"; the "8 baris = 8 kunjungan" match appears only after the learner's total |
| 2 Click-through | **Fail** | Screen 4 (Lihat, the 412-row animation) advances without a decision. Fix: a predict question before the animation: "Sebulan nanti bukunya 412 baris. Rekapnya jadi berapa baris?" choices "Tetap 4 baris" or "412 baris"; wrong feedback: "Rekap tetap satu baris per kecamatan. Yang bertambah hanya angkanya." |
| 3 Cue | Pass | |
| 4 Remove-the-UI | Pass | |
| 5 Feedback | **Fail (minor)** | "Belum pas. Hitung lagi ..." gives no consequence. Fix: "Belum pas. Kalau angka ini salah, kepala Puskesmas salah membaca dari kecamatan mana pasien paling banyak. Hitung lagi pasien dari <kecamatan>." |
| 6 Source | Pass | "Mengolah data" follows "pengolahan" (line 19) |

Also missing: the transfer item (proposed above). All fixes applied 2026-12-18.


| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | Counting raw records per group is processing (mengolah); the result is a statistic |
| Mechanic | Lembar (mini sheet): count by eye and type the number; no formulas (this Langkah teaches processing, not Excel) |
| Visual | Bars inside the recap rows that grow with each right count, and a total that must match the number of rows |
| Named at the end | Mengolah data, statistik |
| Default pack | Health |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/ringkasan-pembelajaran-pss.md` section 01 (statistik: data yang diperoleh dengan cara pengumpulan, pengolahan, penyajian, dan analisis; UU 16/1997) |

## Screen table
Approved by router under D-36, owner to check. Rebuilt on the 0.1 pattern (shared blocks, results in the reserved result area, Simpan in the dock). The learning target is the card's objective: construct a count per kecamatan from a raw register and check that the total equals the number of records. Recall in every row is typed or chosen by the learner, never read.

| Screen | Instruction (Pandu) | Object | Target | How the result shows | What the learner must recall |
|---|---|---|---|---|---|
| 1 Kasus | "Kepala Puskesmas bertanya: dari kecamatan mana pasien terbanyak hari ini? Tebak dulu." | The register of 8 visits (material) | Four kecamatan choices | Any guess is accepted; the result area says the guess is kept and will be proven from the book | A prediction before counting |
| 2 Coba | Per row: "Hitung pasien dari {kecamatan} di buku, lalu ketik angkanya." Then "Jumlahkan angka rekapmu, lalu ketik di Total." | The register (material, stays on screen) | The recap table: four count cells that open one at a time, then a Total cell; each right count grows its bar | Result area under the recap: "Tepat!" or "Belum tepat. Coba lagi." with "Kenapa?"; the next row waits for "Berikutnya". The Total reason also proves the Kasus guess and says 8 rows = 8 visits | The count per kecamatan and the total, built from the records |
| 3 Lihat | "Sebulan nanti bukunya 412 baris. Rekapnya jadi berapa baris?" then "Datanya makin panjang, statistiknya tetap pendek dan langsung menjawab pertanyaan." | The book, with its row counter | Two choices: "Tetap 4 baris", "412 baris" | Chosen option turns green or wrong; result area with "Kenapa?"; after the right choice the counter runs to 412 and the recap shows the month numbers and large bars | A summary stays as short as its groups, only the numbers grow |
| 4 Coba (data lain) | "Coba di data lain: berapa penerima bansos dari Sangir?" | A list of 5 bansos recipients (material) | One typed number | Result area under the list, same pattern as screen 2; "Lanjut" after the right count | Apply the same counting on new data (transfer) |
| 5 Simpan | "Menghitung dan meringkas catatan disebut mengolah data. Hasilnya, seperti rekap tadi, adalah statistik." | The takeaway card | "Selesai" in the dock | "Tersimpan di Pustaka.", then the dock link to the next Langkah | The two terms: mengolah data, statistik |

Wrong answers never reveal the answer (DESIGN.md section 4): the learner counts again from the register until it is right.

## Data
Left: the register "Register Kunjungan Puskesmas Sangir, 16 Desember" (8 rows; `Jam` and `Umur` hidden).

| No | Nama | Kecamatan | Layanan |
|---|---|---|---|
| 1 | Ny. S | Sangir | Periksa hamil |
| 2 | An. F | Sangir | Imunisasi |
| 3 | Tn. H | Sangir Jujuan | Berobat umum |
| 4 | Ny. R | Sangir | KB |
| 5 | An. D | Sangir | Imunisasi |
| 6 | Tn. A | Sangir Balai Janggo | Berobat umum |
| 7 | Ny. M | Sangir Batang Hari | Periksa hamil |
| 8 | An. K | Sangir | Berobat umum |

Right: an empty recap "Rekap kunjungan menurut kecamatan" (Sangir, Sangir Jujuan, Sangir Balai Janggo, Sangir Batang Hari, Total), each row with its own bar.

## Screens
The screen table above is the source. Build notes: screens 1 to 3 use the shared blocks only (`.lk-material` tables, `.lk-choice` buttons, results in `.lk-result-slot` with `AnswerResult`). Screen 2 uses the two-column `wide` stage (register left, recap right; stacked on a phone) with the result slot below both. The recap rows open one at a time; Total is always drawn, locked until the four counts are right. Each right count grows its ink-style bar (Sangir orange). The register is plain material with columns Nama, Kecamatan, Layanan: no row numbers or column letters, so the total cannot be copied from them. Typed fields never reveal the answer; the learner counts again until it is right. Right counts offer "Kenapa?" with the one-line reason; the Total reason also proves the Kasus guess (`kasus02Reveal`). Screen 3 predicts first, then the counter runs from 8 to 412 and the recap shows the month numbers (Sangir 236, Sangir Jujuan 58, Sangir Balai Janggo 61, Sangir Batang Hari 57). Simpan is `useFinishLangkah` plus `FinishSummary`, with "Selesai" in the dock; the Namai sentence is Pandu's line on that screen.

Accepted answers: Sangir 5, Sangir Jujuan 1, Sangir Balai Janggo 1, Sangir Batang Hari 1, Total 8, bansos from Sangir 3.

## Pack slot
Swap the register and the grouping column. Example, social affairs: a list of 8 bansos recipients grouped by kecamatan.
