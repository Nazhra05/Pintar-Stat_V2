# Consolidated Sources, Knowledge Gaps, Limitations, Assumptions, & Future Field Research (`FINAL DELIVERABLE 03`)

Program: Epistemic Audit & Research Transparency Report (`PHASE_00`..`PHASE_10`)  
Date: `2026-12-06`  
Full Master Bibliography: [`SOURCE_REGISTRY.md`](../SOURCE_REGISTRY.md) (`79` verified sources, `100%` cited in body deliverables, zero orphan citations).

---

## 1. Consolidated Source Inventory & Reliability Profile (`79` Verified Sources)

Every factual claim in this research program traces to one of `6` audited source pools cataloged in `SOURCE_REGISTRY.md`:

| Source Pool (`ID Prefix`) | Count | Authoritative Corpus & Verification Mode | Reliability & Provenance Notes |
|---|---|---|---|
| **`SRC-EPSS-01`..`05`** | `5` | Five official BPS EPSS curriculum modules (`docs/kurikulum/modul-01`..`05.md`) + original PDFs (`sumber-pdf/`). | Primary Indonesian domain standards (`[OFFICIAL_NORM]`), line- & page-verified; confirmed original print/OCR anomalies cleanly quarantined (`DEC-012`). |
| **`SRC-PSS-01`..`03`** | `3` | Local BPS sectoral coaching metadata (`kam-pembinaan-statistik-sektoral.md`, `ringkasan-pembelajaran-pss.md`, `docs/kurikulum/README.md`). | Verified existing `2 JP / 10 MCQ` microlearning baseline and corrected `SRC-PSS-02` Domain 4 aspect-weight slide typo (`95% -> 35/30/35`). |
| **`SRC-REG-01`..`20`** | `20` | Indonesian statutes, PPs, Perpres, PerBPS, Kepka BPS, Permendagri, Permenkominfo, PermenPANRB, & PerLAN (`UU 16/1997`, `UU 20/2023`, `UU 27/2022`, `PP 51/1999`, `PP 18/2016`, `Perpres 39/2019`, `PerBPS 4/2020`, `5/2020`, `3/2022`, `10/2023`, `Perka 117/2023`, `Permendagri 5/2024`, `PerLAN 10/2018`, `6/2023`, etc.). | Verified via `peraturan.bpk.go.id`, `peraturan.go.id`, `jdih.bps.go.id`, & `search_web`; corrected search-summary false claim regarding `UU 16/2023` (`DEC-006`). |
| **`SRC-INT-01`..`06`** | `6` | Primary UNECE `GSBPM v5.1 (2019)` & **`GSBPM v5.2 (June 2025)`**, UNECE admin-data GSBPM adaptation, `Gartner/DAMA`, & `UN Global Working Group on Big Data`. | Confirmed international process alignment (`44` sub-processes preserved across `v5.1 -> v5.2`) and *kompromin* non-survey guidance (`DEC-010`). |
| **`SRC-EMP-01`..`12`** | `12` | Official national/regional IPS evaluations (`2023-2024`), SDI portal evaluations (`34.17%`), KemenPANRB/BPS findings, regional `Pemda` *statsektor* implementation theses/articles, & `TPI -> TPB` audit studies. | Grounded empirical realities (`IPS 1.78 -> 2.35`, `Pemkab 1.66 -> 2.25`, *rangkap tugas*, *mutasi*, *ego sektoral*, `TPI -> TPB` downgrades); cleanly separated from norms (`DEC-003`). |
| **`SRC-PED-01`..`33`** | `33` | Peer-reviewed meta-analyses, longitudinal experiments, & Indonesian `ASN Corpu` / `MOOC` empirical studies (`Sweller`, `Kirschner et al. 2006`, `Harp & Mayer 1998`, `Adesope et al. 2017`, `Cepeda et al. 2006`, `Dunlosky et al. 2013`, `Kluger & DeNisi 1996`, `Hattie & Timperley 2007`, `Deci et al. 1999`, `Landers 2014`, `Sailer & Homner 2020`, `Bai et al. 2020`, `Hanus & Fox 2015`, `Toda et al. 2018`, `Sitzmann 2011`, `Wouters et al. 2013`, `Blume et al. 2010`, `Johnson et al. 2018`, `Gery`, `Taylor & Hung 2022`, `PerLAN 6/2023` regional MOOC/Corpu evaluations). | High-rigor empirical anchor eliminating confirmation bias toward unverified gamification or microlearning claims (`DEC-013`, `DEC-014`). |

---

## 2. Explicit `[KNOWLEDGE_GAP]` & Unverified Assumption Register

In strict compliance with research integrity standards, the following gaps could **NOT** be verified completely from accessible public/local sources and MUST NOT be fabricated or smoothed over:

1. **Exact Sub-Aspect Weight Annex of `PerBPS 3/2022` (`[KNOWLEDGE_GAP]`):**
   - While all `5` Domain weights (`28/24/19/17/12`) and all `19` Aspect weights (including Domain 4 `35/30/35`) are established `[FACT]` across `PerBPS 3/2022` and `SRC-PSS-02`, the complete official numeric indicator-by-indicator weighting table inside multi-indicator aspects (`2.1`, `2.3`, `2.4`, `2.5`, `3.1`, `3.3`, `4.1`, `4.2`, `4.3`, `5.1`, `5.3`) is not published inside `SRC-EPSS-01`..`05` (only partial clues appear, e.g., `2.1.1 ~60%` vs `2.1.2 ~40%`). Accordingly, downstream guidance prioritizes single-indicator `100%`-aspect weights (`44.73%` IPS total) and full `38/38` coverage without guessing undocumented sub-weights.
