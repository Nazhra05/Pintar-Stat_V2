# Research Methodology, Provenance, and Quality Standards

The study is finished. `RESEARCH_STATE.md` and `PHASE_REGISTRY.md`, named in section 5, are in git history (`research/README.md`).

## 1. Source Registration & ID Conventions
Every primary and secondary source used in any phase must be registered in `SOURCE_REGISTRY.md` before or concurrently with its citation in a deliverable.

| Prefix | Category | Examples |
|---|---|---|
| `SRC-EPSS-01` .. `05` | Official BPS EPSS Series Modules (Markdown + paired PDF) | Modul 1 SDI through Modul 5 SSN |
| `SRC-PSS-01` .. `03` | Supplementary local BPS/PSS curriculum files | KAM PSS, Ringkasan Pembelajaran PSS, `docs/kurikulum/README.md` |
| `SRC-REG-xx` | Indonesian Laws, Government Regulations, Presidential/BPS/Ministerial Regulations | UU 16/1997, PP 51/1999, Perpres 39/2019, PerBPS 3/2022, Perka BPS 117/2023 |
| `SRC-INT-xx` | International Statistical Standards & Frameworks | UNECE GSBPM v5.1, UNSD NQAF Manual (2019), UN Fundamental Principles |
| `SRC-EMP-xx` | Empirical Studies, Government Reports, BPS/OPD Audits, Indonesian Public Administration Literature | Academic studies on SDI/EPSS/ASN capacity, BPS/KemenPANRB evaluation reports |
| `SRC-PED-xx` | Peer-Reviewed Learning Science, Adult/Workplace Learning, & Instructional Design Literature | Meta-analyses, systematic reviews, cognitive load, gamification, microlearning, ASN Corpu |

## 2. Provenance Citation Formats

