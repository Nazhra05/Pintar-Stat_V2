# Storyboards: curriculum v2

Last updated: 2026-12-18. Authority: `D-32`, `D-35`, `docs/curriculum-blueprint.md` (sections 2 to 6 and 9). Status: Part A (Kelas 0 to 3) drafted for owner review (`C-02`); Kelas 0 Langkah 0.4 and Kelas 1 carry an audited card and screen table (`C-04`, `C-05`); Part B follows in `C-03`.

One file per Langkah: `kelas-<K>/langkah-<N>.md` is Langkah K.N of the blueprint.

## Shared rules (not repeated in each file)
- **Rhythm:** Kasus, Coba, Lihat, Namai, Simpan (blueprint section 3). A Coba screen may repeat once when the idea needs two small actions.
- **Language:** every quoted string is the UI text in Bahasa Indonesia. Everything else is direction for the builder.
- **Pandu** is the in-app guide. Pandu speaks at most one or two short sentences per screen.
- **Feedback:** no score. Feedback appears next to the cell or control that was changed. A wrong attempt never reveals the answer on the first try; a second wrong attempt shows a hint; a third shows the answer with a "Lanjut" button. In a series of items (sorting cards, choosing a method for several needs), a wrong item shows its reason and then moves to the end of the queue, so the learner cannot flip to the other option at once (rejection test 7).
- **Numbers are illustrative,** shaped like real Solok Selatan data but not official figures. The UI shows "Angka contoh" under every table.
- **Number format** follows Indonesian Excel: dot for thousands, comma for decimals (`1.880`, `52,6`). Formulas use `;` as the argument separator (`=SUM(B2:B8)` and `=COUNTIF(E2:E9;"Sangir")` are both accepted).
- **Names of people** appear only as initials (`Ny. S`, `An. F`), so no Langkah teaches the opposite of Langkah 7.3.
- **Kecamatan and codes** (Kepmendagri 100.1.1-6117 Tahun 2022): 13.11.01 Sangir, 13.11.02 Sungai Pagu, 13.11.03 Koto Parik Gadang Diateh, 13.11.04 Sangir Jujuan, 13.11.05 Sangir Batang Hari, 13.11.06 Pauh Duo, 13.11.07 Sangir Balai Janggo. Long names may shorten to "Koto Parik G. D." on chart axes only.
- **Pack slot:** each file names a default sector pack. The "Pack slot" line lists what a different pack swaps: the case sentence, the column labels and the numbers. The mechanic, the visual and the named term never change. Packs beyond the default are written in `C-03`.
- **Simpan:** the takeaway card goes to Pustaka. It has a title, a one-line rule, and "Kamu baru belajar: ...". The completion button reads "Selesai Langkah K.N".

## Learning Design Card (D-35)
Every Langkah file starts with this card, written before any screen. Completing every Kelas is the certificate's assessment, so the Evidence row carries the weight of a test item.

| Field | Content |
|---|---|
| Objective | Observable verb plus object, and level P, C or A from the competency boundary (blueprint section 2) |
| Why at work | One sentence from the OPD's real work |
| Source anchor | `file:line` in `docs/kurikulum/` plus the verbatim phrase the concept rests on (D-34) |
| Prerequisite | Langkah IDs the learner must have done |
| Misconception | The specific wrong belief this Langkah breaks |
| Cognitive act | Decide, classify, detect, construct, predict, compare, or explain |
| Evidence | What the learner produces that cannot be produced by copying, guessing, or matching words |
| Transfer item | One short item in a different sector, checked the same way |
| Minutes | Estimated learner time; summed internally for JP, never shown on screen |

The mechanic is chosen after the card, to serve the cognitive act. Coba must be a decision, not an entry.

