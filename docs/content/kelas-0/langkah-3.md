# Langkah 0.3: Dari mana datanya?

Last updated: 2026-12-18. Authority: `D-32`, `D-33`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: card approved by the owner 2026-12-18 (D-35); audit fixes applied to the screens below.

## Learning Design Card
| Field | Content |
|---|---|
| Objective | Decides whether a data need calls for sensus, survei or Kompromin from its constraints, and recognizes the own recap as Kompromin (P recognize; survey method stays A) |
| Why at work | The agent's daily recap from records is Kompromin, one of the ways statistics are collected, so it is a statistical activity |
| Source anchor | `docs/kurikulum/ringkasan-pembelajaran-pss.md:38-40` "Pencacahan semua unit populasi", "Pencacahan sampel untuk memperkirakan", "catatan administrasi yang ada"; `:279-280` statistik sektoral uses "Survei, Kompromin, Lainnya", sensus belongs to statistik dasar by BPS |
| Prerequisite | 0.2 |
| Misconception | A records recap is not real statistics work, so statistical rules do not apply (close to `research/.../misconceptions_and_failure_modes.md` M-03) |
| Cognitive act | Decide |
| Evidence | A method chosen for each of three needs, where the need's wording does not name the method |
| Transfer item | Need 4 in Data: "Dinas Pertanian butuh luas tanam bulan ini. Setiap penyuluh sudah mengirim laporan bulanan." (Kompromin) |
| Minutes | 3 |

## Audit (2026-12-18)
| Test | Result | Finding and proposed fix |
|---|---|---|
| 1 Copy | Pass | |
| 2 Click-through | Pass | Lihat has the check question |
| 3 Cue | **Fail** | All three needs reuse the method's own verb: "mendatangi" and "Datangi semua", "menanyai" and "Tanya sebagian", "mencatat" and "Ambil dari catatan". Fix: need 1 "BPS butuh jumlah penduduk Solok Selatan sampai ke tiap orang. Tidak boleh ada yang terlewat."; need 2 "Dinas Kesehatan ingin tahu kebiasaan cuci tangan ibu balita. Ibu balita ada ribuan, waktunya hanya seminggu."; need 3 "Dinas Kesehatan butuh jumlah ibu hamil bulan ini. Setiap bidan desa sudah punya laporan bulanan." |
| 4 Remove-the-UI | Pass | The grid shows what each method does |
| 5 Feedback | Pass | Feedback states why the method does not fit |
| 6 Source | **Fail (minor)** | The Lihat share bar ("about 90%" from records) rests on `research/`, not on `docs/kurikulum/` (D-34). Fix: Lihat shows who uses which method from lines 279-280 ("Sensus: BPS. OPD: survei atau Kompromin") with no percentage |

Also missing: the transfer item (proposed above). All fixes applied 2026-12-18; need 1 was reworded once more when applied (see Data), and the Data table is the final text.


| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | Data comes from counting everyone, asking a sample, or compiling records that already exist; the right way depends on the need, and most OPD work is the last one |
| Mechanic | Choose a method for a need, then see what that method does (three needs, one at a time) |
| Visual | Three illustrated method buttons; a short result line under them after a pick |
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

Three needs, then one transfer need from another sector, shown one at a time. No need names its method's own verb (cue test):

| # | Need | Right method |
|---|---|---|
| 1 | "BPS butuh data setiap penduduk Solok Selatan, langsung dari tiap rumah tangga. Tidak boleh ada yang terlewat." | A |
| 2 | "Dinas Kesehatan ingin tahu kebiasaan cuci tangan ibu balita. Ibu balita ada ribuan, waktunya hanya seminggu." | B |
| 3 | "Dinas Kesehatan butuh jumlah ibu hamil bulan ini. Setiap bidan desa sudah punya laporan bulanan." | C |
| 4 | Transfer: "Dinas Pertanian butuh luas tanam bulan ini. Setiap penyuluh sudah mengirim laporan bulanan." | C |

## Screen table
Approved by router under D-36, owner to check. Rebuilt on the 0.1 pattern (shared blocks, results in the reserved result area, Simpan in the dock). The learning target is the card's objective: decide sensus, survei or Kompromin from a need's constraints, and recognize the own recap as Kompromin. Recall in every row is chosen by the learner, never read, except Kasus, which is exploration.

| Screen | Instruction (Pandu) | Object | Target | How the result shows | What the learner must recall |
|---|---|---|---|---|---|
| 1 Kasus | "Ketuk tiap cara untuk melihat bedanya." | The three methods as icon choices | Nothing to answer: each tap shows what that method does | The method's result line in the result area; "Lanjut" opens after all three were tapped | What each way of getting data does (visit all, ask some, use records) |
| 2 Coba | "Pilih cara yang pas untuk kebutuhan ini." | One need at a time (material), three cases: need 1 to 3 shuffled with no answer pattern, then the transfer need from another sector | The three method choices | Right: "Tepat!" with "Kenapa?" (what the method does). Wrong: "Belum tepat. Coba lagi." with "Kenapa?" (why it does not fit); the choice stays marked wrong, the answer is never revealed. "Berikutnya" after a right pick, "Lanjut" after the last need | Decide the method from the need's constraints, with no cue word |
| 3 Lihat | "Rekap kunjungan di Langkah sebelumnya didapat dengan cara apa?" | The three method choices | The recap method (answer: Ambil dari catatan) | Result area as in screen 2; the table "Siapa memakai cara apa?" is on screen from the start (reserved, so nothing moves) (Sensus: BPS; Survei and Kompromin: BPS dan OPD) | The learner's own recap is Kompromin, so the daily work is statistics |
| 4 Namai | "Pilih nama untuk cara ini." then "Rekap yang kamu buat tadi adalah Kompromin. Pekerjaan harianmu termasuk kegiatan statistik." | The method "Ambil dari catatan" with its definition (material) | Three term choices: Sensus, Survei, Kompromin | Result area as in screen 2; after the right pick the three terms with their definitions are shown | The term Kompromin for the records method, next to Sensus and Survei |
| 5 Simpan | "Ringkasannya sudah siap disimpan." | The takeaway card | "Selesai" in the dock | "Tersimpan di Pustaka.", then the dock link to the next Langkah | The three ways of getting data |

