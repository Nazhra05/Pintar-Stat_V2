# Langkah 0.1: Data atau statistik?

Last updated: 2026-12-18. Authority: `D-32`, `D-33`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (rewritten after the pilot review).

| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | Things the agent handles every day are either raw records (data) or processed summaries (statistik) |
| Mechanic | Sort 6 cards into 2 trays |
| Visual | Each tray shows what its cards look like: a long raw list grows in "Belum diolah", a short summary (one number or one bar) appears in "Sudah diolah" |
| Named at the end | Data, statistik |
| Default pack | Health |
| Length | 5 screens, about 2 minutes |
| Grounding | `docs/kurikulum/ringkasan-pembelajaran-pss.md` section 01: data is "kumpulan fakta atau informasi mentah" (Perpres 39/2019); statistik is "data yang sudah diolah", "ringkasan dari suatu objek" (UU 16/1997) |

## Data
Two trays, captioned only in plain words at first:

| Tray | Caption | What its picture shows |
|---|---|---|
| A | "Belum diolah" | A stack of rows, one per person or event |
| B | "Sudah diolah" | One number or a small bar chart |

Six cards, shown one at a time, each with a small preview of what it looks like:

| # | Card | Preview | Tray |
|---|---|---|---|
| 1 | "Buku register kunjungan Puskesmas Sangir hari ini" | 8 rows: jam, nama (initials), layanan | A |
| 2 | "Jumlah kunjungan Puskesmas Sangir bulan Desember: 412" | One big number | B |
| 3 | "Formulir pendaftaran pasien Ny. S" | One filled form | A |
| 4 | "Persentase balita yang sudah diimunisasi di Sangir: 92%" | A percentage bar | B |
| 5 | "Catatan kehadiran posyandu, satu baris per ibu" | 6 rows with initials | A |
| 6 | "Rata-rata umur ibu hamil yang periksa bulan ini: 27 tahun" | One number with "tahun" | B |

## Screens
### 1. Kasus
- Pandu: "Setiap hari kamu memegang banyak catatan dan angka. Tidak semuanya sama."
- Stage: the two empty trays and card 1 with its preview.

### 2. Coba: pilah enam kartu
- Instruction: "Seret kartu ke kotak yang pas: masih mentah, atau sudah diringkas?"
- The two trays are the piles at the top of the screen (one component, not a second set of trays below): drag the card up onto a pile, or press the pile's button to place it (keyboard and screen reader path).
- Feedback on a wrong tray, next to the tray:
  - A card from A placed in B: "Ini masih catatan satu per satu. Belum ada yang dihitung atau diringkas."
  - A card from B placed in A: "Ini sudah satu angka ringkas. Catatan aslinya sudah dihitung."
- Retry rule as in `docs/content/README.md` (message, then hint, then the right tray is highlighted).

### 3. Lihat
- With each right card, the tray picture grows: tray A gets more rows (the pile gets long), tray B gets one more short summary chip.
- After the sixth card, both trays sit side by side. Pandu: "Yang kiri panjang dan mentah. Yang kanan pendek dan sudah diringkas."
- Learner action: a check question "Mana yang menjawab 'Berapa kunjungan bulan ini?' paling cepat?" with two choices: "Buku register" or "Angka 412". Answer: "Angka 412". Feedback on the wrong choice: "Bisa, tapi kamu harus menghitung 412 baris dulu."

### 4. Namai
- The tray captions turn into their names:
  - A: "**Data**: kumpulan fakta atau catatan yang masih mentah, belum diolah."
  - B: "**Statistik**: data yang sudah diolah menjadi ringkasan, misalnya jumlah, persentase, atau rata-rata."
- Pandu: "Langkah berikutnya, kamu sendiri yang mengolah data menjadi statistik."

### 5. Simpan
- Takeaway card:
  - Title: "Data atau statistik?"
  - Rule: "Data adalah catatan mentah yang belum diolah. Statistik adalah data yang sudah diolah menjadi ringkasan."
  - "Kamu baru belajar: membedakan data dan statistik di pekerjaanmu sehari-hari."

## Pack slot
Swap cards 1 to 6 per sector, keeping three raw records and three summaries. Example, education: "Daftar hadir siswa kelas 4 hari ini" (A), "Jumlah siswa SD di Sangir tahun ini: 2.140" (B).
