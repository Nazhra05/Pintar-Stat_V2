# Independent Research Workspace: Statistical Sectoral Learning Framework

## 1. Purpose and Mandate
This directory (`c:\Z_Hamdan\BPS\Pintar-Stat\research\`) is an autonomous, evidence-based research and learning design environment dedicated to understanding Indonesian regional sectoral statistics (*statistik sektoral*) and designing a rigorous, effective, standalone learning architecture and educational materials for Regional Government Organization (*Organisasi Perangkat Daerah* / OPD) statistical personnel (*Agen Statistik Sektoral*, *Produsen Data*, and *Walidata* staff).

## 2. Independence and Anti-Bias Boundary
To prevent confirmation bias and premature solution lock-in:
- This workspace is maintained completely independent of pre-existing application planning, software specifications, or prototype files (`PRD.md`, `ARCHITECTURE.md`, `TODO.md`, `HANDOFF.md`, `docs/curriculum-blueprint.md`, `src/`, `reports/`).
- No pre-existing application features, pedagogical slogans, or curriculum outlines are treated as requirements or assumptions.
- All findings, pedagogical evaluations, curriculum structures, standalone learning materials, and downstream digital translation specifications must emerge strictly from verifiable evidence collected and synthesized across `PHASE_00` through `PHASE_10`.
- All research write/edit operations occur strictly inside `c:\Z_Hamdan\BPS\Pintar-Stat\research\`.

## 3. Workspace Navigation
| Artifact / Directory | Role |
|---|---|
| `README.md` | Workspace overview, boundaries, and navigation guide |
| `RESEARCH_LOG.md` | Chronological log of research actions, discoveries, and checks |
| `DECISIONS.md` | Architectural and methodological decisions with rationale and alternatives |
| `SOURCE_REGISTRY.md` | Master bibliographic and provenance ledger for every source cited |
| `KNOWLEDGE_BASE/` | Structured, traceable domain knowledge base (populated in `PHASE_04`) |
| `PHASES/PHASE_00_*` to `PHASE_10_*` | Phase-specific working papers and analyses |
| `FINAL_DELIVERABLES/` | Consolidated final research and educational package (assembled in `PHASE_10`) |

The plan, the phase registry, the live status, the tool notes and the validation record of each phase were deleted on 2026-12-31. They are in git history: `git show d468e62:research/MASTER_PLAN.md`. Where the other files still name them, they describe how the study was run. Limits, knowledge gaps and assumptions: `FINAL_DELIVERABLES/03_SOURCES_LIMITATIONS_ASSUMPTIONS_AND_FUTURE_RESEARCH.md`.

## 4. Operating Conventions
1. **Strict Phase-Gated Execution:** Only one primary phase is active at a time. A phase must reach `READY_FOR_REVIEW` and pass Orchestrator review before the next phase is authorized.
2. **Epistemic Tagging:** Every substantive claim distinguishes `[FACT]`, `[OFFICIAL_NORM]`, `[EMPIRICAL_FINDING]`, `[COMPETING_INTERPRETATION]`, `[HYPOTHESIS]`, and `[RECOMMENDATION]`.
3. **Provenance Integrity:** Local files are cited by relative path, heading, PDF page marker (`<!-- Hal. N -->`), and line range. External sources are cited by author, year, title, publication venue, URL, and verification method.
4. **Terminology Fidelity:** Official Indonesian statutory, regulatory, and EPSS terms are preserved verbatim alongside clear English analytical prose.
5. **Formatting Rule:** Em dashes are prohibited in all Markdown documents; use colons, commas, semicolons, or parentheses instead.
