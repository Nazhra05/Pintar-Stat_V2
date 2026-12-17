# Langkah 1.2: Satuan yang sama

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` sections 6 and 8 (first build, `L-20`). Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 1, Tabel yang Rapi |
| Idea | Every row in a column uses the same unit, and the unit is written in the header |
| Mechanic | Lembar (mini sheet) with a linked bar chart and total |
| Visual | A dwarf bar grows to its true height; the total jumps; a column-wide unit switch keeps the chart shape |
| Named at the end | Satuan |
| Default pack | Public works ("panjang jalan kabupaten"); health variant below |
| Length | 5 screens, about 2 minutes |
| Grounding | `docs/kurikulum/modul-01-satu-data-indonesia.md` (Standar Data: ukuran dan satuan); blueprint section 3 example ("Kolom B masih km") |

## Data
Sheet title: "Panjang jalan kabupaten kondisi baik menurut kecamatan, 2025"

| | A Kecamatan | B Panjang (m) |
|---|---|---|
| 2 | Sangir | 118.400 |
| 3 | Sungai Pagu | 96.700 |
| 4 | Sangir Balai Janggo | 71.500 |
| 5 | Sangir Jujuan | 64.200 |
| 6 | Sangir Batang Hari | 58.900 |
| 7 | Pauh Duo | 52,6 |
| 8 | Koto Parik Gadang Diateh | 47.300 |
| 9 | Total | `=SUM(B2:B8)` shows **457.052,6** |

Linked bar chart, sorted as the sheet. The Pauh Duo bar is a sliver, almost invisible.

## Screens
### 1. Kasus
- Pandu: "Menurut grafik ini, Pauh Duo hampir tidak punya jalan bagus. Benarkah?"
- Stage: sheet and chart side by side (stacked on mobile, chart first). The Pauh Duo bar pulses once.

### 2. Coba: samakan satuan
- Instruction: "Kolom B dalam meter. Baris Pauh Duo masih km. Ubah ke meter: ketik =B7*1000 atau angkanya langsung."
- Accepted: `52600`, `52.600`, or a formula that evaluates to 52.600 (`=B7*1000`, `=52,6*1000`).
- Feedback:
  - 5.260 (multiplied by 100): "Masih terlalu kecil. 1 km = 1.000 m."
  - 52,6 left as is or 0,0526: "Itu masih km (atau lebih kecil). Kalikan dengan 1.000."
  - Any other number: "Ubah 52,6 km ke meter: 52,6 x 1.000."

### 3. Lihat
- The Pauh Duo bar grows from a sliver to its true height (52.600), next to Sangir Batang Hari.
- The total animates from 457.052,6 to **509.600**.
- Pandu: "Satu sel dengan satuan berbeda membuat Pauh Duo hampir hilang dari grafik, dan total kurang 52 km."

### 4. Coba: satuan boleh diganti, asal semua sama
- Instruction: "Ganti satuan seluruh kolom ke km."
- Control: a switch above column B, "m | km". Switching rewrites every value (`118,4`, `96,7`, `71,5`, `64,2`, `58,9`, `52,6`, `47,3`; total `509,6`) and the header to "Panjang (km)".
- Visual: the bars keep exactly the same shape; only the axis labels change. Pandu: "Bentuk grafiknya sama. Yang penting satu satuan untuk satu kolom, dan tertulis di judul."

### 5. Namai dan Simpan
- Namai: "Ukuran yang dipakai untuk menyatakan angka, seperti meter atau kilometer, disebut **satuan**. Satu kolom memakai satu satuan, dan satuannya ditulis di judul kolom."
- Takeaway card:
  - Title: "Satuan yang sama"
  - Rule: "Satu kolom, satu satuan, tertulis di judul. Ubah dulu nilai yang berbeda sebelum menjumlah."
  - "Kamu baru belajar: satuan, dan bahwa 52,6 km = 52.600 m."

## Pack slot
Swap the measured thing and the stray unit; the conversion stays x 1.000 or / 1.000. Health variant: "Jarak rata-rata rumah ke Puskesmas (m)" where one row is in km; agriculture variant: "Luas tanam (m2)" is not used because the factor is 10.000, which adds a second idea.
