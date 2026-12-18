# Langkah 0.2: Mengolah data jadi statistik

Last updated: 2026-12-18. Authority: `D-32`, `D-33`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (rewritten after the pilot review).

| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | Counting raw records per group is processing (mengolah); the result is a statistic |
| Mechanic | Lembar (mini sheet): count by eye and type the number; no formulas (this Langkah teaches processing, not Excel) |
| Visual | A bar chart that grows with each right count, and a total that must match the number of rows |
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

Right: an empty recap "Rekap kunjungan menurut kecamatan" (Sangir, Sangir Jujuan, Sangir Balai Janggo, Sangir Batang Hari, Total) and an empty chart "Kunjungan menurut kecamatan, 16 Desember".

## Screens
### 1. Kasus
- Pandu: "Kepala Puskesmas bertanya: dari kecamatan mana saja pasien hari ini? Buku ini belum bisa menjawab dengan cepat."
- Stage: register, empty recap, empty chart frame.

### 2. Coba: hitung per kecamatan
- Instruction: "Hitung pasien dari Sangir di buku, lalu ketik angkanya."
- No highlight and no hint: the learner reads the register and counts on their own (owner, 2026-12-18).
- The learner types a whole number. No formula hint is shown; a formula is not needed and not taught here.
- Accepted: Sangir 5, Sangir Jujuan 1, Sangir Balai Janggo 1, Sangir Batang Hari 1. After Sangir is right, the next three open with no new instruction.
- Feedback on a wrong count, next to the cell: "Belum pas. Hitung lagi pasien dari <kecamatan> di buku." The third wrong attempt fills in the right number.
- Visual: with each right count one bar rises; the Sangir bar stands out.

### 3. Coba: total
- Instruction: "Isi Total. Jumlahnya harus sama dengan banyaknya baris di buku."
- Accepted: 8.
- Feedback if not 8: "Buku berisi 8 baris. Cek lagi angka per kecamatan."
- Visual: a check mark joins the register row count and the recap total: "8 baris = 8 kunjungan".

### 4. Lihat
- The register runs fast to 412 rows with the caption "Sebulan nanti, bukumu sepanjang ini." The recap and chart keep 4 rows and 4 bars with new illustrative values (Sangir 236, Sangir Jujuan 58, Sangir Balai Janggo 61, Sangir Batang Hari 57).
- Pandu: "Datanya makin panjang, statistiknya tetap pendek dan langsung menjawab pertanyaan."

### 5. Namai dan Simpan
- Namai: "Menghitung dan meringkas catatan disebut **mengolah data**. Hasil olahannya, seperti rekap dan grafik ini, adalah **statistik**."
- Takeaway card:
  - Title: "Mengolah data jadi statistik"
  - Rule: "Hitung catatan per kelompok, pastikan totalnya sama dengan jumlah catatan. Hasilnya statistik yang menjawab pertanyaan."
  - "Kamu baru belajar: mengolah data mentah menjadi statistik yang bisa dibaca orang lain."

## Pack slot
Swap the register and the grouping column. Example, social affairs: a list of 8 bansos recipients grouped by kecamatan.
