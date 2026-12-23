# Fusion Blueprint, Dual-Mode FSM, and Anti-Pattern Diagnostics

Architectural glue uniting bias-free material-first pedagogy, Fun Theory, the Sky Azure color system, and adaptive low-friction UI into repeatable engineering artifacts.

## 1. Four-Pillar Fusion Matrix

| Learning Moment | Pedagogy & Clarity Layer | Interaction Physics Layer | Color & Verdict Layer | Minimal UI & Motion Layer |
|---|---|---|---|---|
| **1. Discover (No Spoilers)** | Concrete anomaly or comparison from `docs/kurikulum/`; zero pre-highlights | `open_discovery` or `direct_instant` explorer | 80% blue-tinted neutrals; Sky Azure controls | Minimal topbar (`Keluar`, title, thin progress bar), empty dock feedback |
| **2. Direct Manipulation** | Concept-fitted toy (card sort, tap-to-bar grouping, dot-grid sim, timeline, map) | `direct_instant`: drop/tap evaluates immediately (zero `Periksa`) | Soft Emerald snap on right; calm Warm Amber glide-back on wrong (no red, no `✓`/`✕`) | Smooth `springSnappy` return or snap; `Kenapa?` appears on 2nd miss per item |
| **3. Explicit Commit Check** | Multi-select audit, register tally, or naive-learner-verified decision | `explicit_commit`: **`Periksa`** locks choices immediately | Warm Amber dock (`Belum tepat.`) + **`Coba lagi`** (`Kenapa?` at attempt #2+) | `Kembali` beside CTA; inline white `Kenapa?` panel above dock |
| **4. Right Resolution** | Visual updates live to show real data consequence | `direct_instant` advances smoothly; `explicit_commit` shows **`Lanjut`** | Soft Emerald dock (`#ECFDF5` / `#10B981` / `#047857`), plain **`Tepat!`** | GPU `scaleX` bar/chart updates; never lock **`Lanjut`** behind timers |
| **5. Transfer Check** | Fresh uncued case from a different work sector | Best-fit mode (`direct_instant` or `explicit_commit`) | Zero pre-highlight spoilers | Preserves previous screen state via `Kembali` |
| **6. Concept Summary Card** | Exact official concept from `docs/kurikulum/`, tied to learner's action | Static scannable flashcard (3-5s) | White `max-w-[560px]` card, `#EBF8FE` rule box, Sky Azure + Warm Amber art | Bespoke SVG composition per concept (no cloned `left -> arrow -> right`) |

## 2. Dual-Mode Interaction FSM

### Mode A: `direct_instant` (Zero `Periksa` Friction)

```text
[ITEM_ACTIVE] --(drag/drop or tap bucket)--> [INSTANT_CHECK]
                                                /        \
                                    (mismatch) /          \ (match)
                                              v            v
                                  [GLIDE_BACK_RETRY]   [SNAPPED_DONE]
                                  ("Belum tepat.";     ("Tepat!" + "Kenapa?";
                                   "Kenapa?" if         item joins bucket;
                                   itemMisses >= 2;     next item opens at once)
                                   immediate retry!)
```

### Mode B: `explicit_commit` (Multi-Part / Consequential Checks)

```text
[IDLE] --(pick/adjust)--> [SELECTING] --(Periksa)--> [EVALUATING]
                               ^                        /      \
                               |        (mismatch)     /        \
                               |                      v          v
                   (Coba lagi) +-- [WRONG_LOCKED] <--+    [RIGHT_DONE]
                                   (attempts == 1:        ("Tepat!" + "Kenapa?")
                                    "Belum tepat.")              |
                                   (attempts >= 2:               v
                                    "Belum tepat."          [NEXT_STEP]
                                    + "Kenapa?")
```

## 3. Adaptive Low-Load Lesson Blueprint (YAML Example)

```yaml
id: "kelas-0-langkah-1"
title: "Data atau statistik?"
officialConceptTitle: "Data dan Statistik"
sourceAnchor: "docs/kurikulum/ringkasan-pembelajaran-pss.md:14-22"
atomicObjective: "Distinguish raw administrative records (data) from processed summaries (statistik), even when raw records contain numbers."
estimatedMinutes: 3

screens:
  - id: "discover-log"
    role: "discover"
    mechanic: "daily_log_prediction"
    interactionMode: "open_discovery"
    prompt: "Dari catatan loket ini, bisakah kamu langsung tahu total izin bulan ini dalam sekali lihat?"
    noSpoilers: true

  - id: "triage-cards"
    role: "interact"
    mechanic: "card_sort"
    interactionMode: "direct_instant"
    prompt: "Pilah tiap catatan ke wadah yang sesuai: catatan mentah atau ringkasan."
    noSpoilers: true

  - id: "transfer-vaccine"
    role: "transfer"
    mechanic: "classification_check"
    interactionMode: "explicit_commit"
    prompt: "Catatan suhu harian gudang vaksin ini memuat angka tiap hari. Termasuk catatan mentah atau ringkasan?"
    noSpoilers: true

summaryCard:
  conceptTitle: "Data dan Statistik"
  visualComposition: "fanned_record_stack_behind_hero_stat"
  ruleText: "Catatan per kejadian masih mentah; setelah diringkas menjadi angka atau grafik barulah menjadi statistik."
  conceptNote: "Yang baru kamu pilah membedakan data (catatan mentah yang belum diolah) dan statistik (ringkasan dari data yang sudah diolah)."
```

## 4. UX Anti-Pattern Diagnostics Table

| Observed Symptom | Root Cause | Solution |
|---|---|---|
| Lessons repeat old scenarios or stale phrasing | Reading `docs/content/` drafts or legacy `langkah-*.tsx` | Enforce **Source Isolation Gate**: design only from `docs/kurikulum/` + `docs/curriculum-blueprint.md` |
| Drag-and-drop feels clunky and bounces waiting for submit | Hardcoding `Periksa` + lock onto direct manipulation | Switch direct sorting/grouping/placement to `direct_instant` (zero `Periksa`) |
| Every lesson feels like identical multiple-choice | Treating starter primitives as a closed menu | Pick or invent the mechanic that best fits the concept's mental act |
| Learner gets confused by typo scenarios (reality vs. flawed table) | Perspective ambiguity in prompt wording | Run **Naive-Learner Prompt Clarity Check**; state whose viewpoint is judged |
| Summary cards all blur together visually | Cloning one `left box -> arrow -> right box` SVG layout | Design a bespoke visual metaphor per concept (funnel, fanned deck, 3-tile triad, stepped pipeline) |
| Wrong verdict feels punishing or noisy | Red/rose alerts, `✕` symbols, eyebrow pills, status chatter | Calm Warm Amber (`#FFFBEB`/`#F59E0B`/`#B45309`), plain text verdicts, minimal topbar |
| White CTA text looks washed out on `#009FE3` | WCAG contrast trap (2.97:1) | Use `#0073A8` (5.23:1) for white-text CTAs and links |
