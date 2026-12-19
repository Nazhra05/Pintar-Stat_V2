# Langkah 1.4: Tidak melapor bukan nol

Last updated: 2026-12-18. Authority: `D-32`, `D-35`, `D-36`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: card and screen table approved by router under D-36, owner to check (`C-05`).

## Learning Design Card
| Field | Content |
|---|---|
| Objective | Decides for each reporting unit whether the cell is 0 or empty, and predicts how an average and a total change when a non-reporting unit is typed as 0 (P) |
| Why at work | The agent compiles reports from several units; a unit that has not reported typed as 0 reads as "nothing happened" and drags the average down without a trace |
| Source anchor | `docs/kurikulum/modul-02-kualitas-data.md:291` validation checks include "pengecekan missing value"; `:579` "Pendataan memenuhi target (response rate adalah 100%)" and `:583` "response rate <90%" (red); `docs/kurikulum/modul-03-proses-bisnis-statistik.md:1200` output checks "Memeriksa cakupan populasi dan response rate" |
| Prerequisite | 1.1 (one value per cell), 0.2 (the learner has made a recap) |
| Misconception | An empty cell looks unfinished, so 0 is a safe filler; the opposite error is also guarded: a unit that reported zero must stay 0 ([Inference]) |
| Cognitive act | Decide, then predict |
| Evidence | Four reporting situations judged (two are true zeros), the average after blanking (313,3, not shown) and the total after a late report (2.070, not shown) are predicted; a transfer case from health where 0 is right |
| Transfer item | Health case "Puskesmas Pauh Duo melapor 0 persalinan bulan ini", where the right answer is 0 |
| Minutes | 3 |

## Audit (2026-12-18)
| Test | Result | Finding and proposed fix |
|---|---|---|
| 1 Copy | **Fail** | Screen 2 says "Hapus 0 di B5 ... ketik 'belum lapor' di C5" and screen 4 says "Isi B5 dengan 190", so the learner follows commands and the slip shows the number. Fix: the learner decides 0 or empty for four situations, then predicts the average and the late total |
| 2 Click-through | **Fail** | Screen 3 (Lihat, counters change) advances with no decision. Fix: predict the new average before it changes |
| 3 Cue | Pass | Situations are told as events; the options are "Ketik 0" and "Kosongkan, tulis alasannya di catatan", and no situation says "kosong" or "0" |
| 4 Remove-the-UI | **Fail** | "Delete the 0 and write a note" can be replaced by one sentence. Fix: same as test 1 |
| 5 Feedback | **Fail** | The only feedback was for a dash in the cell, not for a wrong decision. Fix: each wrong choice names what the table then says and what the average does (Data) |
| 6 Source | **Fail** | (a) "Kelengkapan unit" has no source in `docs/kurikulum/`; the storyboard cited "quality dimension of completeness", but the six dimensions in `modul-02-kualitas-data.md:219` to `:239` are relevansi, akurasi, aktualitas dan tepat waktu, koherensi dan keterbandingan, aksesibilitas, interpretabilitas, with no completeness. Fix: name "missing value" (`modul-02:291`) and "response rate" (`modul-02:579`). (b) The map is not sourced and needs an asset that does not exist; dropped. (c) "Data hilang" is not in the sources as a term; the source says "missing value". (d) The modul uses response rate for survey fieldwork; applying it to an OPD's reporting units is an extension (see Report, Inbox). (e) The storyboard average 313,3 and the totals 1.880 and 2.070 check out; no change |
| 7 Guess | Pass after fix | Two of the four situations are true zeros and two are blanks, the order is shuffled once per visit (`practiceOrder`), a missed case returns once at the end (`requeueFirst`), and the transfer case is a true zero, so "always blank" fails it |

Also missing: the transfer item (case 5, below). All fixes applied 2026-12-18.