Wrong answers never reveal the answer (DESIGN.md section 4): the learner picks again until it is right. This replaces the earlier lock, hint and re-queue rules in the Screens section below.

## Screens (superseded by the Screen table where they differ)
The three methods are icon buttons (illustration, caption, ink border, hard shadow); there is no dot grid. Screens 2 to 4 have a "Kembali" button; every forward action is in the action bar.

### 1. Kasus
- Pandu: "Angka bisa didapat dengan tiga cara. Ketuk tiap cara untuk melihat bedanya (N dari 3)." After all three: "Sudah lihat ketiganya. Sekarang pilih cara untuk tiap kebutuhan."
- Tapping a method shows its result line as plain text under the buttons (exploration, no right answer). Buttons are a centered row of three, max width 560px. "Lanjut" appears only after all three were tapped. No need is shown yet.

### 2. Coba: pilih cara untuk tiap kebutuhan
- The need in a card (max width 560px), then the method buttons (row of three, max 560px).
- Order of needs 1 to 3 is shuffled once per visit with no answer pattern; the transfer need (4) stays last.
- Any pick locks the buttons. A right pick shows the method's result line in the dock (tone right); a wrong pick shows the reason in the dock (Feedback list below; hint tone on the second miss). "Lanjut" then moves on, and a missed need goes to the end of the queue. The learner cannot switch method for the same need right after a miss.
- Per need: the second miss adds a hint, the third highlights the right method.
- Feedback on a wrong choice:
  - Need 1 with B: "Hanya sebagian yang ditanya, padahal tidak boleh ada yang terlewat."
  - Need 1 with C: "BPS butuh data langsung dari tiap rumah tangga, bukan dari catatan yang sudah ada."
  - Need 2 with A: "Ribuan ibu balita tidak terjangkau semua dalam seminggu."
  - Need 2 with C: "Kebiasaan cuci tangan tidak tercatat di laporan mana pun. Harus ada yang ditanya."
  - Need 3 with A or B: "Tidak perlu mendatangi siapa pun. Laporan bidan desa sudah memuat setiap ibu hamil."
  - Need 4 with A or B: "Tidak perlu mendatangi siapa pun. Laporan penyuluh sudah memuat luas tanam."

### 3. Lihat
- The question comes first: "Rekap kunjungan di Langkah 0.2 tadi didapat dengan cara apa?" with the method buttons (answer C, free retry). Feedback goes to the dock; right shows the method's result line. Wrong choice feedback: "Kamu tidak mendatangi atau menanyai siapa pun. Kamu menghitung dari buku register."
- A table (max width 560px) is there from the first paint: "Siapa memakai cara apa?" with columns Cara and Dipakai oleh (Sensus: BPS, Survei: BPS dan OPD, Kompromin: BPS dan OPD) and the caption "Sensus dikerjakan BPS. OPD memakai survei atau Kompromin." No percentage (source: `ringkasan-pembelajaran-pss.md:279-280`).

### 4. Namai
- Wide stage: three term cards in a row on desktop (stacked on phone) with the illustration, the term in the display font (Sensus, Survei, Kompromin) and its definition:
  - Sensus: "Semua unit didatangi dan dicatat. Sensus dilakukan oleh BPS."
  - Survei: "Sebagian unit (sampel) ditanya untuk memperkirakan keadaan semua."
  - Kompromin: "Kompilasi Produk Administrasi: angka disusun dari catatan administrasi yang sudah ada, seperti buku register."
- Pandu: "Rekap yang kamu buat tadi adalah Kompromin. Pekerjaan harianmu termasuk kegiatan statistik."

### 5. Simpan
- Takeaway card:
  - Title: "Tiga cara mendapat data"
  - Rule: "Sensus mendata semua, survei menanyai sebagian untuk memperkirakan, Kompromin memakai catatan yang sudah ada. OPD memakai survei atau Kompromin."
  - "Kamu baru belajar: memilih cara mendapat data sesuai kebutuhan, dan bahwa pekerjaanmu termasuk statistik."

## Pack slot
Swap needs 2 and 3 per sector (need 1 stays: the population census); need 4 always comes from a different sector than the pack. No need may use its method's own verb. Example, agriculture: "Dinas Pertanian ingin tahu harga pupuk yang dibayar petani, tapi hanya sempat menanyai 100 petani" (B), "Dinas Pertanian butuh luas tanam bulan ini dari laporan penyuluh" (C).
