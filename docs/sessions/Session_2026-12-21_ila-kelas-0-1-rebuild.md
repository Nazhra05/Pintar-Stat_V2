# Session 2026-12-21: ILA skill refinement and Kelas 0 / 1.1-1.2 rebuild (D-38)

Owner-driven session refining `/interactive-learning-architect` through `/grill-me` and `/learn`, then rebuilding Kelas 1 Langkah 1.1-1.2 and Kelas 0 Langkah 0.1-0.4 on the new `IlaShell` / `IlaSummaryCard` pattern.

## Completed work
| Area | Result | Notes |
|---|---|---|
| `/interactive-learning-architect` skill | Updated twice (committed `3b17a64`, then `/learn` proposal applied) | Added Source Isolation Gate, open mechanic catalog, `direct_instant` vs `explicit_commit`, naive-learner prompt clarity check, calm Warm Amber wrong verdicts, and varied editorial summary card compositions |
| Shared ILA shell | Created `src/components/langkah/ila/ila-shell.{tsx,css}` and `src/domain/learning/ila-motion.ts` | Minimal topbar (`Keluar`, title, thin GPU `scaleX` progress bar), dock-centered feedback with `Kembali`, compact `IlaSummaryCard` (`max-width: 560px`), `useSyncExternalStore` step persistence |
| Kelas 1 Langkah 1.1 and 1.2 | Rebuilt on `IlaShell` (`kelas-1-1.*`, `kelas-1-2.*`, `langkah-1-1.tsx`, `langkah-1-2.tsx`) | Removed `=SUM()` and math-drill framing, grounded card titles in official module concepts (`Interoperabilitas Data`, `Standar Data: Ukuran dan Satuan`), fixed Sangir Balai Janggo choice wording, deleted `langkah-1-1.css` and `langkah-1-2.css` |
| Kelas 0 Langkah 0.1 to 0.4 | Rebuilt in parallel by 4 isolated `worker` subagents under strict Source Isolation Gate | Fresh OPD scenarios from `docs/kurikulum/` only: 0.1 `direct_instant` card triage (fanned deck + `164` hero art), 0.2 `direct_instant` tap-to-bar grouping (compression funnel art), 0.3 36-dot simulator + official role table (3-tile triad art), 0.4 unambiguous misled-leader decision board + 4-stop handover (stepped diagonal pipeline art) |
| Obsolete files removed | Deleted `kelas-0.ts`, `kelas-0.test.ts`, `sort-step.ts`, `sort-step.test.ts` | Verified zero remaining imports in `src/` |

## Decisions
- Added `D-38` in `DECISIONS.md` capturing the Source Isolation Gate, minimal `IlaShell`/`IlaSummaryCard` chrome, dual evaluation physics (`direct_instant` vs `explicit_commit`), naive-learner prompt clarity check, and concept-varied editorial summary card art.

## Verification (2026-12-21)
- Forbidden token scan (`·`, `✓`, `✕`, `#f43f5e`, `#be123c`, `#fff1f2`, `Kartu Saku`, `Progres tersimpan`, `Pelajari lebih lanjut`) across all 12 Kelas 0 production files: 0 hits.
- `npm test`: 110/111 pass (`kelas-0-1` 9/9, `kelas-0-2` 8/8, `kelas-0-3` 7/7, `kelas-0-4` 10/10, `kelas-1-1` 4/4, `kelas-1-2` 5/5); 1 pre-existing failure in `db.integration.test.ts` (expects 5 public tables, local dev DB has 10).
- `npm run type-check`: exit 0.
- `npm run lint`: exit 0.
- `npm run lint:oxlint`: `Found 0 warnings and 0 errors.` on 74 files.
- `npm run db:seed -- course-done`: `state: "course-done"`, `rahmiCompletions: 8`.
- **Not verified in a live browser** (port 3000 owner server lock / D-37 open item).

## Open follow-ups
- Browser check of rebuilt Kelas 0 (`0.1`-`0.4`) and Kelas 1 (`1.1`-`1.2`) at `1440x900` and `390x844`.
- Decide whether to migrate Kelas 1 Langkah 1.3 and 1.4 from legacy `LangkahFrame` to `IlaShell` (Inbox).
- Update `verify-pintar-stat` journeys for `0.1`-`0.4`, `1.1`, and `1.2` once browser verification under D-37 is resolved (Inbox).
- Pre-existing unrelated working-tree edits (landing, beranda, globals, navbar, footer, illustrations, `AGENTS.md`, `e2e/foundation.spec.ts`) were left uncommitted.
