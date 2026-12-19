# Langkah 1.3: Satu nama untuk satu wilayah

Last updated: 2026-12-18. Authority: `D-32`, `D-35`, `D-36`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: card and screen table approved by router under D-36, owner to check (`C-05`).

## Learning Design Card
| Field | Content |
|---|---|
| Objective | Gives each written region name its official kode wilayah and predicts how the ranking changes when variant spellings are merged (P) |
| Why at work | The agent's table is combined with tables from other OPD; if one kecamatan is written three ways, the recap splits its count and the ranking is wrong |
| Source anchor | `docs/kurikulum/modul-01-satu-data-indonesia.md:421` "Kode Referensi adalah tanda berisi karakter yang mengandung atau menggambarkan makna, maksud, atau norma tertentu sebagai rujukan identitas data yang bersifat unik"; `:433` "Referensi Kewilayahan Bridging/relasi antara Kode Wilayah Kerja Statistik BPS dan Kode Wilayah Administrasi Kementerian Dalam Negeri"; `:425` data induk "disepakati untuk digunakan bersama"; the seven codes from `docs/content/README.md` shared rules (Kepmendagri 100.1.1-6117 Tahun 2022) |
| Prerequisite | 1.1 (one value per cell), 1.2 |
| Misconception | Names that look alike are the same place, and names that differ in spelling are different places; both can be wrong ("Kec. Sangir" is Sangir, "Sangir Jujuan" is not) ([Inference]) |
| Cognitive act | Classify (a written name to a code), then predict |
| Evidence | Six written names mapped to one of seven codes where three share a prefix and one is a different kecamatan ("Sangir Jujuan"); a ranking prediction that needs 120 + 85 + 40 = 245 (not shown); a transfer set from another sector |
| Transfer item | Health table "Kasus diare menurut kecamatan" with three written names to code, always last |
| Minutes | 3 |

## Audit (2026-12-18)
| Test | Result | Finding and proposed fix |
|---|---|---|
| 1 Copy | **Fail** | Screen 2 says "Klik sel A4. Pilih nama dari daftar" and the learner repeats it for A6; the answer is the visible name in the list. Fix: the learner assigns a code to each written name, and the written names include look-alikes that need a decision |
| 2 Click-through | **Fail** | Screen 3 (Lihat, bars merge) advances with an animation and no decision. Fix: predict the new ranking before the chart animates |
| 3 Cue | Pass with note | A name and its code share words by nature (the idea is that two spellings point to one place). The look-alikes "Sangir Jujuan" and the shortened "Pauh Duo" ensure that word matching alone does not pass |
| 4 Remove-the-UI | **Fail** | Picking a name from a dropdown can be replaced by one sentence ("choose from the list") with nothing lost. Fix: same as test 1 |
| 5 Feedback | **Fail** | The amber note "Ketikan bisa beda" states no consequence. Fix: every wrong code names what happens to the count (Data) |
| 6 Source | **Fail** | (a) The Namai text "Daftar nama dan nomor resmi wilayah disebut kode wilayah" does not match `modul-01:421`, which defines kode referensi as a unique identity mark; "kode wilayah" is used in the sources only as "Kode Wilayah Administrasi" (`:433`). Fix: the definitions follow `:421` and `:425`, and the codes are called kode wilayah only in the task line. (b) The seven codes are not in `docs/kurikulum/`; they come from Kepmendagri 100.1.1-6117 Tahun 2022 via the shared rules (see Report, Inbox). (c) The map and the "map fills" visual are not sourced and need an asset that does not exist; dropped. (d) "Komputer menghitung SANGIR sebagai tempat lain" depends on the software (some tools ignore capitals); the copy says the table "tidak bisa digabung otomatis" instead |
| 7 Guess | Pass after fix | Three of six answers are 13.11.01, but "Sangir Jujuan" is 13.11.04 and "Pauh Duo" is 13.11.06, so the prefix does not decide; the series is shuffled once per visit (`practiceOrder`) and a missed name returns once at the end (`requeueFirst`) |

Also missing: the transfer item (below). All fixes applied 2026-12-18.

