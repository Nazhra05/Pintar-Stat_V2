# Langkah 2.4: Naik berapa?

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 2, Angka Ringkasan |
| Idea | Change can be told as a difference or as a percentage of the earlier year; they can rank things differently |
| Mechanic | Lembar (mini sheet): fill a difference column and a percent change column |
| Visual | A slope chart (line from 2024 to 2025 per kecamatan) with labels |
| Named at the end | Perubahan (selisih), pertumbuhan (persen) |
| Default pack | Agriculture |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/ringkasan-pembelajaran-pss.md` (statistik deskriptif) |

## Data
Sheet title: "Produksi padi menurut kecamatan (ton)"

| | A Kecamatan | B 2024 | C 2025 | D Selisih | E Perubahan (%) |
|---|---|---|---|---|---|
| 2 | Sangir | 12.400 | 13.020 | | |
| 3 | Sungai Pagu | 9.800 | 9.310 | | |
| 4 | Pauh Duo | 3.200 | 3.840 | | |
| 5 | Sangir Batang Hari | 5.000 | 5.250 | | |

Answers: D = +620, -490, +640, +250. E = +5,0, -5,0, +20,0, +5,0.

## Screens
### 1. Kasus
- Pandu: "Laporan akhir tahun bertanya: produksi padi naik berapa?"
- Stage: the sheet and an empty slope chart with two axes, "2024" and "2025".

### 2. Coba: selisih
- Instruction: "Isi Selisih untuk Sangir: 2025 dikurangi 2024. Ketik =C2-B2 atau angkanya."
- Accepted: 620. The learner fills D3 to D5 without a new instruction (the fill handle is available: drag D2 down).
- Feedback if the learner types 2024 minus 2025 (-620): "Tandanya terbalik. Kurangi tahun lalu dari tahun ini."
- Visual: each filled row draws its line on the slope chart; Sungai Pagu slopes down in a different colour and with a "turun" label (not colour alone).

### 3. Coba: persen perubahan
- Pandu: "Pauh Duo naik 640 ton, hampir sama dengan Sangir. Tapi Pauh Duo jauh lebih kecil."
- Instruction: "Isi Perubahan (%) untuk Sangir: selisih dibagi produksi 2024, dikali 100. Ketik =D2/B2*100."
- Accepted: 5 (or 5,0); then E3 to E5.
- Feedback if divided by 2025 (4,8 for Sangir): "Persen perubahan dihitung dari tahun awal, 2024."

### 4. Lihat
- A switch above the slope chart, "Selisih (ton) | Perubahan (%)", re-labels the lines and reorders a small ranking beside it:
  - by Selisih: Pauh Duo +640, Sangir +620, Sangir Batang Hari +250, Sungai Pagu -490
  - by Perubahan: Pauh Duo +20%, Sangir +5%, Sangir Batang Hari +5%, Sungai Pagu -5%
- Pandu: "Sangir dan Sangir Batang Hari sama-sama tumbuh 5%, padahal selisihnya 620 dan 250 ton."

### 5. Namai dan Simpan
- Namai: "**Perubahan** (selisih) adalah angka tahun ini dikurangi tahun lalu, dalam satuan aslinya. **Pertumbuhan** adalah selisih itu dibagi angka tahun lalu, dalam persen."
- Takeaway card:
  - Title: "Naik berapa?"
  - Rule: "Selisih = baru - lama. Pertumbuhan = selisih / lama x 100%. Tulis keduanya, dan sebutkan tahun awalnya."
  - "Kamu baru belajar: perubahan dan pertumbuhan."

## Pack slot
Swap the measure and the two years. Example, population: "Jumlah penduduk 2024 dan 2025 per kecamatan".
