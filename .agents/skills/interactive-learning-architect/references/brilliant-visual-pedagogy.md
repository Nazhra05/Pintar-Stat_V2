# Brilliant-Style Visual Interactive Pedagogy

Operational guide for turning official curriculum concepts into hands-on, bias-free visual explorations grounded in realistic workplace decisions.

## 1. Source Isolation and Naive-Learner Inversion

Before designing any interaction, follow the **Source Isolation Gate**:

- **Allowed design inputs:** Official curriculum modules (`docs/kurikulum/`) and the topic/competency boundary table in `docs/curriculum-blueprint.md`.
- **Forbidden as design input:** Draft storyboards (`docs/content/`) and legacy lesson implementations (`src/components/langkah/langkah-*.tsx`, `src/domain/learning/kelas-*.ts`) for scenarios, mechanics, data, or copy. Inspect only minimal integration signatures (route props and completion action) when wiring code.

Anchor every lesson on the **official concept** and the **real workplace consequence** of getting it wrong. Invert lecture-then-quiz completely:

```text
Discover (No-Spoiler Anomaly or Concrete Comparison)
    -> Interact (Concept-Fitted Action With Immediate Visual Response)
        -> Transfer (Fresh Uncued Case From Another Sector)
            -> Name Last (Official Module Concept on a Compact Summary Card)
```

## 2. Open Starter Catalog of Interactive Visual Mechanics

The table below is an **open starter catalog**, not a closed menu. Invent or combine any mechanic that genuinely mirrors the mental act of the concept:

| Starter Mechanic | Core Mental Model | Best-Fit Examples | Evaluation Physics |
|---|---|---|---|
| **Card Sort / Swipe Triage** | Classification into contrasting mental buckets | Raw records vs summaries (with deceptive traps: raw numbers, numberless charts) | `direct_instant` (zero `Periksa`) |
| **Live Tap-to-Bar Grouping** | Turning raw items into compact aggregates | Dropping incoming field slips straight into region bars that grow in real time | `direct_instant` (zero `Periksa`) |
| **Dot-Grid / Step Simulation** | How a method acts on a population | Census (all dots), Survey (sample rings), Kompromin (archive folder arrows) | `direct_instant` explore, `explicit_commit` cases |
| **Timeline / Map Placement** | Temporal cycles or regional gaps | Placing yearly tasks on months, tapping a missing kecamatan on a map | `direct_instant` (zero `Periksa`) |
| **Rule Toggle / Axis Stretcher** | Counterfactual sensitivity | Switching definitions or dragging a chart baseline to reveal distortion | `direct_instant` explore |
| **Direct Table Cell Detection** | Auditing messy real-world tables | Selecting all cells whose mixed text breaks totals (zero pre-highlight spoiler) | `explicit_commit` (`Periksa` + lock) |
| **Mini-Table / Visual Picker** | Structural comparison | Choosing how to split a merged row across 3 compact previews | `explicit_commit` (`Periksa` + lock) |
| **Live Decision Board** | Sensitivity of decisions to errors | Judging who a misled leader actually chooses from a typo'd chart | `explicit_commit` (`Periksa` + lock) |
| **Register Tally / Multi-Field Form** | Constructing counts or metadata cards | Counting rows with scratchpad ticks + steppers, filling 3-5 metadata fields | `explicit_commit` (`Periksa` + lock) |

**Remove-the-UI Test:** If replacing an interactive screen with a single sentence loses no insight, remove or redesign that screen.

## 3. Naive-Learner Prompt Clarity and Misconception Check

Before finalizing any prompt, read it strictly as a first-time learner who does not know the author's intent or answer key:

- **Separate Reality vs. Flawed-Data Perspective:** Whenever a scenario involves wrong or mistyped data, state explicitly *whose perspective* the learner is judging.
  - *Ambiguous (avoid):* `"Sangir Batang Hari sebenarnya 68%, tetapi terketik 86%. Apakah penerima tetap sama?"` (learners rightly think reality still determines who deserves help).
  - *Clear (use):* `"Angka Sangir Batang Hari (sebenarnya 68%) terketik 86%. Pimpinan hanya melihat tabel ini dan tidak tahu angka aslinya. Kecamatan mana yang akhirnya dipilih pimpinan?"`
- **Workplace Decision Phrasing:** Never repeat a raw table value verbatim as a bare button choice when a decision phrasing is clearer (use `"Tetap 0,8, tidak perlu diubah"` instead of bare `"0,8"`).
- **Zero Spoilers:** Never pre-highlight flawed cells before investigation, and never print conversion operators (`x1.000`, `/1.000`) or formulas on choice buttons.
- **Natural Language:** Keep prompts 15-35 words in plain everyday work language.

## 4. Adaptive Evaluation Modes (Zero Unnecessary Friction)

### Mode A: `direct_instant` (Direct Manipulation)

Use for drag-and-drop card sorts, swipe triage, tap-to-bucket grouping, drag-to-slot placements, and live simulations.

- The physical drop or tap **evaluates immediately** (NO separate `Periksa` button, NO `Coba lagi` button wall).
- **Right move:** snaps cleanly into place, dock shows calm Soft Emerald **`Tepat!`** + **`Kenapa?`**, and the next item becomes active immediately.
- **Wrong move:** glides smoothly back to origin (no harsh jerky bounce), dock shows calm Warm Amber **`Belum tepat.`** (NO red, NO `✕`). From the 2nd miss on that same item, show **`Kenapa?`** explaining the consequence without spoiling the target. Learner can try again immediately.

### Mode B: `explicit_commit` (Consequential / Multi-Part Checks)

Use for multi-select table audits, multi-field numeric tallies, and prediction questions where an accidental tap should not trigger judgment immediately.

- Learner selects or adjusts freely until clicking **`Periksa`**.
- **Wrong #1:** **lock all choices** immediately; dock shows calm Warm Amber **`Belum tepat.`** (no `Kenapa?` yet); primary CTA becomes **`Coba lagi`** (unlocks choices).
- **Wrong #2+:** keep choices **locked**; dock shows **`Belum tepat.`** + **`Kenapa?`** (consequence in data/decision, never spoiling the exact answer); primary CTA stays **`Coba lagi`**.
- **Right:** dock shows calm Soft Emerald **`Tepat!`** + **`Kenapa?`** summarizing why; primary CTA becomes **`Lanjut`** (or **`Lihat ringkasan`**).

### Mode C: `open_discovery`

Any choice is accepted with zero penalty; dock shows a calm Sky Azure info reveal (`kind: "info"`) and **`Lanjut`**.

## 5. Pure State-to-Visual Engineering

- Keep domain datasets, projections, and evaluators in pure, unit-testable TypeScript functions separate from React/DOM state.
- Use **inline SVG** (`< 300` nodes) for bar charts, dot grids, mini-tables, and bespoke editorial summary card artwork so visuals stay razor-sharp and smoothly bound to CSS variables and Motion springs.
