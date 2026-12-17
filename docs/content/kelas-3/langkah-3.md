# Langkah 3.3: Judul, satuan, tahun, sumber

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 3, Menyajikan Data |
| Idea | A table needs a title, unit, year and source so a stranger reads it the way you meant |
| Mechanic | Kartu formulir (form card) with 4 fields |
| Visual | A stranger's question bubbles pop over the table; each filled field answers one |
| Named at the end | Interpretabilitas (bridge to metadata, Kelas 6) |
| Default pack | Public works (the road table of Langkah 1.2) |
| Length | 4 screens, about 2 minutes |
| Grounding | `docs/kurikulum/modul-02-kualitas-data.md` (interpretabilitas); `docs/kurikulum/modul-01-satu-data-indonesia.md` (metadata) |

## Data
The table from Langkah 1.2 after the fix, stripped of its title and header unit:

| Kecamatan | Panjang |
|---|---|
| Sangir | 118.400 |
| Sungai Pagu | 96.700 |
| Sangir Balai Janggo | 71.500 |
| Sangir Jujuan | 64.200 |
| Sangir Batang Hari | 58.900 |
| Pauh Duo | 52.600 |
| Koto Parik Gadang Diateh | 47.300 |

Four question bubbles over the table, from "Staf baru" (an avatar):
1. "Ini angka apa?"
2. "Satuannya apa: meter, km?"
3. "Ini tahun berapa?"
4. "Datanya dari mana?"

## Screens
### 1. Kasus
- Pandu: "Tabel ini dikirim tanpa keterangan. Staf baru yang menggantikanmu membacanya dan bingung."
- Stage: the bare table with the four bubbles.

### 2. Coba: lengkapi kartu tabel
- Instruction: "Isi empat kolom di kartu ini. Setiap isian menjawab satu pertanyaan."
- Fields and acceptance:
  - "Judul": free text that names the measure and the breakdown. Accepted if it contains "jalan" and "kecamatan" (case-insensitive). Suggested: "Panjang jalan kabupaten kondisi baik menurut kecamatan".
  - "Satuan": pick from "meter, km, ha, orang, %". Accepted: meter.
  - "Tahun": 4 digits. Accepted: 2025.
  - "Sumber": free text, prefilled hint from the learner's OPD profile, for example "Dinas PUPR Kabupaten Solok Selatan". Accepted if not empty.
- Feedback on a field that does not pass, next to the field: "Judul perlu menyebut apa yang diukur dan dibagi menurut apa." / "Lihat angkanya: 118.400 untuk satu kecamatan. Satuan apa yang masuk akal?"

### 3. Lihat
- Each accepted field pops its bubble and writes itself into the table: the title above, "(m)" in the header, "2025" in the title, "Sumber: ..." in a footer line.
- When all four are done, the avatar shows a check: "Sekarang saya paham."

### 4. Namai dan Simpan
- Namai: "Mudahnya data dipahami orang lain dengan benar disebut **interpretabilitas**. Keterangan seperti judul, satuan, tahun dan sumber adalah awal dari **metadata**, yang kamu pelajari lengkap di Kelas 6."
- Takeaway card:
  - Title: "Judul, satuan, tahun, sumber"
  - Rule: "Setiap tabel yang keluar dari mejamu punya judul, satuan, tahun dan sumber."
  - "Kamu baru belajar: interpretabilitas, dan empat keterangan wajib di setiap tabel."

## Pack slot
Swap the bare table for the pack's table from Kelas 1. The four fields stay the same.
