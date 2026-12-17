# Langkah 1.4: Tidak melapor bukan nol

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 1, Tabel yang Rapi |
| Idea | A unit that has not reported is unknown, not zero; typing 0 hides the gap and bends the summary |
| Mechanic | Lembar (mini sheet) with a live total, average and reporting count |
| Visual | Map: a dark "0" becomes a hatched "?"; the average marker moves; a late report fills the gap |
| Named at the end | Data hilang (missing data), kelengkapan unit |
| Default pack | Agriculture |
| Length | 5 screens, about 3 minutes |
| Grounding | `research/` defect list (non-reporting units typed as zero); `docs/kurikulum/modul-02-kualitas-data.md` quality dimension of completeness |

## Data
Sheet title: "Luas tanam padi menurut kecamatan, November (ha)"

| | A Kecamatan | B Luas tanam (ha) | C Catatan |
|---|---|---|---|
| 2 | Sangir | 410 | |
| 3 | Sangir Jujuan | 220 | |
| 4 | Sangir Balai Janggo | 180 | |
| 5 | Sangir Batang Hari | 0 | |
| 6 | Sungai Pagu | 520 | |
| 7 | Pauh Duo | 300 | |
| 8 | Koto Parik Gadang Diateh | 250 | |

Under the sheet, three live cells:
- "Total" `=SUM(B2:B8)`: **1.880**
- "Rata-rata per kecamatan" `=AVERAGE(B2:B8)`: **268,6**
- "Kecamatan melapor" `=COUNT(B2:B8)` of 7: **7 dari 7**

Map: Sangir Batang Hari is drawn in the lightest shade with "0".

## Screens
### 1. Kasus
- Pandu: "Penyuluh Sangir Batang Hari belum mengirim laporan. Operator mengetik 0 supaya tabelnya penuh."
- Stage: sheet, the three live cells, and the map.

### 2. Coba: kosongkan dan beri catatan
- Instruction: "Hapus 0 di B5 sehingga selnya kosong. Lalu ketik 'belum lapor' di C5."
- Accepted: B5 empty and C5 non-empty (any wording; "belum lapor" is suggested).
- Feedback if B5 gets a dash, "-" or "belum": "Keterangan ditulis di kolom Catatan. Sel angkanya dibiarkan kosong."

### 3. Lihat
- "Kecamatan melapor" changes to **6 dari 7**.
- "Rata-rata per kecamatan" moves from 268,6 to **313,3**, because the average now uses only the 6 that reported.
- The map turns Sangir Batang Hari from "0" to a hatched "?" with "Belum lapor".
- The total stays 1.880, now labelled "dari 6 kecamatan".
- Pandu: "Angka 0 berkata 'tidak ada yang tanam'. Sel kosong berkata 'belum tahu'. Itu dua hal yang berbeda."

### 4. Coba: laporan susulan datang
- A slip arrives: "Sangir Batang Hari, November: 190 ha."
- Instruction: "Isi B5 dengan 190 dan hapus catatannya."
- Visual: total **2.070**, average **295,7**, "7 dari 7", the map fills. A small line under the total: "Dengan angka 0 tadi, total kurang 190 ha."

### 5. Namai dan Simpan
- Namai: "Nilai yang belum diketahui disebut **data hilang** (missing). Berapa unit yang sudah melapor dari yang seharusnya disebut **kelengkapan unit**. Keduanya harus terlihat, bukan ditutup dengan 0."
- Takeaway card:
  - Title: "Tidak melapor bukan nol"
  - Rule: "Kosongkan sel yang belum ada laporannya, tulis alasannya di catatan, dan sebutkan berapa unit yang sudah melapor."
  - "Kamu baru belajar: data hilang dan kelengkapan unit."

## Pack slot
Swap the reporting units and the measure. Example, health: "Laporan bulanan 7 Puskesmas: jumlah persalinan", one Puskesmas not reported.