| Field | Value |
|---|---|
| Kelas | 1, Tabel yang Rapi |
| Idea | A unit that has not reported is unknown, so its cell stays empty with a note; 0 is a real answer from a unit that reported none |
| Mechanic | Decide four reporting situations (0 or empty), then predict the average and the total as reports arrive |
| Visual | A sheet with three live cells (total, average, units reported); the average moves when the 0 is emptied; a late report fills the gap |
| Named at the end | Missing value, response rate |
| Default pack | Agriculture |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/modul-02-kualitas-data.md:291`, `:579`, `:583`; `docs/kurikulum/modul-03-proses-bisnis-statistik.md:1200` |

## Screen table
Approved by router under D-36, owner to check. Built from the Screens section below; same content in table form. The learning target is the card objective: decide 0 or empty for each reporting situation, then predict the average and the total.

| Screen | Instruction (Pandu) | Object | Target | How the result shows | What the learner must recall |
|---|---|---|---|---|---|
| 1 Kasus | "Apakah 0 itu berarti tidak ada sawah yang ditanam?" (the story "Penyuluh Sangir Batang Hari belum mengirim laporan. Operator mengetik 0 supaya tabelnya penuh." sits in a material card above the choices) | The sheet with its three live cells (material) | Two choices: "Ya, tidak ada yang tanam", "Belum tahu, laporannya belum masuk" | Any answer is accepted; the result area says it is not known yet and the average divides by 7 though only 6 reported | A prediction before the rule is known |
| 2 Coba | "Sel luas tanam <Kecamatan> diisi apa?" (case 5 starts with "Satu lagi, dari kesehatan:") | The Desember table and the situation (material) | Two choices: "Ketik 0", "Kosongkan, tulis alasannya di catatan" | Right: the choice turns green with the reason under "Kenapa?". Wrong: the choices lock, the consequence is under "Kenapa?", the case returns once at the end; case 5 is always last | 0 for a unit that reported none, empty for a unit that did not report |
| 3 Lihat | Beat 1: "Sangir Batang Hari dikosongkan. Berapa rata-rata luas tanam per kecamatan yang sudah melapor?" Beat 2: the slip, "Setelah angka itu diisi, berapa total luas tanam?" | The main sheet with the three live cells | Three choices per beat | Right: the live cells change (6 dari 7, 313,3; then 190 ha fills B5, 2.070, 295,7, 7 dari 7); a wrong choice names its cause under "Kenapa?"; "Lanjut" waits for both | The average divides by the units that reported; a late report adds to the total |
| 4 Namai | "Seret istilah yang pas ke titik-titik." | Two definitions, one at a time, each with a blank | Two term pills dragged (or tapped) into the blank | As 0.1: a wrong pill slides back with "Belum tepat. Coba lagi." and "Kenapa?"; a right one fills the blank green with "Tepat! Ini definisi <term>."; then both term cards | Missing value, response rate |
| 5 Simpan | the takeaway card | The takeaway card | "Selesai" in the dock | "Tersimpan di Pustaka.", then the dock link onward | The rule: empty with a note for unreported, 0 only for a reported zero |

## Data
Sheet title: "Luas tanam padi menurut kecamatan, November (ha)". "Angka contoh" under the sheet.

| | A Kecamatan | B Luas tanam (ha) | C Catatan |
|---|---|---|---|
| 2 | Sangir | 410 | |
| 3 | Sangir Jujuan | 220 | |
| 4 | Sangir Balai Janggo | 180 | |
| 5 | Sangir Batang Hari | 0 | |
| 6 | Sungai Pagu | 520 | |
| 7 | Pauh Duo | 300 | |
| 8 | Koto Parik Gadang Diateh | 250 | |

Live cells under the sheet: "Total" `=SUM(B2:B8)` **1.880**; "Rata-rata per kecamatan" `=AVERAGE(B2:B8)` **268,6** (1.880 / 7); "Kecamatan melapor" `=COUNT(B2:B8)` **7 dari 7**.

After B5 is emptied: "Kecamatan melapor" **6 dari 7**, average **313,3** (1.880 / 6), total 1.880. After the late report of 190 ha: total **2.070**, average **295,7** (2.070 / 7), **7 dari 7**; the 0 had hidden 190 ha.

Coba cases (a second table, "Luas tanam padi menurut kecamatan, Desember (ha)", with the situation under it). Question: "Sel luas tanam <Kecamatan> diisi apa?" Choices: "Ketik 0" and "Kosongkan, tulis alasannya di catatan".

| # | Situation | Right | Feedback when wrong |
|---|---|---|---|
| 1 | Sungai Pagu: "Laporan penyuluhnya belum sampai ke Dinas." | Kosongkan | "Dengan 0, tabel berkata Sungai Pagu tidak menanam, padahal belum ada yang tahu. Rata-rata juga ikut tertarik turun." |
| 2 | Pauh Duo: "Penyuluh melapor: tidak ada sawah yang ditanam padi bulan ini." | Ketik 0 | "Pauh Duo sudah melapor dan jawabannya nol. Dikosongkan, tabel berkata 'belum tahu', dan orang menagih laporan yang sudah ada." |
| 3 | Sangir Jujuan: "Penyuluh mengirim laporan, tetapi isian luas tanamnya tidak diisi dan tanpa keterangan." | Kosongkan | "Penyuluh tidak menulis angka, jadi tidak ada yang tahu luasnya. Mengetik 0 mengarang angka yang tidak pernah dilaporkan." |
| 4 | Koto Parik Gadang Diateh: "Penyuluh melapor: sawah terendam banjir, tidak ada yang ditanam." | Ketik 0 | "Koto Parik Gadang Diateh sudah melapor nol karena banjir. Dikosongkan, angka nol itu hilang dari tabel." |
| 5 (transfer, last) | Caption "Satu lagi, dari kesehatan:" and table "Jumlah persalinan di Puskesmas, bulan ini": "Puskesmas Pauh Duo melapor: tidak ada persalinan bulan ini." | Ketik 0 | "Puskesmas Pauh Duo sudah melapor nol persalinan. Dikosongkan, tabel menyebutnya belum lapor." |

Cases 1 to 4 are shuffled once per visit with `practiceOrder`; case 5 is always last.

Lihat beats:

| Beat | Question | Choices | Right | Feedback when wrong |
|---|---|---|---|---|
| 1 | Main sheet with B5 emptied and a note "belum lapor" in C5: "Sangir Batang Hari dikosongkan. Berapa rata-rata luas tanam per kecamatan yang sudah melapor?" | "268,6", "313,3", "376,0" | 313,3 | 268,6: "Itu rata-rata dengan 0 tadi, dibagi 7. Sekarang yang melapor hanya sebagian." 376,0: "Itu membagi dengan 5. Hitung lagi berapa kecamatan yang sudah melapor." |
| 2 | Slip: "Sangir Batang Hari, November: 190 ha." "Setelah angka itu diisi, berapa total luas tanam?" | "1.880", "2.070", "2.260" | 2.070 | 1.880: "Itu total saat 0 masih dihitung." 2.260: "Itu menjumlah 190 dua kali." |

## Screens
All next actions use the frame's action bar; screens 2 to 5 have "Kembali". Kasus and Lihat use the wide stage with the sheet and the three live cells, Coba the one-column stage, Namai the wide one. There is no map.

### 1. Kasus
- Instruction: "Apakah 0 itu berarti tidak ada sawah yang ditanam?" (the story "Penyuluh Sangir Batang Hari belum mengirim laporan. Operator mengetik 0 supaya tabelnya penuh." sits in a material card above the choices) Choices: "Ya, tidak ada yang tanam" and "Belum tahu, laporannya belum masuk".
- Any answer is accepted (prediction). Dock: "Belum tahu. Penyuluhnya belum melapor, jadi 0 itu hanya tebakan operator. Rata-rata 268,6 dibagi 7 kecamatan, padahal baru 6 yang melapor."

### 2. Coba: nol atau kosong
- Cases 1 to 5 (Data), one at a time with the Desember table above the two choices. The table has a Catatan column; a case solved with "Kosongkan, tulis alasannya di catatan" shows "belum lapor" in its row, a case solved with "Ketik 0" shows 0. The two choices are centered pills, not full-width bars.
- Wrong: the choices lock for this case; the consequence line from Data shows in the dock; "Lanjut" moves on and the case returns once at the end. The learner cannot switch the choice right after a miss. Right: the choice turns green with the same line as the reason ("Kenapa?").
- Case 5 caption: "Satu lagi, dari kesehatan:". No counter on screen (no eyebrow labels).

### 3. Lihat
- Beats 1 and 2 (Data), one at a time on the main sheet. Beat 1 right: B5 empties, "Kecamatan melapor" changes to 6 dari 7, the average moves from 268,6 to 313,3, and the total stays 1.880 with "dari 6 kecamatan" beside it. Dock: "Tepat! Angka 0 berkata 'tidak ada yang tanam'. Sel kosong berkata 'belum tahu'. Itu dua hal berbeda." Beat 2 right: B5 fills with 190, total 2.070, average 295,7, 7 dari 7; a line under the total: "Dengan 0 tadi, total kurang 190 ha." "Lanjut" is disabled until both are right.

### 4. Namai
- Instruction: "Seret istilah yang pas ke titik-titik."
- Retrieval practice as in 0.1: each definition one at a time, in random order; the blank is the drop target; the two terms are small pills dragged into it (or tapped).
  - "Nilai yang tidak ada untuk suatu unit karena laporannya belum masuk, dan tidak boleh diganti 0, disebut ........." (Missing value; `modul-02:291`; the definition wording is the project's)
  - "Perbandingan unit yang sudah menyampaikan data dengan seluruh unit yang diminta, misalnya 6 dari 7, disebut ........." (Response rate; `modul-02:579`; the definition wording is the project's)
- Wrong: the pill slides back; "Belum tepat. Coba lagi." with "Kenapa?" (for example "Itu menghitung unit yang melapor, bukan nilai yang kosong."). Right: the blank shows the term in green, "Tepat! Ini definisi <term>.", then "Berikutnya" (after the last one "Lihat ringkasan"). Then both term cards appear and "Lanjut" is enabled.

### 5. Simpan
- Takeaway card:
  - Title: "Tidak melapor bukan nol"
  - Rule: "Sel yang belum ada laporannya dikosongkan dan alasannya ditulis di catatan. Angka 0 hanya untuk unit yang melapor nol. Sebutkan juga berapa unit yang sudah melapor."
  - "Kamu baru belajar: missing value dan response rate."

## Pack slot
Swap the reporting units, the measure and the sector; keep two blank cases, two true-zero cases, and the true-zero transfer case from a different sector than the pack's. Keep the sheet's seven units with one unreported, so 313,3 and 2.070 become the new pack's averages (recompute: total / 6 and total + late value). Example, health: "Laporan bulanan 7 Puskesmas: jumlah persalinan", one Puskesmas not reported; the transfer case then comes from agriculture.
