# Langkah 1.1: Satu sel, satu nilai

Last updated: 2026-12-18. Authority: `D-32`, `D-35`, `D-36`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: card and screen table approved by router under D-36, owner to check (`C-05`).

## Learning Design Card
| Field | Content |
|---|---|
| Objective | Detects which cells in a number column a sum skips, predicts the corrected total, and rewrites a row that holds two units as one row per unit (P) |
| Why at work | The agent fills a BPS template and sends it back; a cell like "28 sekolah" or a row with two kecamatan makes the total and the chart wrong without any warning |
| Source anchor | `docs/kurikulum/modul-01-satu-data-indonesia.md:415` data "Konsisten dalam sintak/bentuk, struktur/skema/komposisi penyajian"; `:413` "kemampuan data untuk dibagipakaikan antar sistem elektronik yang saling berinteraksi"; `:417` "Disimpan dalam format terbuka yang mudah dibaca sistem elektronik"; blueprint section 2 competency row "Keep a table tidy: one value per cell, one unit per column..." (P) |
| Prerequisite | 0.2 (the learner has made a recap); D-35 point 5 (one row is one unit) is taught here by the split row |
| Misconception | A number with its unit typed beside it ("28 sekolah") is still a number, so the sum counts it ([Inference]; defect list in blueprint section 7, `research/` not relied on) |
| Cognitive act | Detect, then predict |
| Evidence | Learner marks the cells a sum skips (cannot be read off the screen without knowing the rule), predicts the corrected total by adding six numbers (125, not shown), and picks the right rewrite of a row holding two kecamatan; the transfer table has two text cells among three numbers |
| Transfer item | Health table "Jumlah posyandu aktif menurut kecamatan" with two text cells among five; learner marks the skipped ones |
| Minutes | 3 |

## Audit (2026-12-18)
| Test | Result | Finding and proposed fix |
|---|---|---|
| 1 Copy | **Fail** | Screen 2 says "Hapus kata 'sekolah' sehingga tinggal 28" and the feedback says the unit goes in the header, so the learner only follows a command. Fix: the learner marks which cells the sum skips, then predicts the new total |
| 2 Click-through | **Fail** | Screen 4 (Lihat) advances with an animation and no decision. Fix: a predict question (how many bars) before the chart animates |
| 3 Cue | Pass | Choices use the cell contents, not the rule's words (see Data) |
| 4 Remove-the-UI | **Fail** | "Typing 28 over '28 sekolah'" can be replaced by one sentence ("delete the word") with nothing lost. Fix: same as test 1 |
| 5 Feedback | **Fail** | "Sel angka hanya berisi angka" states a rule, not what goes wrong. Fix: every wrong answer names the consequence in the total or the chart (Data) |
| 6 Source | Pass with note | "Interoperabilitas data" and "konsisten" follow `modul-01:413,415`. "Tabel rapi (tidy data)" has no verbatim source in `docs/kurikulum/`; it is the project's own label for the blueprint competency row and is defined from the learner's own rule (see Report, Inbox). Grounding "`research/` defect list" removed as a source. The storyboard "Sesudah: 125, 7 batang" strip said "Sebelum: 68, 6 batang", but the chart had three bars before (rows 4, 6 and 7); corrected to 3 |
| 7 Guess | Pass after fix | Marking cells is a multi-select with no answer order; the row-7 choices are shuffled; the bar-count and total questions have a plausible wrong option for each common error |

Also missing: the transfer item (health table, below). All fixes applied 2026-12-18.

