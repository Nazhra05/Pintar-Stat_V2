# Langkah 0.1: Satu baris, satu kejadian

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | A register the agent already keeps is data: each row records one event |
| Mechanic | Lembar (mini sheet) |
| Visual | A row counter and a strip of person icons, one icon per row |
| Named at the end | Data, record (baris data) |
| Default pack | Health |
| Length | 5 screens, about 2 minutes |
| Grounding | `docs/kurikulum/ringkasan-pembelajaran-pss.md` section 01 (data, statistik) |

## Data
Sheet title: "Register Kunjungan Puskesmas Sangir, 16 Desember"

| No | Jam | Nama | Umur | Kecamatan | Layanan |
|---|---|---|---|---|---|
| 1 | 08.10 | Ny. S | 27 | Sangir | Periksa hamil |
| 2 | 08.25 | An. F | 1 | Sangir | Imunisasi |
| 3 | 08.40 | Tn. H | 56 | Sangir Jujuan | Berobat umum |
| 4 | 09.05 | Ny. R dan An. D | 31 dan 2 | Sangir | KB dan Imunisasi |
| 5 | 09.30 | Tn. A | 44 | Sangir Balai Janggo | Berobat umum |

## Screens
### 1. Kasus
- Pandu: "Ini buku kunjungan hari ini. Dua pasien baru saja datang."
- Stage: the sheet above, and two paper slips beside it:
  - "10.15, Ny. M, 23 th, Sangir Batang Hari, Periksa hamil"
  - "10.40, An. K, 4 th, Sangir, Berobat umum"
- Counter above the sheet: "Baris terisi: 5".

### 2. Coba: catat dua slip
- Instruction: "Ketik isi tiap slip di baris kosong, satu slip satu baris."
- The sheet has two empty rows (No 6 and 7) with the cursor in `Jam`.
- Accepted: each slip's five values in the right columns; small spelling slips in `Nama` are accepted, the `Kecamatan` cell offers autocomplete from the 7 names.
- Feedback if both slips go into one row: "Dua orang, dua kejadian. Pakai satu baris untuk tiap slip."
- Visual: on each completed row the counter goes up and one person icon appears in the strip: "Baris terisi: 7".

### 3. Coba: pecah baris yang berisi dua orang
- Pandu: "Hari ini yang datang 8 orang, tapi barismu baru 7. Coba lihat baris 4."
- Instruction: "Baris 4 berisi dua orang. Pisahkan jadi dua baris: Ny. R (31, KB) dan An. D (2, Imunisasi)."
- Interaction: the learner right-clicks or long-presses row 4 and picks "Sisipkan baris di bawah", then moves An. D and her values into the new row.
- Accepted: row 4 = `Ny. R | 31 | Sangir | KB`, new row 5 = `An. D | 2 | Sangir | Imunisasi`; `Jam` 09.05 on both.
- Feedback if one value still holds "dan": highlight that cell, "Masih ada dua nilai di sel ini."

### 4. Lihat
- Counter: "Baris terisi: 8", and the icon strip now shows 8 people, each linked to its row (hover or tap a row and its icon lights up).
- Pandu: "Sekarang satu baris sama dengan satu kunjungan. Menghitung kunjungan cukup menghitung baris."
- A small question card: "Berapa yang datang untuk Imunisasi?" The learner taps the answer from 1, 2, 3. Answer: 2 (An. F, An. D). Before the split this would have been unclear, so the card says: "Sebelum dipisah, An. D tersembunyi di baris Ny. R."

### 5. Namai dan Simpan
- Namai: "Setiap baris yang kamu isi adalah satu **record**: catatan tentang satu kejadian. Kumpulan record seperti buku ini disebut **data**."
- Takeaway card:
  - Title: "Satu baris, satu kejadian"
  - Rule: "Catat setiap kejadian di barisnya sendiri; satu sel hanya berisi satu nilai."
  - "Kamu baru belajar: buku catatanmu adalah data, dan setiap barisnya adalah record."

## Pack slot
Swap the register (title, `Layanan` values, the slips) per sector. Example, education: "Buku tamu layanan mutasi siswa, Dinas Pendidikan", with a row that holds two siblings.

The register after this Langkah (8 rows) is the starting data of Langkah 0.2.