## Rejection tests (pass or fail; one fail sends the card back)
1. **Copy test:** can the learner pass by copying a value that is visible on screen?
2. **Click-through test:** does any screen other than Kasus or Namai advance without a decision?
3. **Cue test:** does the prompt reuse words from the correct option's label?
4. **Remove-the-UI test:** if the interaction were replaced by one sentence, would anything be lost? If not, the interaction is decoration.
5. **Feedback test:** does wrong-answer feedback state the consequence (what goes wrong in the data or the decision), not only "Belum tepat"?
6. **Source test:** does every named term match the source anchor's wording?
7. **Guess test:** can the learner pass a series by its answer order (alternating, three alike in a row, or the same order as the buttons), or by flipping to another option right after a wrong pick? Shuffle the series with `practiceOrder` and requeue a missed item with `requeueFirst` (`src/domain/learning/practice-queue.ts`). A question asked before its rule is shown passes; a rule shown above its own question fails.

## Screen pattern (every Langkah)
Source: UX critique of Langkah 0.1 to 0.3, 2026-12-18 (`.impeccable/critique/`).
- **One task per view.** A rhythm screen (Kasus, Coba, Lihat, Namai, Simpan) may hold several beats. A new beat replaces the previous one; it is never appended below it. The header keeps five segments; a beat counter ("Kartu 2 dari 6") shows progress inside a screen.
- **Fits a phone.** At `390x844` a beat fits between the header and the action bar without page scroll. No scroll area inside a scrolling page.
- **Dock.** Pandu, the task line and the buttons sit together in a dock at the bottom (DESIGN.md sections 1 and 3); the line changes with every beat, and a choice or sort answer replaces it as tinted feedback (section 4). Pandu opens as a full-screen blurred veil only when Kasus and Coba start; elsewhere the dock carries the task.
- **Kasus starts with a decision.** The first screen asks a prediction (or makes the learner try every option) before "Lanjut" appears; the answer is revealed or proven later in the Langkah, and any prediction is accepted.
- **Type scale.** Four sizes: 14px meta (beat counter, "Angka contoh"), 16px body and tables, 18px task line and key text (20px on desktop), display 28px phone and 32px desktop. Nothing below 14px.
- **Actions.** The primary action always sits in the dock. From screen 2 on, a "Kembali" button returns to the previous screen with its state kept.
- **Visuals.** Ink-style illustrations (navy outline, flat fills from the logo palette, hard offset shadow) from `public/illustrations/`; charts are drawn from data in the same style. Text that answers the task comes before decoration and is never smaller than it. Layout, color roles and motion: `DESIGN.md`.

## Per-file template
1. **Learning Design Card** (above).
2. **Spec table:** Kelas, idea, mechanic, visual, named term, default pack, length, grounding.
3. **Data:** the table as the learner first sees it.
4. **Screens:** one subsection per screen with Pandu's line, the stage, the accepted input, the feedback and what the visual does.
5. **Takeaway card.**
6. **Pack slot.**

## Part A index
| Langkah | File | Title |
|---|---|---|
| 0.1 | `kelas-0/langkah-1.md` | Data atau statistik? |
| 0.2 | `kelas-0/langkah-2.md` | Mengolah data jadi statistik |
| 0.3 | `kelas-0/langkah-3.md` | Dari mana datanya? |
| 0.4 | `kelas-0/langkah-4.md` | Siapa yang memakai angkamu |
| 1.1 | `kelas-1/langkah-1.md` | Satu sel, satu nilai |
| 1.2 | `kelas-1/langkah-2.md` | Satuan yang sama |
| 1.3 | `kelas-1/langkah-3.md` | Satu nama untuk satu wilayah |
| 1.4 | `kelas-1/langkah-4.md` | Tidak melapor bukan nol |
| 2.1 | `kelas-2/langkah-1.md` | Total yang cocok |
| 2.2 | `kelas-2/langkah-2.md` | Persen dari apa? |
| 2.3 | `kelas-2/langkah-3.md` | Rata-rata atau median |
| 2.4 | `kelas-2/langkah-4.md` | Naik berapa? |
| 3.1 | `kelas-3/langkah-1.md` | Grafik untuk pertanyaan |
| 3.2 | `kelas-3/langkah-2.md` | Grafik yang menipu |
| 3.3 | `kelas-3/langkah-3.md` | Judul, satuan, tahun, sumber |
