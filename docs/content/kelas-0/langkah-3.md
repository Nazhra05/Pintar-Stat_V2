# Langkah 0.3: Dari mana datanya?

Last updated: 2026-12-18. Authority: `D-32`, `D-33`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (rewritten after the pilot review).

| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | Data comes from counting everyone, asking a sample, or compiling records that already exist; the right way depends on the need, and most OPD work is the last one |
| Mechanic | Choose a method for a need, then see what that method does (three needs, one at a time) |
| Visual | A 10 x 10 dot grid of "warga" that plays the chosen method: all dots lit, a few scattered dots lit, or dots filled from a ledger; a short result line under the grid |
| Named at the end | Sensus, Survei, Kompromin (Kompilasi Produk Administrasi) |
| Default pack | Health |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/ringkasan-pembelajaran-pss.md` section 01, "Cara Pengumpulan Data" (UU 16/1997): sensus is "pencacahan semua unit populasi", survei is "pencacahan sampel untuk memperkirakan", kompromin is based on "catatan administrasi yang ada"; `docs/kurikulum/modul-03-proses-bisnis-statistik.md` section 2.2 |

## Data
Three method buttons, captioned in plain words at first:

| Method | Caption | Grid result when chosen | Result line |
|---|---|---|---|
| A | "Datangi semua" | every dot lit, one by one | "Semua didatangi. Hasilnya lengkap, tapi pekerjaannya sangat besar." |
| B | "Tanya sebagian" | about 15 scattered dots lit, then a soft fill over the rest | "Hanya sebagian yang ditanya. Hasilnya perkiraan untuk semua." |
| C | "Ambil dari catatan" | a ledger sends arrows into the dots that already have a record | "Tidak ada yang didatangi. Angkanya dari catatan yang sudah ada." |

Three needs, shown one at a time:

| # | Need | Right method |
|---|---|---|
| 1 | "BPS ingin mendatangi dan mencatat setiap penduduk Solok Selatan, tanpa terkecuali." | A |
| 2 | "Dinas Kesehatan ingin tahu kebiasaan cuci tangan ibu balita, tapi hanya sempat menanyai 150 ibu." | B |
| 3 | "Dinas Kesehatan butuh jumlah ibu hamil bulan ini. Bidan desa sudah mencatat setiap ibu hamil di laporan bulanan." | C |

## Screens
### 1. Kasus
- Pandu: "Angka bisa didapat dengan tiga cara. Kamu yang memilih cara untuk tiap kebutuhan."
- Stage: the dot grid, the three method buttons, and need 1.

### 2. Coba: pilih cara untuk tiap kebutuhan
- Instruction: "Baca kebutuhannya, lalu pilih cara mendapatkan angkanya."
- Every choice plays its method on the grid and shows its result line, so a wrong choice is seen, not only told.
- Feedback on a wrong choice, under the grid:
  - Need 1 with B: "Hanya sebagian yang ditanya, padahal BPS ingin setiap penduduk tercatat."
  - Need 1 with C: "BPS ingin mendatangi setiap penduduk, bukan mengambil angka dari catatan."
  - Need 2 with A: "Mendatangi semua ibu balita tidak mungkin dengan waktu yang ada."
  - Need 2 with C: "Kebiasaan cuci tangan tidak dicatat di mana pun. Harus ada yang ditanya."
  - Need 3 with A or B: "Tidak perlu mendatangi siapa pun. Bidan desa sudah mencatat setiap ibu hamil."
- Retry rule as in `docs/content/README.md`. A right choice moves on to the next need.

### 3. Lihat
- A share bar appears under the grid with the caption "Di OPD, sebagian besar angka datang dari catatan", C filled far more than B, A marked "dikerjakan BPS" (illustrative proportions, about 90% C, matching the research finding that most OPD output is compiled from records).
- Learner action: the question "Rekap kunjungan di Langkah 0.2 tadi didapat dengan cara apa?" with the three method buttons. Answer: C. Wrong choice feedback: "Kamu tidak mendatangi atau menanyai siapa pun. Kamu menghitung dari buku register."

### 4. Namai
- The method captions turn into their names, one at a time:
  - A: "**Sensus**: semua unit didatangi dan dicatat. Sensus dilakukan oleh BPS."
  - B: "**Survei**: sebagian unit (sampel) ditanya untuk memperkirakan keadaan semua."
  - C: "**Kompromin** (Kompilasi Produk Administrasi): angka disusun dari catatan administrasi yang sudah ada, seperti buku register."
- Pandu: "Rekap yang kamu buat tadi adalah Kompromin. Pekerjaan harianmu termasuk kegiatan statistik."

### 5. Simpan
- Takeaway card:
  - Title: "Tiga cara mendapat data"
  - Rule: "Sensus mendata semua, survei menanyai sebagian untuk memperkirakan, Kompromin memakai catatan yang sudah ada. Kebanyakan data OPD adalah Kompromin."
  - "Kamu baru belajar: memilih cara mendapat data sesuai kebutuhan, dan bahwa pekerjaanmu termasuk statistik."

## Pack slot
Swap needs 2 and 3 per sector (need 1 stays: the population census). Example, agriculture: "Dinas Pertanian ingin tahu harga pupuk yang dibayar petani, tapi hanya sempat menanyai 100 petani" (B), "Dinas Pertanian butuh luas tanam bulan ini dari laporan penyuluh" (C).