2. **Post-2024 `SIPD-RI e-Walidata` <-> `INDAH` Technical Interoperability Lag (`[KNOWLEDGE_GAP]`):**
   - While `Permendagri 5/2024` and `PerBPS 10/2023` establish legal mandates (`[OFFICIAL_NORM]`), granular empirical failure rates after `2025-2026` central API updates across diverse regencies could not be audited firsthand without live regional portal telemetry.
3. **Direct Ethnographic Baseline of Individual Regency OPDs (`[LIMITATION]`):**
   - `PHASE_02` empirical findings come from published national/provincial/regency studies (`SRC-EMP-01..12`) and official BPS evaluations rather than direct researcher field interviews inside specific *OPD* offices. Regional variance (e.g., *Papua / Maluku* vs *Jawa* *Pemkot*) remains substantial.
4. **Indonesian `MOOC` vs Blended *Coaching Clinic* Effect Size (`[HYPOTHESIS]`):**
   - No randomized trial yet tests our specific `MOD-00..06 + JA-01..08 + Tier 3B + Walidata Coaching Clinic` architecture head-to-head against BPS's existing `2 JP / 10 MCQ` baseline (`SRC-PSS-01`). All positive transfer predictions rest on cross-domain triangulation (`[HYPOTHESIS]`, NOT yet directly measured impact!).
   - `PHASE_05` found no open peer-reviewed longitudinal data of a ministry or BPS Pusdiklat that compares *coaching clinic* with async microlearning on `IPS` gains. Causal transfer projections for BPS and Pemda training therefore rest on broader meta-analyses (`Blume et al. 2010`, `Wouters et al. 2013`, `JWI 2025/2026`).
5. **Visual PDF Inspection Coverage Scope (`[LIMITATION]`):**
   - Visual `read_file` inspection of `sumber-pdf/` prioritized key structural diagrams and anomalous sections (`Modul 1` 78 pp. and `Modul 4` 66 pp. inspected end-to-end; `Modul 2, 3, 5` spot-verified around flagged OCR equations, `Gate 1`, and tables).
   - Note of 2026-12-31: `retrieval_verification_log.md` Section 2 says otherwise and is the more detailed record. There `Modul 1, 2, 4, 5` were inspected completely, and `Modul 3` (`126` pp.) was **not** inspected visually, only compared with its Markdown. Treat its formulas (`L884-904`, `L1120-1192`) as damaged by OCR and check them against a textbook (`Yamane 1967`, `Kish 2005`).
6. **Effect Sizes Taken From Search Summaries (`[LIMITATION]`):**
   - The gains of `Sitzmann (2011)` (`+20% / +11% / +14% / +9%`) and the correlations of `Blume et al. (2010)` come from summaries found with `search_web`, not from the full texts. Confidence intervals that the search did not return are left out, not estimated.

---

## 3. Core Working Assumptions Made Transparent

1. **Predominance of *Kompromin* Over Primary Surveys (`DEC-009`):** Assumes most district OPDs execute administrative compilations routinely and only occasionally run sample surveys (`MOD-05` preserved as dedicated specialization branch if wrong for a research-heavy agency).
2. **`Coaching Clinic` Bandwidth Among `BPS / Diskominfo` (`[HYPOTHESIS]`):** Assumes *Walidata Diskominfo* and *BPS Pembina Data* can allocate `2 x 90` minutes per OPD cohort (`GUIDE-08 Format C`) when existing unstructured *sosialisasi* hours are redirected.
3. **Regional `BKPSDM / Corpu` Willingness to Recognize Artifact-Based `20 JP` (`DEC-014`):** Assumes `PerLAN 6/2023` `70:20:10` credit rules permit converting verified `Tier 3A` + `Coaching Clinic` + `Tier 3B` workplace bundles into valid annual `JP` hours (`GUIDE-08 Bagian 5`).

---

## 4. Priority Empirical Field-Validation Agenda (Recommended Next Research)

Before scaling regionally or locking permanent software investments, `5` compact empirical studies should test our `[HYPOTHESIS]` predictions directly:

1. **Study 1 (`Diagnostic & Pre-Load Calibration Trial`, `n = 150-300` OPD staff across `Pemkab` and `Pemkot`):** Administer `MOD-00` + `D-Alt-01..03` across `Tier 1-4` staff to validate the `>=80%` *Expertise Reversal* cutoff empirically and measure item discrimination across `M-01..M-15`.
2. **Study 2 (`A/B Workplace Transfer Experiment`, `60-120` Days):** Compare `(A)` standard `2 JP / 10-MCQ` baseline vs `(B)` `PHASE_08` *Kompromin* `MOD-01..04 + JA-01..06` + `2` *Walidata Coaching Clinics*, measuring **objective `Tier 4` *Walidata* first-pass approval rates** (NOT self-reports!).
3. **Study 3 (`Mutasi Institutional Memory Survival Audit`):** Track `10-15` OPDs experiencing staff *mutasi/rotasi* over `6` months, measuring whether **`JA-01` Handover Passports** and `MS-Var` design-time records eliminate post-turnover `Portal SDI` release stalls (`F-07`).
4. **Study 4 (`TPI -> TPB Downgrade Reduction Study`):** Test whether `MOD-06` + `IP-07` mock `SIMBATIK` audits before submission measurably narrow the self-assessment-to-verified-IPS gap (`SRC-EMP-10`) across low-scoring `Pemkab` (`IPS < 2.2`).
5. **Study 5 (`3T Low-Bandwidth UX & Offline-First Usability Study`):** Field-test `<= 5 MB` offline packages (`PHASE_09`) on low-spec mobile devices and shared desktop PCs inside frontier *3T* districts to measure completion vs *rangkap tugas* dropout.
