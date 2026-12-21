# Brilliant-Style Visual Interactive Pedagogy

Operational guide for turning abstract concepts into hands-on visual explorations grounded in the official curriculum and realistic workplace decisions.

## 1. Material-First Pedagogical Inversion

Before picking any interaction, read the module source and anchor on two things: the **official concept** and the **real workplace consequence** of getting it wrong. Never invent unofficial terms, and never let the lesson drift into formula syntax (`=SUM(...)`) or arithmetic drills when the real goal is data judgment.

Invert the traditional lecture-then-quiz sequence:

```text
Discover (No-Spoiler Anomaly or Concrete Comparison)
    -> Interact (Concept-Fitted Action With Immediate Visual Response)
        -> Transfer (Fresh Uncued Case From Another Sector)
            -> Name Last (Official Module Concept on a Compact Summary Card)
```

**Operational rules:**

- Put an interactive visual or decision on screen before any formal vocabulary word appears.
- Never pre-highlight wrong cells in warning colors before the learner investigates.
- Introduce the official module term *only* on the final summary card, tied in one short sentence to what the learner just experienced.
- Never start screen 1 with a glossary, objective bullet wall, or eyebrow pill label.

## 2. Taxonomy of Interactive Visual Primitives

Match the mechanic to the concept being taught. Do not default every lesson to generic multiple choice, and do not force sliders where a simpler decision is stronger.

| Primitive | Core Mental Model | Best-Fit Examples | Engineering Approach |
|---|---|---|---|
| **1. Card Sort (Drag + Tap)** | Classification into contrasting mental buckets | Raw records vs processed summaries (with deceptive traps: raw list with numbers, summary chart without numbers) | Draggable + tap-to-place cards landing into visual bucket trays |
| **2. Direct Register Tally** | Processing raw records into compact aggregates | Counting visits per kecamatan from a register to build a live recap table and bar chart | Clickable/countable record rows bound to live recap rows + inline SVG bars |
| **3. Dot-Grid / Step-Through Simulation** | How a method operates on a population | Watching Census (all dots), Survey (sample dots), and Kompromin (existing ledger arrows) play out | Inline SVG dot grid or discrete step state machine with direct trigger controls |
| **4. Live Decision Board** | Sensitivity of real decisions to data errors | Changing/inspecting a typo to see whether the recipient of a service shifts or stays the same | Inline SVG chart with fixed decision-rule marker and instant winner highlight |
| **5. Direct Table Cell Detection** | Auditing messy real-world tables | Tapping cells whose mixed text causes totals to skip them (with zero pre-highlight spoiler) | Neutral selectable table cells linked to live total and bar chart |
| **6. Visual Proof / Mini-Table Picker** | Structural comparison and consequence | Picking how to rewrite a merged row across 3 mini-table previews before splitting the chart | Radio-group of compact mini-tables or side-by-side visual comparisons |
| **7. Direct Parameter Slider** | Continuous cause-and-effect sensitivity | Only when the concept itself is continuous (for example dragging an outlier to compare Mean vs Median) | `<input type="range">` bound to inline SVG geometry + `tabular-nums` |

**Remove-the-UI Test:** If replacing an interactive screen with a single sentence loses no insight, remove or redesign that screen.

## 3. Strict No-Spoiler and Low-Load Choreography

### Workplace Decision Framing Over Bare Repeats

- Never repeat a table value verbatim as a bare button choice when a workplace decision phrasing is clearer (for example, use `"Tetap 0,8, tidak perlu diubah"` instead of bare `"0,8"`).
- Never print conversion operators (`x1.000`, `/1.000`) or rule formulas on choice buttons.
- Keep prompts short, natural, and in everyday workplace language (15-35 words). Never use stiff jargon like `"distorsi skala"` or `"reaksi batas ekstrem"`.

### One Concept Per Screen

- If a stage asks the learner to make two separate decisions (such as fixing mixed text *and* rewriting a merged row), split it into two lightweight screens so working memory stays calm.
- Keep all feedback anchored inside the bottom dock (`Belum tepat.` / `Tepat!` + `Kenapa?`), never in intrusive mid-screen modals.

## 4. Locked-on-Wrong Flow and Consequence-Based Feedback

### Open Discovery vs. Commit Checks

- **Open Discovery (e.g., screen 1 anomaly prediction):** Any choice is accepted with zero penalty. Reveal the context calmly in the dock (Sky Azure info tone) before moving forward.
- **Commit Checks:** Clicking `Periksa` evaluates the choice and **locks all interactive options immediately** so the learner cannot randomly click around while a verdict is showing.

### Delayed `Kenapa?` Without Spoiling the Answer

1. **Wrong Attempt #1:** Choices lock. Dock shows calm Warm Amber **`Belum tepat.`** (no `Kenapa?` button yet, no red chrome, no `✕` symbol). Primary button becomes **`Coba lagi`** to unlock and let the learner reconsider.
2. **Wrong Attempt #2+:** Choices lock. Dock shows **`Belum tepat.`** + **`Kenapa?`** toggle button. Opening `Kenapa?` explains the **consequence in the data or decision** (never revealing the exact right answer). Primary button remains **`Coba lagi`**.
3. **Right Attempt:** Dock shows calm Soft Emerald **`Tepat!`** (no `✓` symbol) + **`Kenapa?`** toggle button summarizing why. Primary button becomes **`Lanjut`** (or **`Lihat ringkasan`**).

### Misconception Mapping

Never write generic feedback like `"Salah, coba lagi."` Tie every wrong option to the exact consequence in the data:

- **Input:** Learner writes `"13 dan 18"` in one numeric cell.
- **Consequence Copy:** `"Isi '13 dan 18' kembali mencampur kata ke dalam sel angka. Sel itu akan dilewati sehingga totalnya turun menjadi 94."`

## 5. Frontend Engineering Patterns for Visual Stages

### Pure State-to-Visual Binding

```ts
VisualStage = render(learnerState)
```

- Keep domain data, projections, and evaluators in pure, unit-testable TypeScript functions separate from React/DOM state.
- Derive SVG geometry, labels, and totals deterministically from state.

### Inline SVG (Default)

- Use **inline SVG** for bar charts, dot grids, mini-tables, and editorial summary card artwork (`< 300` nodes) so geometry stays razor-sharp at every zoom/DPI and integrates seamlessly with CSS tokens and Motion.
- For Concept Summary Cards, draw custom editorial ink-line vector artwork (crisp `#0E1A2B` rounded outlines, subtle hard-offset geometric depth, orbital/geometric accents in Sky Azure and Warm Amber) instead of relying on generic default icons.
- Reserve HTML5 Canvas/WebGL only for high-frequency particle simulations (`> 300` bodies).
