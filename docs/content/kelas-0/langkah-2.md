# Langkah 0.2: Mengolah data jadi statistik

Last updated: 2026-12-18. Authority: `D-32`, `D-33`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: card approved by the owner 2026-12-18 (D-35); audit fixes applied to the screens below.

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
Layout: the stage is centered; screens 1 to 4 (except the bansos beat) use the two-column `wide` stage. Phone shows the register on top and the recap below; desktop shows the register left and the recap right. Each recap row is kecamatan, the typed number, and an ink-style bar (navy outline, flat fill, hard offset shadow; first row orange) that grows when the row is correct, so there is no separate chart. The register is never a scroll area: all 8 rows show on screens 1 and 2 (columns Nama, Kecamatan, Layanan, with column letters and row numbers), and from screen 3 on it collapses to the book illustration (`public/illustrations/kelas-0/buku-register.svg`) with the counter. Every beat fits above the dock at 390x844. The dock carries Pandu's line and the buttons "Periksa" and "Lanjut"; screens 2 to 4 also have "Kembali" (state kept). Choice feedback (Kasus reveal, Lihat predict) shows in the dock; typed-cell feedback stays under the cell. Kasus guesses and Lihat choices are a 2x2 grid, max 520px; the selected guess uses the blue outline only.

### 1. Kasus
- Pandu (prediction, `KASUS_02_QUESTION`): "Kepala Puskesmas bertanya: dari kecamatan mana pasien terbanyak hari ini? Tebak dulu."
- Stage: full register and four kecamatan buttons. Any guess is accepted; "Lanjut" appears after a guess, and Pandu says "Ayo buktikan tebakanmu. Kita hitung dari buku."
- The guess is proven on screen 3 once the total is right (`kasus02Reveal`): "Tebakanmu Sangir, dan rekapmu membuktikannya: 5 pasien." or "Tebakanmu <kecamatan>. Rekapmu menunjukkan Sangir paling banyak: 5 pasien."
- Below 390px the register cells wrap instead of being clipped.

### 2. Coba: hitung per kecamatan
- Pandu changes per kecamatan: "Hitung pasien dari {kecamatan} di buku, lalu ketik angkanya." After the last row: "Semua kecamatan sudah kamu hitung. Lanjut ke Total."
- No highlight and no hint: the learner reads the register and counts on their own (owner, 2026-12-18). Enter or "Periksa" checks; focus moves to the next input.
- Accepted: Sangir 5, Sangir Jujuan 1, Sangir Balai Janggo 1, Sangir Batang Hari 1. Rows open one at a time.
- Feedback on a wrong count sits under the row: "Belum pas. Kalau angka ini salah, kepala Puskesmas salah membaca dari kecamatan mana pasien paling banyak. Hitung lagi pasien dari <kecamatan>." The third wrong attempt fills in the right number.
- Visual: the row's bar grows with each right count; the Sangir bar is orange.

### 3. Coba: total
- Pandu: "Jumlahkan angka rekapmu, lalu ketik di Total."
- The register is collapsed; its counter "Baris di buku" stays hidden until the right total, so 8 cannot be copied. A Total row joins the recap. Accepted: 8.
- Feedback if not 8: "Belum pas. Kalau totalnya salah, rekap tidak cocok dengan isi buku. Jumlahkan lagi angka di rekap."
- After the right total: the counter appears and a check mark joins "8 baris = 8 kunjungan".

### 4. Lihat (three beats that replace each other)
- Beat A, predict: Pandu asks "Sebulan nanti bukunya 412 baris. Rekapnya jadi berapa baris?"; the collapsed register shows "Baris di buku 8", the 4-row recap stays, and two choices "Tetap 4 baris" or "412 baris" sit below. Wrong feedback (in the dock): "Rekap tetap satu baris per kecamatan. Yang bertambah hanya angkanya." A right choice starts beat B.
- Beat B, month: the counter runs from 8 to 412 with the caption "Sebulan nanti, bukumu sepanjang ini."; the recap keeps 4 rows and its numbers and bars become large and rescale (Sangir 236, Sangir Jujuan 58, Sangir Balai Janggo 61, Sangir Batang Hari 57). Pandu: "Datanya makin panjang, statistiknya tetap pendek dan langsung menjawab pertanyaan." "Lanjut" appears when the count ends.
- Beat C, transfer, on its own view: Pandu "Coba di data lain: berapa penerima bansos dari Sangir?" A 5-row list "Daftar penerima bansos" (Nama, Kecamatan: Tn. B Sangir, Ny. L Pauh Duo, Tn. J Sangir, Ny. W Sungai Pagu, Tn. Y Sangir), the question "Berapa penerima dari Sangir?" and an input. Accepted: 3. Feedback if not 3: "Belum pas. Kalau salah, bantuan untuk Sangir ikut salah hitung. Hitung lagi baris yang kecamatannya Sangir." Retry rule as in `docs/content/README.md`.

### 5. Namai dan Simpan
- Namai, at the key text size above the takeaway card: "Menghitung dan meringkas catatan disebut **mengolah data**. Hasil olahannya, seperti rekap ini, adalah **statistik**."
- Takeaway card:
  - Title: "Mengolah data jadi statistik"
  - Rule: "Hitung catatan per kelompok, pastikan totalnya sama dengan jumlah catatan. Hasilnya statistik yang menjawab pertanyaan."
  - "Kamu baru belajar: mengolah data mentah menjadi statistik yang bisa dibaca orang lain."

## Pack slot
Swap the register and the grouping column. Example, social affairs: a list of 8 bansos recipients grouped by kecamatan.
