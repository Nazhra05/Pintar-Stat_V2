# Langkah 2.1: Total yang cocok

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 2, Angka Ringkasan |
| Idea | Totals must agree both ways: across each row and down each column; a mismatch points to the cell that is wrong |
| Mechanic | Lembar (mini sheet) with check marks per row and per column |
| Visual | A check or cross on every row and on the grand total; a stacked bar chart per kecamatan (L and P) |
| Named at the end | Jumlah, konsistensi (cek silang) |
| Default pack | Education |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/modul-02-kualitas-data.md` (akurasi, konsistensi); `research/` defect list (typed totals that disagree) |

## Data
Sheet title: "Jumlah murid SD menurut kecamatan dan jenis kelamin, 2025"

| | A Kecamatan | B Laki-laki | C Perempuan | D Jumlah |
|---|---|---|---|---|
| 2 | Sangir | 1.240 | 1.198 | 2.438 |
| 3 | Sangir Jujuan | 610 | 587 | 1.197 |
| 4 | Sungai Pagu | 1.105 | 1.090 | 2.159 |
| 5 | Pauh Duo | 702 | 688 | 1.390 |
| 6 | Total | 3.657 | 3.563 | 7.220 |

All values are typed (no formulas), as in many OPD files. D4 holds a transposed typo: the true sum is 2.195.

Checks:
- Row check: B + C = D for each kecamatan.
- Column check: the sum of D2:D5 = D6. Typed values give 7.184, not 7.220.

## Screens
### 1. Kasus
- Pandu: "Tabel ini akan dikirim. Semua angkanya diketik tangan. Apakah totalnya cocok?"
- Stage: the sheet, with an empty check column E and an empty check row 7.

### 2. Coba: tambahkan cek
- Instruction: "Tekan 'Cek baris' untuk menjumlah Laki-laki dan Perempuan di tiap baris."
- Pressing it fills E2:E5 with `=B2+C2` and so on, and marks each row with a check or a cross. Row 4 gets a cross: "1.105 + 1.090 = 2.195, tertulis 2.159."
- A second button "Cek kolom" fills row 7 with `=SUM(B2:B5)` etc. B and C get checks; D gets a cross: "Dijumlah 7.184, tertulis 7.220."
- Pandu: "Dua cek menunjuk ke tempat yang sama: Sungai Pagu."

### 3. Coba: perbaiki
- Instruction: "Perbaiki D4. Ketik angka yang benar, atau rumus =B4+C4."
- Accepted: 2.195 or `=B4+C4`.
- Feedback if the learner edits D6 instead: "Total keseluruhan sudah benar. Yang salah ada di salah satu baris."

### 4. Lihat
- Every row and the total turn to checks. The column check now reads "7.220 = 7.220".
- In the stacked bar chart (L and P per kecamatan, with the typed Jumlah as the label on top), the Sungai Pagu label changes from 2.159 to 2.195 and now matches the height of its stacked parts. Before the fix the label sat visibly below the top of the bar.
- Pandu: "Angka yang diketik bisa tertukar. Rumus dan cek silang menangkapnya sebelum orang lain melihat."

### 5. Namai dan Simpan
- Namai: "**Jumlah** di tabel harus cocok ke dua arah: per baris dan per kolom. Memeriksa keduanya disebut **cek silang**, dan tabel yang lulus disebut **konsisten**."
- Takeaway card:
  - Title: "Total yang cocok"
  - Rule: "Gunakan rumus untuk jumlah. Sebelum kirim, cek baris dan kolom; angka yang tidak cocok menunjuk sel yang salah."
  - "Kamu baru belajar: jumlah dan konsistensi lewat cek silang."

## Pack slot
Swap the breakdown (L/P can become Negeri/Swasta or two age groups). Example, population: "Penduduk menurut kecamatan dan jenis kelamin".
