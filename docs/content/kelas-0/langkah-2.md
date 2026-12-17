# Langkah 0.2: Dari catatan ke angka

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | Counting records per group turns data into a statistic |
| Mechanic | Lembar (mini sheet) with a small recap table |
| Visual | A bar chart that grows as each recap cell is filled |
| Named at the end | Data vs statistik |
| Default pack | Health |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/ringkasan-pembelajaran-pss.md` section 01; UU 16/1997 definition of statistik |

## Data
Left: the register as Langkah 0.1 left it (8 rows). If the learner arrives here without 0.1, show the same 8 rows.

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

(`Jam` and `Umur` columns are hidden to keep the sheet small.)

Right: an empty recap table "Rekap kunjungan menurut kecamatan".

| Kecamatan | Jumlah kunjungan |
|---|---|
| Sangir | |
| Sangir Jujuan | |
| Sangir Balai Janggo | |
| Sangir Batang Hari | |
| Total | |

## Screens
### 1. Kasus
- Pandu: "Kepala Puskesmas bertanya: dari kecamatan mana saja pasien hari ini?"
- Stage: register on the left, empty recap on the right, an empty chart frame under the recap.

### 2. Coba: hitung per kecamatan
- Instruction: "Hitung baris yang kecamatannya Sangir, lalu ketik angkanya di rekap."
- Help: tapping a recap row highlights the matching rows in the register, so counting by eye is possible. A "Pakai rumus" hint shows `=COUNTIF(C2:C9;"Sangir")` for learners who know Excel.
- Accepted: Sangir 5, Sangir Jujuan 1, Sangir Balai Janggo 1, Sangir Batang Hari 1.
- Feedback on a wrong count: the register highlights the rows that match, "Coba hitung yang menyala."
- After Sangir is right, the remaining three rows ask for the same action with no new instruction.

### 3. Coba: total
- Instruction: "Isi Total. Hasilnya harus sama dengan jumlah baris di buku."
- Accepted: 8, typed or as `=SUM(B2:B5)`.
- Feedback if not 8: "Jumlah baris di buku ada 8. Cek lagi angka per kecamatan."

### 4. Lihat
- With each correct recap cell, one bar rises in the chart "Kunjungan menurut kecamatan, 16 Desember". The Sangir bar (5) stands out.
- When Total is 8, a check mark joins the register row count and the recap total: "8 baris = 8 kunjungan".
- Then the register scrolls fast to 412 rows with the caption "Sebulan nanti, bukumu sepanjang ini." The recap and chart stay 4 rows and 4 bars, with new illustrative values. Pandu: "Catatannya makin panjang, rekapnya tetap pendek."

### 5. Namai dan Simpan
- Namai: "Buku kunjungan berisi **data**: catatan per orang. Rekap per kecamatan adalah **statistik**: angka ringkas yang dihitung dari data untuk menjawab pertanyaan."
- Takeaway card:
  - Title: "Dari catatan ke angka"
  - Rule: "Data adalah catatan per kejadian; statistik adalah angka ringkasan dari data itu."
  - "Kamu baru belajar: menghitung catatan per kelompok mengubah data menjadi statistik."

## Pack slot
Swap the register and the grouping column. Example, social affairs: a list of 8 bansos recipients grouped by kecamatan.
