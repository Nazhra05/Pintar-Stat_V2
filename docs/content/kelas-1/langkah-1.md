# Langkah 1.1: Satu sel, satu nilai

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 1, Tabel yang Rapi |
| Idea | A number cell holds only the number, and a label cell holds only one name; otherwise sums and charts silently go wrong |
| Mechanic | Lembar (mini sheet) with a live `SUM` and a linked bar chart |
| Visual | The total jumps to the right value; missing bars appear; one combined bar splits into two |
| Named at the end | Tabel rapi (tidy data) |
| Default pack | Education |
| Length | 5 screens, about 3 minutes |
| Grounding | `research/` defect list (merged cells, text in number cells); `docs/kurikulum/modul-01-satu-data-indonesia.md` interoperability principle (machine-readable data) |

## Data
Sheet title: "Jumlah SD negeri menurut kecamatan, 2025"

| | A Kecamatan | B Jumlah SD negeri |
|---|---|---|
| 2 | Sangir | 28 sekolah |
| 3 | Sangir Jujuan | 14 sekolah |
| 4 | Sangir Balai Janggo | 13 |
| 5 | Sangir Batang Hari | 15 sekolah |
| 6 | Sungai Pagu | 24 |
| 7 | Pauh Duo dan Koto Parik Gadang Diateh | 31 |
| 8 | Total | `=SUM(B2:B7)` shows **68** |

Linked bar chart: bars only for rows 4, 6 and 7 (text cells draw no bar, exactly as Excel would).

## Screens
### 1. Kasus
- Pandu: "Kabid minta total SD negeri. Rumusnya sudah ada, tapi hasilnya 68. Terasa terlalu kecil?"
- Stage: the sheet, the chart with three bars and three empty slots marked "?".

### 2. Coba: buang teks dari sel angka
- Instruction: "Sel B2 berisi '28 sekolah'. Hapus kata 'sekolah' sehingga tinggal 28."
- Accepted: 28 in B2; then the same for B3 (14) and B5 (15) without a new instruction.
- Feedback if the learner types "28 sekolah" again or "28 sklh": "Sel angka hanya berisi angka. Satuannya ditulis di judul kolom."
- Visual per fix: the cell turns from left-aligned (text) to right-aligned (number), its bar rises, and the total updates: 68, then 96, 110, 125.

### 3. Coba: satu nama per sel
- Pandu: "Totalnya sudah benar, 125. Tapi baris 7 berisi dua kecamatan."
- A note card beside the sheet: "Dari laporan: Pauh Duo 13 sekolah, Koto Parik Gadang Diateh 18 sekolah."
- Instruction: "Pecah baris 7 menjadi dua baris, satu untuk tiap kecamatan."
- Accepted: `Pauh Duo | 13` and `Koto Parik Gadang Diateh | 18` in two rows; the `SUM` range grows to cover both.
- Feedback if the two numbers do not add up to 31: "Jumlah keduanya harus tetap 31."

### 4. Lihat
- The single combined bar splits into two bars; the chart now has 7 bars, one per kecamatan.
- The total stays 125. Pandu: "Totalnya tidak berubah, tapi sekarang setiap kecamatan terlihat."
- A side-by-side strip "Sebelum: 68, 6 batang" and "Sesudah: 125, 7 batang".

### 5. Namai dan Simpan
- Namai: "Tabel yang setiap selnya berisi satu nilai, setiap kolomnya satu hal, dan setiap barisnya satu unit disebut **tabel rapi** (tidy data). Komputer bisa menjumlah dan menggambar tabel seperti ini tanpa salah."
- Takeaway card:
  - Title: "Satu sel, satu nilai"
  - Rule: "Sel angka hanya berisi angka; satuan di judul kolom; satu baris untuk satu unit."
  - "Kamu baru belajar: tabel rapi, dan kenapa '28 sekolah' membuat total salah tanpa peringatan."

## Pack slot
Swap the counted object and the text suffix. Example, health: "Jumlah posyandu", with cells like "12 pos".
