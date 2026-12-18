# Langkah 0.1: Data atau statistik?

Last updated: 2026-12-18. Authority: `D-32`, `D-33`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: card approved by the owner 2026-12-18 (D-35); audit fixes applied to the screens below.

## Learning Design Card
| Field | Content |
|---|---|
| Objective | Classifies an everyday OPD item as data (raw records) or statistik (processed summary), also when the raw item contains numbers (P) |
| Why at work | The agent holds registers and recaps every day; only the recap answers the head of office's question quickly |
| Source anchor | `docs/kurikulum/ringkasan-pembelajaran-pss.md:15` "Kumpulan fakta atau informasi mentah"; `:21-22` "Data yang sudah diolah", "Ringkasan dari suatu objek" |
| Prerequisite | None |
| Misconception | Raw office records already are statistics (`research/.../misconceptions_and_failure_modes.md` M-01); [Inference] anything with a number is a statistic |
| Cognitive act | Classify |
| Evidence | Six cards sorted where the surface feature "has a number" does not predict the tray |
| Transfer item | One education card after the sort: "Daftar nilai ujian 30 siswa kelas 6" (Belum diolah), checked the same way |
| Minutes | 2 |

## Audit (2026-12-18)
| Test | Result | Finding and proposed fix |
|---|---|---|
| 1 Copy | Pass | |
| 2 Click-through | Pass | Lihat has the check question |
| 3 Cue | **Fail** | Every "Sudah diolah" card shows a number and no "Belum diolah" card does, so the learner can sort by "has a number". Fix: card 5 becomes a raw list with numbers ("Berat badan balita di posyandu: 12,1 kg; 9,8 kg; 11,4 kg; ...", A); card 4 becomes a summary without a printed number ("Grafik kunjungan per kecamatan bulan ini", bar preview, B) |
| 4 Remove-the-UI | Pass | The tray pictures carry the long-versus-short contrast |
| 5 Feedback | Pass | Feedback states why the tray is wrong |
| 6 Source | Pass | Wording matches lines 15 and 21-22 |

Also missing: the transfer item (proposed above). All fixes applied 2026-12-18.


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

Six cards, shown one at a time, each with a small preview of what it looks like, then one transfer card (card 7). "Has a number" must not predict the tray: card 5 is raw with numbers, card 4 is a summary with no printed number.

| # | Card | Preview | Tray |
|---|---|---|---|
| 1 | "Buku register kunjungan Puskesmas Sangir hari ini" | 8 rows: jam, nama (initials), layanan | A |
| 2 | "Jumlah kunjungan Puskesmas Sangir bulan Desember: 412" | One big number | B |
| 3 | "Formulir pendaftaran pasien Ny. S" | One filled form | A |
| 4 | "Grafik kunjungan Puskesmas Sangir per kecamatan bulan ini" | A small bar chart, no number printed | B |
| 5 | "Berat badan balita di posyandu: 12,1 kg; 9,8 kg; 11,4 kg; ..." | 6 rows: initials and kg | A |
| 6 | "Rata-rata umur ibu hamil yang periksa bulan ini: 27 tahun" | One number with "tahun" | B |
| 7 | Transfer, captioned "Satu lagi, dari sekolah:" then "Daftar nilai ujian 30 siswa kelas 6" | 6 rows: initials and a score | A |

## Screens
All next actions use the frame's action bar; screens 2 to 4 have "Kembali". Trays are compact (illustration, caption, count) and a sorted card becomes a one-line chip, so each beat fits at 390x844 without page scroll.

### 1. Kasus
- Pandu (prediction, `KASUS_01`): "Buku register ini bisa langsung menjawab 'Berapa kunjungan hari ini?'" with choices "Bisa langsung" and "Belum, harus dihitung dulu".
- Stage: both empty trays and card 1 shown large. Any answer is accepted: card 1 lands in "Belum diolah" (worked example) and the reveal shows (green if right, amber if not): "Betul. Isinya masih catatan satu per satu. Jadi buku ini masuk Belum diolah." or "Belum bisa: isinya masih catatan satu per satu, harus dihitung dulu. Jadi buku ini masuk Belum diolah." Then Pandu: "Ada dua jenis catatan: yang belum diolah dan yang sudah diolah." and "Lanjut".
- Sorted cards show as chips with a short label (`SortCard.short`), never truncated; a tray shows its latest two chips and its count.

### 2. Coba: pilah enam kartu
- Pandu: "Belum diolah atau sudah diolah? Seret kartu ke kotaknya, atau ketuk kotaknya."
- Cards 2 to 7 are shuffled once per visit with `practiceOrder` (no answer pattern); the school card (transfer) is always last. Counter: "Sisa N kartu".
- Drag onto a tray or press the tray's button. Card 4 shows a small bar chart (no numbers).
- A wrong tray shows the reason under that tray, prefixed with the card title in quotes, the card goes to the end of the queue (still before the school card) and the next card appears. Per-card retry: the second miss adds the hint, the third highlights the right tray with "Taruh di sini".
  - A card from A placed in B: "Ini masih catatan satu per satu. Belum ada yang dihitung atau diringkas."
  - A card from B placed in A: "Ini sudah satu angka ringkas. Catatan aslinya sudah dihitung."

### 3. Lihat
- Pandu: "Kiri: catatan yang belum diolah. Kanan: ringkasannya."
- Side by side: the register book with "412 baris catatan", and a yellow tile "412 kunjungan".
- Check: "Mana yang menjawab 'Berapa kunjungan bulan ini?' paling cepat?" with "Buku register" or "Angka 412". Wrong feedback: "Bisa, tapi kamu harus menghitung 412 baris dulu."

### 4. Namai
- Its own view: two large term cards (side by side on desktop, stacked on phone), each with its illustration, the term in the display font, and the definition.
  - "Data": kumpulan fakta atau catatan yang masih mentah, belum diolah.
  - "Statistik": data yang sudah diolah menjadi ringkasan, misalnya jumlah, persentase, atau rata-rata.
- Pandu: "Langkah berikutnya, kamu sendiri yang mengolah data menjadi statistik."

### 5. Simpan
- Takeaway card:
  - Title: "Data atau statistik?"
  - Rule: "Data adalah catatan mentah yang belum diolah. Statistik adalah data yang sudah diolah menjadi ringkasan."
  - "Kamu baru belajar: membedakan data dan statistik di pekerjaanmu sehari-hari."

## Pack slot
Swap cards 1 to 6 per sector, keeping three raw records and three summaries, at least one raw card with numbers and one summary with no printed number. Card 7 always comes from a different sector than the pack. Example, education: "Daftar hadir siswa kelas 4 hari ini" (A), "Jumlah siswa SD di Sangir tahun ini: 2.140" (B).
