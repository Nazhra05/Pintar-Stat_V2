# Fusion Blueprint, State Machine, and Anti-Pattern Diagnostics

Architectural glue uniting material-first interactive pedagogy, Fun Theory psychology, the Sky Azure color system, and minimal Soft Tactile Bento UI into repeatable engineering artifacts.

## 1. Four-Pillar Fusion Matrix

| Learning Moment | Interactive Pedagogy Layer | Fun Theory & Load Layer | Color & Verdict Layer | Minimal UI & Motion Layer |
|---|---|---|---|---|
| **1. Discover (No Spoilers)** | Concrete anomaly or comparison; zero pre-highlights, zero formula spoilers | Curiosity gap + BJ Fogg Ability-First (1 obvious decision) | 80% blue-tinted neutrals; Sky Azure bars/controls; no warning highlights yet | Minimal topbar (`Keluar`, title, thin progress bar), empty dock feedback, smooth `springLayout` entry |
| **2. Interact & See Consequence** | Concept-fitted mechanic (card sort, register tally, dot-grid sim, cell detection, mini-table picker, decision board) | Remove-the-UI pass; one decision per screen (split if heavy) | Solid Sky Azure (`#009FE3`) active elements; `tabular-nums` aligned values | GPU `scaleX` bar response, `>= 44x44px` hit targets, `Kembali` beside primary CTA |
| **3. Wrong Attempt (#1)** | Choices **lock immediately** so learner reflects instead of flipping randomly | Calm, shame-free framing; no premature giveaway | Warm Amber dock (`#FFFBEB` fill, `#F59E0B` border, `#B45309` text); **no red**, **no `✕` symbol** | **`Belum tepat.`** (no `Kenapa?` yet); primary CTA turns into **`Coba lagi`** |
| **4. Wrong Attempt (#2+)** | Choices **lock**; learner may open data-consequence explanation without answer spoiler | Flow Theory support when stuck | Warm Amber dock + crisp white expandable explanation panel | **`Belum tepat.`** + **`Kenapa?`** toggle (`springSnappy` reveal); primary CTA remains **`Coba lagi`** |
| **5. Right Attempt** | Visual updates to show the corrected table/chart/result immediately | Competence feedback tied to real data effect | Soft Emerald dock (`#ECFDF5` fill, `#10B981` border, `#047857` text); **no `✓` symbol** | **`Tepat!`** + **`Kenapa?`** toggle; primary CTA becomes **`Lanjut`** |
| **6. Transfer Check** | Fresh uncued case from a different work sector | Retrieval practice verifying real understanding | Same neutral-first palette with zero spoiler highlights | Same clean dock cycle + `Kembali` preserves earlier state |
| **7. Concept Summary Card** | Exact official module concept named last, linked to the learner's own action | Peak-End Rule; 3-5 second scannable flashcard | White card (`max-w-[560px]`), `#EBF8FE` rule box, Sky Azure + Warm Amber editorial art | Custom ink-line SVG (`references/Asset Style References/` style), `springCelebration` entrance, zero status badges or external links |

## 2. Adaptive Low-Load Lesson Blueprint (Example: YAML)

Do not force a rigid beat count or filler sliders. Use only as many lightweight screens as the concept needs:

```yaml
id: "kelas-1-langkah-1"
title: "Satu sel, satu nilai"
officialConceptTitle: "Interoperabilitas Data"
atomicObjective: "Detect mixed-text cells and split merged rows so totals and charts read every record accurately."
estimatedMinutes: 3
targetMisconceptions:
  - id: "text_number_readable_by_total"
    summary: "Learner assumes cells like '28 sekolah' are still counted as numbers."
  - id: "merged_row_comparable"
    summary: "Learner assumes combining two regions into one row still allows fair region comparisons."

screens:
  - id: "screen-1-detect"
    role: "discover"
    mechanic: "table_cell_detection"
    prompt: "Total di bawah tabel hanya 68, dan tiga batang di grafik hilang. Sel mana saja yang membuat total tidak cocok?"
    noSpoilers: true
    interactionMode: "commit"

  - id: "screen-2-split"
    role: "interact"
    mechanic: "mini_table_picker"
    prompt: "Baris terakhir masih menggabungkan dua kecamatan. Bagaimana sebaiknya baris ini ditulis ulang?"
    interactionMode: "commit"

  - id: "screen-3-transfer"
    role: "transfer"
    mechanic: "table_cell_detection"
    sector: "health"
    prompt: "Satu kasus lagi dari data kesehatan. Sel mana saja di tabel posyandu ini yang tidak ikut dijumlahkan?"
    noSpoilers: true
    interactionMode: "commit"

summaryCard:
  conceptTitle: "Interoperabilitas Data"
  visualStyle: "editorial_ink_before_after"
  ruleText: "Isi sel dengan angka murni, taruh satuan di judul kolom, satu baris satu wilayah."
  conceptNote: "Susunan konsisten seperti tadi membuat datamu bisa langsung dibaca dan digabung sistem lain tanpa dirapikan ulang. Itulah interoperabilitas data."
```

## 3. Locked-on-Wrong Problem Card Finite State Machine (FSM)

Every Commit-mode screen uses this deterministic FSM (see [../templates/lesson-schema.ts](../templates/lesson-schema.ts)) so choices lock cleanly upon submission:

```text
+-----------------------------------------------------------------------+
|                                                                       |
|   [IDLE] --(first pick)--> [SELECTING] --(Periksa)--> [EVALUATING]    |
|                                ^                         /      \     |
|                                |         (mismatch)     /        \    |
|                                |                       v          v   |
|                    (Coba lagi) +-- [WRONG_LOCKED] <---+   [RIGHT_DONE]|
|                                    (attempts == 1:              |     |
|                                     "Belum tepat.")       ("Tepat!"   |
|                                    (attempts >= 2:        + "Kenapa?")|
|                                     "Belum tepat."              |     |
|                                     + "Kenapa?")                v     |
|                                                            [NEXT_STEP]|
|                                                                       |
+-----------------------------------------------------------------------+
```

**FSM Invariants:**

- While in `WRONG_LOCKED`, all interactive choices on the screen are **disabled/locked** until the learner taps **`Coba lagi`**.
- `Kenapa?` appears **only** when `status === "WRONG_LOCKED" && attempts >= 2` (data consequence without spoiling the exact answer) or when `status === "RIGHT_DONE"`.
- Tapping **`Kembali`** returns to the previous screen while preserving that screen's previous selection and state.

## 4. UX Anti-Pattern Diagnostics Table

| Observed Symptom | Root Cause | Solution |
|---|---|---|
| Every lesson feels like identical multiple-choice | Picking UI before understanding the concept | Read the module first and pick the mechanic that mirrors the real mental act (sort, tally, dot-grid sim, decision board, cell detection) |
| Lesson drifts into Excel formulas or math drills | Teaching implementation syntax instead of data impact | Focus on consequences in totals, rankings, and charts; remove `=SUM(...)` and `x1.000`/`/1.000` cues from buttons |
| Learner passes by spotting yellow cells or repeated numbers | Visual or textual spoilers | Keep all cells neutral before checking; use decision phrasing (`"Tetap 0,8, tidak perlu diubah"`) when value is already shown |
| Learner clicks random options right after missing | Choices remain unlocked during wrong verdict | Lock choices immediately in `WRONG_LOCKED`; require tapping **`Coba lagi`** to unlock |
| Screen feels cluttered with badges and status text | Over-engineered chrome | Remove eyebrow pills, topbar Hint/Reset buttons, dock helper sentences, `"Selesai"`, `"Progres tersimpan"`, `·` separators, and external links |
| Wrong feedback feels harsh or punishing | Red/rose alert banners and `✕` glyphs | Switch to calm Warm Amber (`#FFFBEB` / `#F59E0B` / `#B45309`) with plain text `"Belum tepat."` |
| Summary card feels generic or verbose | Flat boxes, generic icons, long paragraphs, generic titles | Use compact `max-w-[560px]` editorial flashcard titled with the exact official module concept, custom ink-line SVG art, 1-line rule, and 1-sentence tie-in |
