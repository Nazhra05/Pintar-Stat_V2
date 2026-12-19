# Langkah 1.2: Satuan yang sama

Last updated: 2026-12-18. Authority: `D-32`, `D-35`, `D-36`, `docs/curriculum-blueprint.md` sections 6 and 8. Shared rules: `docs/content/README.md`. Status: card and screen table approved by router under D-36, owner to check (`C-05`).

## Learning Design Card
| Field | Content |
|---|---|
| Objective | Decides whether a number matches the unit in its column header and, if not, writes the converted value (P) |
| Why at work | The agent fills a template where each column has one unit; one row copied in the other unit hides a road or a clinic distance and bends the total |
| Source anchor | `docs/kurikulum/modul-01-satu-data-indonesia.md:361` "Satuan yaitu besaran tertentu dalam data yang digunakan sebagai standar untuk mengukur atau menakar sebagai sebuah keseluruhan"; `:359` "Ukuran yaitu unit yang digunakan dalam pengukuran jumlah, kadar, atau cakupan"; `:391` metadata variabel records the "standar ukuran dan satuan yang digunakan"; `docs/kurikulum/ringkasan-pembelajaran-pss.md:100` Standar Data has five components "Konsep, Definisi, Klasifikasi, Ukuran, Satuan" |
| Prerequisite | 1.1 (one value per cell) |
| Misconception | A small number in a column is a small value, so a km figure in a meter column looks like a real short road; the opposite error is also guarded: a small number can be right ([Inference]) |
| Cognitive act | Decide |
| Evidence | Three cases judged where the odd row is marked but its true unit is only in a note; the learner chooses the converted value among options that match the usual errors (x100, wrong direction, left as is), and one case needs no change |
| Transfer item | Health table "Jarak rata-rata rumah ke Puskesmas (km)" with one row in meters; the conversion goes the other way (divide) |
| Minutes | 3 |

## Audit (2026-12-18)
| Test | Result | Finding and proposed fix |
|---|---|---|
| 1 Copy | **Fail** | Screen 2 gives the factor ("=B7*1000") and the feedback repeats "kalikan dengan 1.000", so the learner types a value that is told on screen. Fix: the learner chooses the converted value among options; the factor is never stated |
| 2 Click-through | **Fail** | Screen 3 (Lihat, bar grows) and screen 4 (a m/km switch) advance without a decision. Fix: Lihat asks for the corrected total, then asks what must change to show the column in km |
| 3 Cue | Pass | Options are numbers, the prompt does not name the operation |
| 4 Remove-the-UI | **Fail** | The column-wide switch can be replaced by one sentence ("write all in km") with nothing lost. Fix: replaced by a decision about what must change |
| 5 Feedback | **Fail** | "Masih terlalu kecil" states no consequence. Fix: each wrong option names what happens to the bar, the ranking or the total (Data) |
| 6 Source | Pass with note | "Satuan" and "ukuran" follow `modul-01:359,361`. The storyboard grounded the Langkah on "ukuran dan satuan" without a line number and on a blueprint example; both replaced by the lines above. "1 km = 1.000 m" is general knowledge and carries no source |
| 7 Guess | Pass after fix | Three cases with three different answers (multiply, none, divide), options shuffled per case, the series shuffled once per visit (`practiceOrder`), a missed case returns once at the end (`requeueFirst`), the transfer case is always last |

Also missing: the transfer item (case B, below). All fixes applied 2026-12-18.