### 2.1 Local Curricular Sources
Citations to files in `c:\Z_Hamdan\BPS\Pintar-Stat\docs\kurikulum\` must include:
- Source ID (for example `SRC-EPSS-01`)
- Relative path from repo root (for example `docs/kurikulum/modul-01-satu-data-indonesia.md`)
- Heading / section number
- PDF page marker if present (`<!-- Hal. N -->`)
- Exact Markdown line range (for example `L312-L345`)
- If verified against the paired PDF in `sumber-pdf/`, explicitly note `PDF-verified p. N`.

Example: `[SRC-EPSS-01: docs/kurikulum/modul-01-satu-data-indonesia.md, Bab 2.2.1 (Hal. 25), L320-L348]`.

### 2.2 External Regulatory, Statistical, and Academic Sources
Citations to external sources must include:
- Source ID (for example `SRC-REG-01`)
- Author / Issuing Body, Year, Exact Title, Publication/Regulation Number
- Resolved canonical URL (not solely an opaque redirect URL when direct resolution is verifiable)
- Retrieval method (`search_web` summary, direct HTTP fetch via `curl.exe`, or downloaded/verified official text) and access date (`YYYY-MM-DD`).

## 3. Epistemic Tagging Taxonomy
All major analytical claims, syntheses, and design decisions must carry explicit epistemic tags so readers can immediately audit certainty and evidence type:

| Tag | Meaning | Requirement |
|---|---|---|
| `[FACT]` | Directly observed, objective, verifiable state of an artifact or event | Verified directly via file inspection, tool output, or unambiguous primary record |
| `[OFFICIAL_NORM]` | Prescriptive rule, definition, mandate, or rubric in Indonesian law, regulation, or official BPS/UNECE standard | Must cite exact statutory/official document and article/section; never conflated with actual practice |
| `[EMPIRICAL_FINDING]` | Observation grounded in empirical data, survey, evaluation, audit, or peer-reviewed experimental/field study | Must cite methodology, sample/context, and limitations or effect-size nuance |
| `[COMPETING_INTERPRETATION]` | Area where scholarly, regulatory, or practitioner sources disagree or offer alternative explanations | Must present at least two perspectives fairly with supporting evidence |
| `[HYPOTHESIS]` | Plausible inference or working proposition bridging an evidence gap where direct empirical data is unavailable | Must be labeled explicitly as untested/inferred and targeted for sensitivity check or validation |
| `[RECOMMENDATION]` | Actionable design, pedagogical, or implementation decision derived from prior evidence | Must trace explicitly to supporting `[FACT]`, `[OFFICIAL_NORM]`, and `[EMPIRICAL_FINDING]` tags |

## 4. Anti-Bias & Critical Evaluation Protocols
1. **Strict Workspace Isolation:** Do NOT read, quote, or reverse-engineer `PRD.md`, `ARCHITECTURE.md`, `TODO.md`, `HANDOFF.md`, `docs/curriculum-blueprint.md`, `src/`, or `reports/`.
2. **No Assumed Pedagogical Efficacy:** In `PHASE_05` and `PHASE_07`, methods such as *Fun Learning*, *Microlearning*, gamification (points, badges, leaderboards), storytelling, simulations, and multiple-choice quizzes must be evaluated rigorously for:
   - empirical effect sizes and moderating conditions,
   - cognitive load and overjustification / novelty-decay risks,
   - suitability for adult civil servants (*ASN*) handling complex regulatory/statistical compliance workflows,
   - conditions where job aids, worked examples, spaced retrieval, or coached workplace practice outperform "fun" mechanics.
3. **Distinguish Norm vs Practice:** Regulatory definitions (`[OFFICIAL_NORM]`) describe what OPDs *should* do, not what they *actually* do. Every phase must guard against treating BPS module ideals as descriptions of on-the-ground OPD readiness.
4. **Formatting & Language Discipline:**
   - Analytical prose is written in clear English while preserving original Indonesian statutory/EPSS terms verbatim (e.g., *Pembina Data*, *Walidata*, *Produsen Data*, *Kompilasi Produk Administrasi / Kompromin*, *Rekomendasi Kegiatan Statistik / ROMANTIK*, *Tingkat Kematangan*).
   - Standalone learner materials in `PHASE_08` may adopt Bahasa Indonesia (or bilingual Indonesian/English glossary scaffolding) as justified by `PHASE_06` and `PHASE_07` audience analysis.
   - Zero em dashes (`U+2014`) in any Markdown file inside `research/`.

## 5. Checkpoint, Recovery, and Controlled Backtracking Protocol

### 5.1 Phase State Machine
Valid phase statuses:
- `NOT_STARTED`: Upstream dependencies not yet cleared or phase not authorized.
- `IN_PROGRESS`: Currently authorized and under active research.
- `CHECKPOINTED`: Partial phase work safely persisted to disk due to scope size or turn limits, ready for seamless continuation in the next turn.
- `READY_FOR_REVIEW`: All phase completion criteria met and self-validated; awaiting Orchestrator gate approval.
- `REVISION_REQUIRED`: Orchestrator identified gaps or defects requiring targeted rework before advancing.
- `COMPLETED`: Orchestrator approved gate; locked as baseline for downstream phases.
- `BLOCKED`: External dependency, missing critical source, or unresolvable tool constraint prevents progress.

### 5.2 Checkpointing Procedure
When pausing mid-phase (`CHECKPOINTED`):
1. Persist all completed partial artifacts inside `PHASES/PHASE_XX_*/`.
2. Update `RESEARCH_STATE.md` with exact completed sub-tasks, pending sub-tasks, active open questions, and exact resume step.
3. Log checkpoint state in `RESEARCH_LOG.md` and `PHASE_REGISTRY.md`.
4. Report concisely to the Orchestrator using the Monitoring Interface format.

### 5.3 Controlled Backtracking Procedure
If a later phase (`PHASE_N`) uncovers a material error, omission, or contradiction in an earlier `COMPLETED` phase (`PHASE_K`, where `K < N`):
1. Halt progression on affected sections of `PHASE_N`.
2. Record the contradiction and affected artifact paths in `RESEARCH_LOG.md` and log a backtracking entry in `DECISIONS.md`.
3. Mark the impacted earlier deliverable or phase for controlled reopening in `RESEARCH_STATE.md` and report to the Orchestrator for authorization before altering locked prior-phase baselines.

## 6. Gate Self-Validation Requirement
Before setting any phase to `READY_FOR_REVIEW`, the agent must run objective verification checks (file existence, non-empty content, zero em dashes, provenance spot checks, and criterion-by-criterion audit) and record the exact command outputs in a phase validation artifact.