| Field | Value |
|---|---|
| Kelas | 1, Tabel yang Rapi |
| Idea | A sum counts only cells that hold a pure number, and a row holds one unit; a cell with a word or two units is silently skipped or merged |
| Mechanic | Detect and predict: mark the cells a sum skips, predict the corrected total, choose how to rewrite a row that holds two kecamatan |
| Visual | A sheet with the live total and a linked bar chart; fixed cells turn into numbers and their bars appear; the combined bar splits into two |
| Named at the end | Tabel rapi, interoperabilitas data |
| Default pack | Education |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/modul-01-satu-data-indonesia.md:413`, `:415`, `:417`; blueprint section 2 competency row (tidy table) |

## Screen table
Approved by router under D-36, owner to check. Built from the Screens section below (same content, no new copy). The learning target is the card's objective: detect which cells in a number column a sum skips, predict the corrected total, and rewrite a row that holds two units as one row per unit. Recall in every row is chosen, marked or predicted by the learner, never read.

| Screen | Instruction (Pandu) | Object | Target | How the result shows | What the learner must recall |
|---|---|---|---|---|---|
| 1 Kasus | "Total di bawah tabel tertulis 68. Apakah rumus sudah menjumlah keenam baris?" | The sheet with its live total 68 and the chart with three bars (material) | Two choices: "Sudah, keenamnya", "Belum, ada yang terlewat" | Any answer is accepted; the result area says: "Belum. Rumus hanya menjumlah 13, 24 dan 31, jadi 68. Tiga sel yang berisi tulisan dilewati tanpa peringatan." | A prediction before the rule is taught |
| 2 Coba | Beat A "Ketuk sel di kolom B yang tidak ikut dijumlahkan rumus." Beat B "Ketiga sel itu dijadikan angka saja: 28, 14 dan 15. Berapa total barunya?" Beat C "Kabid ingin grafik yang membandingkan kecamatan. Bagaimana baris 7 ditulis ulang?" Beat D "Satu lagi, dari kesehatan: ketuk sel di kolom B yang tidak ikut dijumlahkan." | The sheet and chart (beats A to C, they change after each right answer); the health table (beat D) | A: the six cells of column B (multi-select, "Periksa"); B: "57", "68", "125"; C: three small sheets; D: the five cells of column B | Result area under the objects: "Tepat!" or "Belum tepat." with "Kenapa?" giving the consequence for that answer (Data). A wrong answer locks the beat; "Berikutnya" moves on; the beat returns once at the end (A and D whole). The total reads "..." between A and B | Which cells a sum skips, the corrected total, and that one row holds one unit |
| 3 Lihat | "Sekarang semua sel berisi satu nilai. Berapa batang yang digambar grafik?" | The fixed sheet (total 125) and the chart still at three bars | Three choices: "3", "6", "7" | A wrong choice stays marked with its line in the result area; the right one animates the chart from 3 to 7 bars and the result says "Tepat! Totalnya 125, dan sekarang setiap kecamatan terlihat sendiri."; "Lanjut" waits for the right answer | One bar per row once every cell holds one value |
| 4 Namai | "Seret istilah yang pas ke titik-titik." | Each definition with a blank (material, one at a time, random order) and two term pills (objects) | The blank | Result area: "Belum tepat. Coba lagi." with "Kenapa?", or "Tepat! Ini definisi <term>." then "Berikutnya" (last: "Lihat ringkasan"); then both term cards | Tabel rapi, interoperabilitas data |
| 5 Simpan | "Ringkasannya sudah siap disimpan." | The takeaway card (title "Satu sel, satu nilai") | "Selesai" in the dock | "Tersimpan di Pustaka.", then the dock link to the next Langkah | The rule in the card |

## Data
Sheet title: "Jumlah SD negeri menurut kecamatan, 2025". "Angka contoh" under the sheet.

| | A Kecamatan | B Jumlah SD negeri |
|---|---|---|
| 2 | Sangir | 28 sekolah |
| 3 | Sangir Jujuan | 14 sekolah |
| 4 | Sangir Balai Janggo | 13 |
| 5 | Sangir Batang Hari | 15 sekolah |
| 6 | Sungai Pagu | 24 |
| 7 | Pauh Duo dan Koto Parik Gadang Diateh | 31 |
| 8 | Total | `=SUM(B2:B7)` shows **68** (13 + 24 + 31) |

Linked bar chart: bars only for rows 4, 6 and 7 (cells with a word draw no bar). After the fixes the sheet has 7 kecamatan and 7 bars, total 28 + 14 + 13 + 15 + 24 + 13 + 18 = **125**.

Coba beats:

| Beat | Question | Choices | Right | Feedback when wrong |
|---|---|---|---|---|
| A | "Ketuk sel di kolom B yang tidak ikut dijumlahkan rumus." (multi-select, then "Periksa") | the six cells B2 to B7 | B2, B3, B5 | A number cell tapped: "'13' murni angka, rumus sudah menghitungnya." A text cell missed: "Sel dengan tulisan setelah angka dilewati rumus. Selama ada satu, totalnya masih kurang." |
| B | "Ketiga sel itu dijadikan angka saja: 28, 14 dan 15. Berapa total barunya?" | "57", "68", "125" | 125 | 57: "57 hanya menjumlah tiga sel yang baru diperbaiki. Total harus ikut menjumlah 13, 24 dan 31 yang sudah terhitung." 68: "68 adalah total saat sel bertulisan masih dilewati." |
| C | Note card: "Dari laporan: Pauh Duo 13 sekolah, Koto Parik Gadang Diateh 18 sekolah." Instruction: "Kabid ingin grafik yang membandingkan kecamatan. Bagaimana baris 7 ditulis ulang?" Each choice is a small sheet | "Biarkan, total 31 sudah benar"; "Dua baris: Pauh Duo 13 dan Koto Parik Gadang Diateh 18"; "Satu baris: sel B berisi '13 dan 18'" | Two rows | Keep: "Grafik menggambar satu batang 31 untuk dua kecamatan, jadi keduanya tidak bisa dibandingkan dengan kecamatan lain." '13 dan 18': "Sel '13 dan 18' berisi tulisan, rumus melewatinya dan total turun jadi 94." |
| D (transfer) | Caption "Satu lagi, dari kesehatan:". Table "Jumlah posyandu aktif menurut kecamatan": Sangir 12; Sungai Pagu "9 pos"; Sangir Jujuan 7; Pauh Duo "8 pos"; Koto Parik Gadang Diateh 6. "Ketuk sel di kolom B yang tidak ikut dijumlahkan." | five cells | Sungai Pagu and Pauh Duo | Same two lines as beat A |

Check: the sum of the kept numbers is 12 + 7 + 6 = 25; after the fix it is 12 + 9 + 7 + 8 + 6 = 42 (not asked).

## Screens
All next actions use the frame's action bar; screens 2 to 5 have "Kembali". Kasus and Coba use the one-column stage, Lihat and Namai the wide one. The sheet and chart stay on screen from Kasus through Lihat; beats replace each other, never stack. The total reads "..." between beat A and beat B so beat B is a real prediction.

### 1. Kasus
- Instruction: "Total di bawah tabel tertulis 68. Apakah rumus sudah menjumlah keenam baris?" Choices: "Sudah, keenamnya" and "Belum, ada yang terlewat". Sheet with the chart showing three bars.
- Any answer is accepted (prediction). Dock: "Belum. Rumus hanya menjumlah 13, 24 dan 31, jadi 68. Tiga sel yang berisi tulisan dilewati tanpa peringatan."

### 2. Coba: sel mana yang dilewati
- Beats A to D (Data), one at a time. Beat A on the sheet; after a right answer the three cells turn into numbers (28, 14, 15, right-aligned) and their bars appear. Beat B right: the total animates to 125. Beat C right: the combined bar splits into two. Beat D uses its own table.
- Wrong: the control locks for this beat, the consequence line from Data shows in the dock, "Lanjut" moves on, and the beat returns once at the end (beats A and D are re-tried whole). The learner cannot flip to another choice right after a miss. Right: green, with the same consequence line as the reason ("Kenapa?").
- Beat D comes last. No counter on screen (no eyebrow labels).

### 3. Lihat
- Instruction: "Sekarang semua sel berisi satu nilai. Berapa batang yang digambar grafik?" Choices: "3", "6", "7".
- Wrong 3: "Tiga batang adalah grafik tadi: hanya tiga sel yang berisi angka murni." Wrong 6: "Baris 7 sudah dipecah menjadi dua baris, jadi ada tujuh kecamatan dan tujuh batang." Right: the chart animates from 3 to 7 bars and the dock reads "Tepat! Totalnya 125, dan sekarang setiap kecamatan terlihat sendiri." "Lanjut" is disabled until right.

### 4. Namai
- Instruction: "Seret istilah yang pas ke titik-titik."
- Retrieval practice as in 0.1: each definition one at a time, in random order; the blank is the drop target; the two terms are small pills dragged into it (or tapped).
  - "Tabel yang setiap selnya berisi satu nilai, setiap kolomnya satu hal, dan setiap barisnya satu unit, disebut ........." (Tabel rapi; project label)
  - "Kemampuan data untuk dibagipakaikan antar sistem elektronik, yang syaratnya antara lain data konsisten dalam bentuk dan susunannya, disebut ........." (Interoperabilitas data; `modul-01:413,415`)
- Wrong: the pill slides back; "Belum tepat. Coba lagi." with "Kenapa?" (for example "Itu menyebut tabelnya, bukan kemampuan data dipakai antar sistem."). Right: the blank shows the term in green, "Tepat! Ini definisi <term>.", then "Berikutnya" (after the last one "Lihat ringkasan"). Then both term cards appear and "Lanjut" is enabled.

### 5. Simpan
- Takeaway card:
  - Title: "Satu sel, satu nilai"
  - Rule: "Sel angka hanya berisi angka, satuannya ditulis di judul kolom, dan satu baris hanya untuk satu unit. Kalau tidak, rumus melewati selnya tanpa memberi tanda."
  - "Kamu baru belajar: tabel rapi, dan interoperabilitas data."

## Pack slot
Swap the counted object, the cell suffix, the kecamatan and the numbers; keep three text cells and one row with two kecamatan, and keep the three Coba answers (two single fixes plus one split) the same shape. Example, health: "Jumlah posyandu", cells like "12 pos"; the transfer table then comes from education.