| Field | Value |
|---|---|
| Kelas | 1, Tabel yang Rapi |
| Idea | Every row of a column uses the unit in its header; a row in another unit must be converted before it is summed or charted |
| Mechanic | Decide: judge three cases, choosing the converted value for the marked row; then predict the corrected total |
| Visual | A bar chart with a sliver bar that grows to its true height; the total jumps |
| Named at the end | Satuan, ukuran |
| Default pack | Public works ("panjang jalan kabupaten"); health case is the transfer item |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/modul-01-satu-data-indonesia.md:359`, `:361`, `:391`; `docs/kurikulum/ringkasan-pembelajaran-pss.md:100` |

## Screen table
Approved by router under D-36, owner to check. Built from the shared blocks (results in the reserved result area, Simpan in the dock). The learning target is the card's objective: decide whether a number matches the unit in its column header and, if not, write the converted value. The learner chooses every value; the factor is never stated.

| Screen | Instruction (Pandu) | Object | Target | How the result shows | What the learner must recall |
|---|---|---|---|---|---|
| 1 Kasus | "Menurut grafik ini, Pauh Duo hampir tidak punya jalan kabupaten yang baik. Apa yang paling mungkin terjadi?" | The main sheet and its bar chart (material); the Pauh Duo bar pulses once | Three choices | Any guess is accepted; the result area gives the reveal ("Angkanya 52,6, ditulis dalam kilometer, ...") | A prediction before the unit is named |
| 2 Coba | "Berapa nilai yang benar untuk sel <the highlighted kecamatan>?" (A "Pauh Duo", C "Sangir Balai Janggo", B "Satu lagi, dari kesehatan: berapa nilai yang benar untuk sel Pauh Duo?") | One case at a time: its table, the operator note under it, in case A the chart | Three value choices, shuffled per case | Result area under the options: "Tepat!" or "Belum tepat." with "Kenapa?" (the consequence line); wrong locks the case and it returns once at the end; right in case A grows the Pauh Duo bar to 52.600 | The converted value, or that no change is needed |
| 3 Lihat | Beat 1: "Setelah Pauh Duo dibetulkan menjadi 52.600, berapa total panjang jalan baik?" Beat 2: "Kabid minta tabel ini ditulis dalam km. Apa yang harus berubah?" | The main sheet and chart side by side (material) | Three choices per beat | Beat 1 right: the total ("..." before) counts up to 509.600 (it jumps under reduced motion). Beat 2 right: the column turns into km, the bars keep their shape. "Berikutnya" between the beats; "Lanjut" only after both | The corrected total; that a unit change touches every row and the header |
| 4 Namai | "Seret istilah yang pas ke titik-titik." | One definition at a time with a blank (material); the terms Satuan and Ukuran as pills (objects) | The blank | Wrong: "Belum tepat. Coba lagi." with "Kenapa?"; right: the blank turns green, "Tepat! Ini definisi <term>." | The terms satuan and ukuran |
| 5 Simpan | "Ringkasannya sudah siap disimpan." | The takeaway card | "Selesai" in the dock | "Tersimpan di Pustaka.", then the dock link onward | The rule and what was learned |

The sheet during Coba and Lihat: after case A is right the Pauh Duo cell reads 52.600 and its bar is full length, while the total reads "..." until Lihat beat 1 is answered (the old 457.052,6 is not shown as fact).

## Data
Main sheet: "Panjang jalan kabupaten kondisi baik menurut kecamatan, 2025" (column header "Panjang (m)"). "Angka contoh" under every table.

| Kecamatan | Panjang (m) |
|---|---|
| Sangir | 118.400 |
| Sungai Pagu | 96.700 |
| Sangir Balai Janggo | 71.500 |
| Sangir Jujuan | 64.200 |
| Sangir Batang Hari | 58.900 |
| Pauh Duo | 52,6 |
| Koto Parik Gadang Diateh | 47.300 |
| Total | `=SUM` shows **457.052,6** |

Check: the six meter rows sum to 457.000; 457.000 + 52,6 = 457.052,6. After the fix Pauh Duo is 52.600 and the total is **509.600**. In km: 118,4; 96,7; 71,5; 64,2; 58,9; 52,6; 47,3, total 509,6. Bar chart sorted as the sheet; Pauh Duo is a sliver.

Coba cases. In each, the odd row is highlighted (bold, `--wash-sky`) and a note under the table gives its true unit. Question for every case: "Berapa nilai yang benar untuk sel <kecamatan>?" (names the cell, not a color). Options are shuffled per case.

| Case | Table and note | Options | Right | Feedback when wrong |
|---|---|---|---|---|
| A (pack) | Main sheet above; note "Catatan operator: Pauh Duo 52,6 km" | "52,6", "5.260", "52.600" | 52.600 | 52,6: "Itu terbaca 52,6 meter. Batang Pauh Duo tetap hampir hilang dan total kurang sekitar 52,5 km." 5.260: "Itu 5,26 km, bukan 52,6 km. Pauh Duo masih tampak terlalu pendek dan total kurang 47.340 m." |
| C (pack) | "Panjang jalan kabupaten rusak ringan menurut kecamatan (km)": Sangir 14,2; Sungai Pagu 9,6; Sangir Jujuan 6,1; Sangir Balai Janggo 0,8 (highlighted). Note "Catatan operator: Sangir Balai Janggo 0,8 km" | "0,8", "800", "0,0008" | 0,8 | 800: "Itu terbaca 800 km, lebih panjang dari ketiga kecamatan lain digabung (29,9 km)." 0,0008: "Itu 0,8 meter, jadi batang Sangir Balai Janggo hilang dari grafik." |
| B (transfer, last) | Caption "Satu lagi, dari kesehatan:". "Jarak rata-rata rumah ke Puskesmas menurut kecamatan (km)": Sangir 2,4; Sungai Pagu 3,1; Sangir Jujuan 1,8; Pauh Duo 850 (highlighted). Note "Catatan operator: Pauh Duo 850 m" | "0,85", "850", "850.000" | 0,85 | 850: "Itu terbaca 850 km, ratusan kali lebih jauh dari kecamatan lain; Pauh Duo tampak paling terpencil." 850.000: "Itu 850.000 km: angkanya malah diperbesar seribu kali." |

Checks: 52,6 km = 52.600 m; 14,2 + 9,6 + 6,1 = 29,9; 850 m = 0,85 km; 0,8 km = 800 m.

Lihat beats:

| Beat | Question | Choices | Right | Feedback when wrong |
|---|---|---|---|---|
| 1 | "Setelah Pauh Duo dibetulkan menjadi 52.600, berapa total panjang jalan baik?" | "457.052,6", "509.600", "509.652,6" | 509.600 | 457.052,6: "Itu total sebelum dibetulkan, saat 52,6 dihitung seperti 52,6 meter." 509.652,6: "Itu menjumlah 52,6 dan 52.600 sekaligus, jadi Pauh Duo terhitung dua kali." |
| 2 | "Kabid minta tabel ini ditulis dalam km. Apa yang harus berubah?" | "Hanya judul kolomnya, jadi (km)"; "Semua angka dibagi 1.000 dan judul kolomnya jadi (km)"; "Hanya angka Pauh Duo" | Second | Header only: "Sangir akan tertulis 118.400 km, seribu kali lebih panjang dari yang sebenarnya (118,4 km)." Pauh Duo only: "Enam baris lain masih dalam meter, jadi satuannya kembali campur." |

## Screens
All next actions use the frame's action bar; screens 2 to 5 have "Kembali". Kasus and Coba use the one-column stage (table above the options), Lihat and Namai the wide one. The main chart stays on screen from Kasus through Lihat; only the Pauh Duo bar changes.

### 1. Kasus
- Instruction: "Menurut grafik ini, Pauh Duo hampir tidak punya jalan kabupaten yang baik. Apa yang paling mungkin terjadi?" Choices: "Jalannya memang pendek sekali", "Angkanya salah ketik", "Angkanya ditulis dengan ukuran yang beda dari baris lain". The Pauh Duo bar pulses once.
- Any answer is accepted (prediction). Dock: "Angkanya 52,6, ditulis dalam kilometer, sedangkan kolom ini meter. Batang Pauh Duo jadi hampir tak terlihat."

### 2. Coba: satuan sama atau beda
- Cases A and C are shuffled once per visit with `practiceOrder`; case B is always last. One case at a time: the table, the note, the question and the three options.
- Wrong: the options lock for this case; the consequence line from Data shows in the dock; "Lanjut" moves on and the case returns once at the end. The learner cannot switch the option right after a miss. Right: the option turns green with the same consequence line as the reason ("Kenapa?"); in case A the Pauh Duo bar grows to 52.600 beside Sangir Batang Hari.
- Caption of case B: "Satu lagi, dari kesehatan:". No counter on screen (no eyebrow labels).

### 3. Lihat
- Beats 1 and 2 (Data), one at a time on the wide stage. Beat 1 right: the total animates from 457.052,6 to 509.600 and the dock reads "Tepat! Satu sel dengan satuan lain membuat Pauh Duo hampir hilang dari grafik dan total kurang sekitar 52 km." Beat 2 right: the column switches to km (118,4; 96,7; 71,5; 64,2; 58,9; 52,6; 47,3; total 509,6), the bars keep exactly the same shape and only the axis labels change. "Lanjut" is disabled until both are right.

### 4. Namai
- Instruction: "Seret istilah yang pas ke titik-titik."
- Retrieval practice as in 0.1: each definition one at a time, in random order; the blank is the drop target; the two terms are small pills dragged into it (or tapped).
  - "Besaran tertentu dalam data yang dipakai sebagai standar untuk mengukur, seperti meter atau kilometer, disebut ........." (Satuan; `modul-01:361`)
  - "Unit yang dipakai untuk mengukur jumlah, kadar, atau cakupan, disebut ........." (Ukuran; `modul-01:359`)
- Wrong: the pill slides back; "Belum tepat. Coba lagi." with "Kenapa?" (for example "Itu menyebut unit pengukurannya, bukan besaran standar seperti meter."). Right: the blank shows the term in green, "Tepat! Ini definisi <term>.", then "Berikutnya" (after the last one "Lihat ringkasan"). Then both term cards appear and "Lanjut" is enabled.

### 5. Simpan
- Takeaway card:
  - Title: "Satuan yang sama"
  - Rule: "Satu kolom, satu satuan, tertulis di judul kolom. Ubah dulu baris yang satuannya beda sebelum menjumlah."
  - "Kamu baru belajar: satuan dan ukuran, serta bahwa 52,6 km sama dengan 52.600 m."

## Pack slot
Swap the measured thing, the sector and the stray unit; the three cases keep their shapes (one multiply, one no change, one divide) and the factor stays 1.000. The transfer case always comes from a sector other than the pack's. Agriculture "Luas tanam (m2)" is not used because the factor is 10.000, which adds a second idea.
