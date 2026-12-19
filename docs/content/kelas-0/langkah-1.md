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
All next actions use the frame's action bar, the finish button included; screens 2 to 5 have "Kembali" (screen 5 until saved). Kasus and Coba use the one-column stage, Lihat and Namai the wide one. Trays are compact (illustration, caption, count; the chips area appears only with chips) and a sorted card becomes a one-line chip, so each beat fits at 390x844 without page scroll.

### 1. Kasus
- Instruction (Kasus question, `KASUS_01`): "Dari buku ini, bisakah kamu langsung tahu jumlah pasien hari ini?" Choices "Bisa, tinggal lihat" and "Belum, harus dihitung dulu". Card 1 (buku register) is shown above the choices.
- Any answer is accepted (prediction). Dock: "Betul, harus dihitung dulu. Buku ini masih catatan per pasien, jadi masuk Belum diolah." or "Belum bisa. Buku ini masih catatan per pasien, harus dihitung dulu. Jadi masuk Belum diolah." Card 1 lands in "Belum diolah"; the trays appear.

### 2. Coba: pilah enam kartu
- Instruction: "Seret kartu ke kotak yang pas." The card to move comes first (lifted, grip bar), the two dashed trays under it. "Lanjut" is visible but disabled until all cards are sorted.
- Cards 2 to 7 are shuffled once per visit with `practiceOrder`; the school card (transfer) is always last. 
- Moves follow `sortStep` (DESIGN.md section 4); the result shows under the trays. The card shrinks to 70% around the grab point while dragged; the tray it covers most is the target (`drop-target.ts`), so a drop just outside the tray still counts. A wrong tray: the card slides back; "Belum tepat. Coba lagi." with "Kenapa?" (the card's `mistake`). No tray is highlighted as the answer. A right tray: the card is gone from above the trays (it is in its tray as a chip), its space stays empty so nothing jumps; "Tepat! Masuk <tray>." with "Kenapa?" (the card's `why`); the next card comes with "Kartu berikutnya", and until then the trays answer nothing and the instruction reads "Tekan Kartu berikutnya." The transfer card's instruction: "Satu lagi, dari sekolah: Seret ke kotak yang pas." No counter. Right after a miss: the card comes back once at the end ("Tepat! Kartu ini muncul sekali lagi nanti untuk memastikan, jadi belum masuk kotak."). After the last card the space above the trays is gone and the instruction reads "Semua kartu sudah masuk kotaknya."

### 3. Lihat
- Instruction: "Mana yang paling cepat menjawab 'Berapa kunjungan bulan ini?'"
- The two things compared are the choices themselves (one kind of object, all tappable): "Buku register, 412 baris" (register illustration) and "Angka 412 kunjungan" (the number in the display font). No separate small buttons.
- Wrong: "Belum tepat. Coba lagi." with "Kenapa?" (`FASTEST_ANSWER.mistake`). Right: the tile turns green; "Tepat!" with "Kenapa?" (`FASTEST_ANSWER.why`). "Lanjut" is disabled until right.

### 4. Namai
- Instruction: "Seret istilah yang pas ke titik-titik."
- Retrieval practice: each definition (`DEFINITIONS_01`, source wording; only its closing period moves after the blank) is shown one at a time, in random order, as the largest text on the stage: "<definition>, disebut ........." The blank is the drop target; "Data" and "Statistik" are small pills dragged into it (or tapped).
- Wrong: the pill slides back; "Belum tepat. Coba lagi." with "Kenapa?" (the definition's `mistake`). Right: the blank shows the term in green, "Tepat! Ini definisi <term>.", and the screen waits for "Berikutnya" (after the last one, "Lihat ringkasan"). Then the two term cards appear and "Lanjut" is enabled.

### 5. Simpan
- Takeaway card:
  - Title: "Data atau statistik?"
  - Rule: "Data adalah catatan mentah yang belum diolah. Statistik adalah data yang sudah diolah menjadi ringkasan."
  - "Kamu baru belajar: membedakan data dan statistik di pekerjaanmu sehari-hari."

## Pack slot
Swap cards 1 to 6 per sector, keeping three raw records and three summaries, at least one raw card with numbers and one summary with no printed number. Card 7 always comes from a different sector than the pack. Example, education: "Daftar hadir siswa kelas 4 hari ini" (A), "Jumlah siswa SD di Sangir tahun ini: 2.140" (B).