| Field | Value |
|---|---|
| Kelas | 1, Tabel yang Rapi |
| Idea | One place is written one way, best as its official code, or a recap splits its count across spellings |
| Mechanic | Classify: assign each written name to one of seven official codes, then predict the merged ranking |
| Visual | A bar chart whose three Sangir bars merge into one that becomes the highest |
| Named at the end | Kode referensi, data induk |
| Default pack | Social affairs |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/modul-01-satu-data-indonesia.md:421`, `:425`, `:433`; `docs/content/README.md` shared rules (codes) |

## Screen table
Approved by router under D-36, owner to check. Built from the Screens section below; same content in table form. The learning target is the card objective: give each written name its kode wilayah, then predict the merged ranking.

| Screen | Instruction (Pandu) | Object | Target | How the result shows | What the learner must recall |
|---|---|---|---|---|---|
| 1 Kasus | "Apakah keenam batang ini keenam kecamatan yang berbeda?" (the counts "Grafik ini punya enam batang, dan kabupaten punya tujuh kecamatan." sit in a material line above the chart) | The six-bar chart and the sheet (material) | Two choices: "Ya, enam kecamatan berbeda", "Tidak, ada yang sama" | Any answer is accepted; the result area says Sangir appears three times and the table cannot merge them | A prediction before the code is known |
| 2 Coba | "Beri tiap tulisan nama wilayahnya kode yang benar." | One written name with its number (material); the sheet with its Kode column | Seven code pills in a two-column grid | Right: the pill turns green, "Tepat!" with "Kenapa?", the sheet row shows its code. Wrong: the pills lock, "Belum tepat" with the consequence under "Kenapa?", the item returns once. The health table comes last | The kode wilayah of each written name, including look-alikes |
| 3 Lihat | "Kalau tiga tulisan Sangir digabung, kecamatan mana yang paling banyak penerimanya?" | The sheet and the six-bar chart | Three choices | Right: the three Sangir bars become one bar of 245 and the chart reorders; a wrong choice names its cause under "Kenapa?"; "Lanjut" waits for the right one | The merged ranking (120 + 85 + 40 = 245) |
| 4 Namai | "Seret istilah yang pas ke titik-titik." | Two definitions, one at a time, each with a blank | Two term pills dragged (or tapped) into the blank | As 0.1: a wrong pill slides back with "Belum tepat. Coba lagi." and "Kenapa?"; a right one fills the blank green with "Tepat! Ini definisi <term>."; then both term cards | Kode referensi, data induk |
| 5 Simpan | the takeaway card | The takeaway card | "Selesai" in the dock | "Tersimpan di Pustaka.", then the dock link onward | The rule: one region, one official code |

## Data
Sheet title: "Penerima bantuan sembako (keluarga), laporan operator, Desember". "Angka contoh" under the sheet.

| | A Kecamatan (as typed) | B Penerima |
|---|---|---|
| 2 | Sangir | 120 |
| 3 | Sungai Pagu | 150 |
| 4 | Kec. Sangir | 85 |
| 5 | Pauh Duo | 90 |
| 6 | SANGIR | 40 |
| 7 | Sangir Jujuan | 70 |

Total 555. The linked chart "Penerima menurut kecamatan" groups by the typed text, so it has six bars: Sungai Pagu 150, Sangir 120, Pauh Duo 90, Kec. Sangir 85, Sangir Jujuan 70, SANGIR 40. After the names share a code: Sangir 245 (120 + 85 + 40), Sungai Pagu 150, Pauh Duo 90, Sangir Jujuan 70, total still 555 (245 + 150 + 90 + 70).

Code list shown with every Coba item (seven pills in a two-column grid): 13.11.01 Sangir, 13.11.02 Sungai Pagu, 13.11.03 Koto Parik Gadang Diateh, 13.11.04 Sangir Jujuan, 13.11.05 Sangir Batang Hari, 13.11.06 Pauh Duo, 13.11.07 Sangir Balai Janggo.

Coba items (written name, its sheet value shown beside it):

| # | Written | Right code | Feedback when wrong |
|---|---|---|---|
| 1 | Sangir (120) | 13.11.01 | "Sangir adalah 13.11.01. Kalau kodenya lain, 120 keluarga ini masuk ke kecamatan yang salah." |
| 2 | Kec. Sangir (85) | 13.11.01 | "'Kec.' hanya awalan. Ini Sangir juga, jadi 85 keluarga ini harus ikut dihitung di 13.11.01." |
| 3 | SANGIR (40) | 13.11.01 | "Huruf besar tidak mengubah tempatnya. Ini Sangir juga, 13.11.01, dan 40 keluarga ini ikut dihitung di sana." |
| 4 | Sangir Jujuan (70) | 13.11.04 | "Sangir Jujuan kecamatan lain. Kalau diberi kode Sangir, 70 keluarganya terhitung di Sangir." |
| 5 | Pauh Duo (90) | 13.11.06 | "Pauh Duo adalah 13.11.06. Kode lain memindahkan 90 keluarga ke kecamatan yang salah." |
| 6 | Sungai Pagu (150) | 13.11.02 | "Sungai Pagu adalah 13.11.02. Kode lain memindahkan 150 keluarga ke kecamatan yang salah." |
| T1 to T3 (transfer, last) | Caption "Satu lagi, dari kesehatan:" and table "Kasus diare menurut kecamatan" (Angka contoh): "Kec. Sungai Pagu" (22), "Sangir Batang Hari" (17), "PAUH DUO" (9) | 13.11.02, 13.11.05, 13.11.06 | One line per item in the same shape as above, naming the number of cases that would go to the wrong kecamatan |

Items 1 to 6 are shuffled once per visit with `practiceOrder`; T1 to T3 stay in this order, last.

Lihat question: "Kalau tiga tulisan Sangir digabung, kecamatan mana yang paling banyak penerimanya?" Choices: "Sungai Pagu, 150", "Sangir, 205", "Sangir, 245". Right: Sangir, 245. Sungai Pagu: "Itu peringkat tadi, saat Sangir terpecah menjadi tiga batang." 205: "Itu belum semua tulisan Sangir yang ada di tabel."

## Screens
All next actions use the frame's action bar; screens 2 to 5 have "Kembali". Kasus and Coba use the one-column stage, Lihat and Namai the wide one. The sheet and the chart stay on screen from Kasus through Lihat. There is no map.

### 1. Kasus
- Instruction: "Apakah keenam batang ini keenam kecamatan yang berbeda?" (the counts "Grafik ini punya enam batang, dan kabupaten punya tujuh kecamatan." sit in a material line above the chart) Choices: "Ya, enam kecamatan berbeda" and "Tidak, ada yang sama".
- Any answer is accepted (prediction). Dock: "Tidak. Sangir muncul tiga kali: 'Sangir', 'Kec. Sangir' dan 'SANGIR'. Tabel tidak bisa menggabungkannya otomatis."

### 2. Coba: kode untuk tiap tulisan
- Instruction: "Beri tiap tulisan nama wilayahnya kode yang benar." One written name at a time with its number; the seven codes below.
- Wrong: the pills lock for this item; the wrong-code line shows in the result area ("Kode itu milik kecamatan lain, jadi N keluarga (kasus in the health table) ini masuk ke kecamatan yang salah.", it never names the right code); "Lanjut" moves on and the item returns once at the end. The learner cannot pick another code right after a miss. Right: the code turns green with the same line as the reason ("Kenapa?"); the sheet row shows its code in a new column "Kode".
- The transfer items come last on their own table. No counter on screen (no eyebrow labels).

### 3. Lihat
- Instruction: the Lihat question (Data). "Lanjut" is disabled until right.
- Right: the three Sangir bars slide into one bar of 245, which is now the highest; the chart reorders to Sangir 245, Sungai Pagu 150, Pauh Duo 90, Sangir Jujuan 70. Dock: "Tepat! Jumlah seluruhnya tetap 555, tapi gambaran tiap kecamatan berubah total."

### 4. Namai
- Instruction: "Seret istilah yang pas ke titik-titik."
- Retrieval practice as in 0.1: each definition one at a time, in random order; the blank is the drop target; the two terms are small pills dragged into it (or tapped).
  - "Tanda berisi karakter yang menjadi rujukan identitas data yang unik, seperti 13.11.01 untuk Sangir, disebut ........." (Kode referensi; `modul-01:421`)
  - "Data yang disepakati untuk dipakai bersama oleh instansi pemerintah, seperti peta dasar Rupa Bumi Indonesia, disebut ........." (Data induk; `modul-01:425`)
- Wrong: the pill slides back; "Belum tepat. Coba lagi." with "Kenapa?" (for example "Itu data yang dipakai bersama, bukan tanda pengenalnya."). Right: the blank shows the term in green, "Tepat! Ini definisi <term>.", then "Berikutnya" (after the last one "Lihat ringkasan"). Then both term cards appear and "Lanjut" is enabled.

### 5. Simpan
- Takeaway card:
  - Title: "Satu nama untuk satu wilayah"
  - Rule: "Satu wilayah ditulis dengan satu kode resmi, bukan diketik bebas. Kode yang sama membuat tabel dari OPD mana pun bisa digabung tanpa salah hitung."
  - "Kamu baru belajar: kode referensi dan data induk, serta kode wilayah tiap kecamatan."

## Pack slot
Swap the recipients, the counts and the sector; the three Sangir variants ("Kec. X", capitals, plain) and the look-alike ("Sangir Jujuan") stay, and the merged total stays the highest. The transfer table always comes from a sector other than the pack's. Example, health: "Kasus diare menurut kecamatan".
