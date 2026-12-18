# Audit: learning design system and harness (2026-12-18)

Scope: why the learning experience keeps needing owner correction, and why the harness burns tokens and time. Audit only: no code, curriculum, or authoritative document was changed. Evidence is cited as file paths, `file:line`, or numbers from the local Claude Code transcripts (measured with a throwaway script; raw token counts, not billing).

Evidence labels: **[Doc]** stated in a project or official source, **[Measured]** counted from transcripts or git, **[Inference]** my reading of the evidence, **[Unknown]** needs a human answer.

---

## A. Root cause analysis

### A1. Learning quality

**1. Activities are designed mechanic-first; nothing defines what learning looks like.** [Doc] The blueprint tables (`docs/curriculum-blueprint.md` section 6) have the columns Langkah, Mechanic, Visual, Named. The storyboard spec table (`docs/content/README.md`, "Per-file template") has idea, mechanic, visual, named term. `PRD.md` FR-03 requires every Langkah to have "the learner changes something with one mechanic" and a reacting visual. No document asks for an observable objective, the misconception being targeted, the evidence that learning happened, or a transfer item. [Measured] Your pilot review (L-20 session) rejected exactly this: 0.1 "they just copy", 0.2 "they only copy the formula and click Periksa", 0.3 "click next, and it gives me nothing". All three storyboards were rewritten and two mechanics rebuilt by subagents. [Inference] Without a written learning criterion, reviewers (human or agent) can only judge whether the screen matches the storyboard, not whether the storyboard teaches.

**2. Pedagogy is validated after code and polish, not before.** [Measured] Order in the L-20 session: storyboards approved as text (C-02), Langkah built, then `impeccable`, a `better-interface` review, mobile fixes and a deslop pass, and only then did you try the mechanic and reject it. You then asked for "mechanic first, polish after I say it is good" (recorded in the `build-review-workflow` memory). The rule exists in memory but not in `WORKFLOW.md`, so nothing enforces it.

**3. The pedagogy has been replaced wholesale six times in three weeks.** [Measured] D-09 case sessions, D-13/D-17 GSBPM course chain, D-31 Brilliant-style GSBPM, research-v2 modules `MOD-00` to `MOD-06` (about 70 commits on 2026-12-07 and 12-08), Option B micro-bites (L-13, L-14), the 4-beat player and domain engines (L-15 to L-19), then D-32 curriculum v2 and the D-33 reset that deleted all of it. [Doc] The literacy gap that triggered D-32 was already written down on 2026-12-06: `research/PHASES/PHASE_02_LEARNER_AND_OPD_REALITY/opd_personnel_and_roles.md` section 3.3 names "difficulty distinguishing data vs statistik, survei vs kompromin". The curriculum built the next day started at Standar Data, ROMANTIK and Quality Gate. [Inference] The evidence was there; no step forced "what must the learner already know?" into the curriculum design. The five-persona first-time-user review (about 700 KB in `reports/`, three rounds) is simulated and did not catch it. The correction came from real BPS staff.

**4. Domain interpretation drifts from the sources in places.**
- [Doc] The blueprint Kelas 5 goal is "the agent can write the Standar Data of Dataku". `docs/kurikulum/modul-01-satu-data-indonesia.md:363-365` and `:455` say standar data is **set** by the pembina data or the head of the agency; the produsen data **gives input** (`:481`). Metadata, in contrast, **is compiled by the produsen data** (`:385`). So metadata is an independent-execution competency; Standar Data is apply-and-give-input.
- [Doc, owner-reported] The blueprint's submission flow (OPD to e-Walidata to portal) does not match the flow BPS staff describe for KCDA and DDA: a BPS template passed via Kominfo, filled by the OPD, and returned (section B, answer 2).
- [Doc] "Agen Statistik Sektoral" is not a statutory role (`research/PHASES/PHASE_01_ECOSYSTEM_AND_REGULATION/ecosystem_regulatory_analysis.md:77-78`); the documented duties are those of the Produsen Data Tingkat Daerah.
- [Doc] **The legal basis under the modules has been replaced.** `docs/kurikulum/sumber-pdf/UU Nomor 28 Tahun 2026.pdf` (UU 28/2026 tentang Satu Data Indonesia, signed 3 November 2026, LN 2026 No. 183) Pasal 139 revokes every regulation on SDI implementation, which includes Perpres 39/2019, the basis of `modul-01`. Terms that change: the SDI cycle has 7 stages (Pasal 10: perencanaan, pengumpulan, pemeriksaan, penghimpunan, penyimpanan, penyebarluasan, penggunaan dan pemanfaatan), not the 4 tahapan in blueprint 4.2. Standar Data covers struktur, format, definisi dan klasifikasi, metode pengumpulan dan pengolahan, parameter kualitas (Pasal 52(2)), not the 5 components in blueprint 5.3. Metadata must state 8 items (Pasal 53(2)). "Daftar Data" becomes "daftar kebutuhan Data" (Pasal 11). The walidata is "Wali Data Daerah" (Pasal 47(6)). Implementing regulations are due within one year (Pasal 140).
- [Measured] The first 0.2 storyboard used an invented definition ("data is a note per event"); you pointed out the module has a better one. The rewrite now quotes the official text. A "Grounding" field existed but did not require a verbatim quote, so wording drifted.

**5. Some current activities still pass the screen without the concept.** [Inference, from the proposed tests in section D]
- 0.4 screen 2 (`docs/content/kelas-0/langkah-4.md`): drag the number to "the next stop", where only one order is accepted. That is a Next button with a drag gesture: no decision.
- 0.3 need 1 says "mendatangi dan mencatat setiap penduduk, tanpa terkecuali" next to a button captioned "Datangi semua". The learner can match words without discriminating census from survey. You judged 0.3 good overall; this is a small cue to remove, not a redesign.

### A2. Tokens and development time

**6. Context length per call, not the work itself, is the main cost.** [Measured]

| Session | Main model calls | Main cache read | Average context per call | Subagents |
|---|---|---|---|---|
| 2026-12-18 L-20 pilot (`edc47ccc`) | 265 | 93.4M | about 352k | 8 Sonnet, 6.7M raw |
| 2026-12-17 curriculum v2 + 7 other tasks (`1416c120`) | 476 | 133.9M | about 281k | 3 web-fetch, 0.1M |
| 2026-12-17 shorter session (`09368562`) | 148 | 28.6M | about 193k | 1 web-fetch |

Each tool call re-reads the whole conversation. The 12-17 session covered curriculum v2, C-01, C-02, W-12, V-01 and U-34 to U-36 without a clear between them. The 7.6M "effective" figure you were shown is consistent with about 100M raw tokens, most of them cache reads. Both numbers are estimates.

**7. The main agent does the work and also delegates it.** [Measured] In the L-20 session the main agent ran 204 shell commands (33 inline Python scripts, mostly evidence processing) and opened at least 15 screenshots itself, while subagents opened the same screenshots and code (`langkah-frame.tsx` read 5 times across subagents). There was no single owner of visual inspection.

**8. The written harness targets a different platform.** [Doc] `WORKFLOW.md` (19 KB), `.agents/skills/router/SKILL.md` and `.agents/agents/*.md` are written for Antigravity: `invoke_subagent`, `flash`, `flash_lite`, Gemini 4 Neon. Claude Code loads none of those agents, and `router` is not in the Claude Code skill list. [Measured] In the L-20 session all subagents were `general-purpose` Sonnet agents with hand-written briefs; each started by writing 66k to 158k tokens of fresh context. No `tickets/L-20.md` exists although L-20 was the largest task. In practice the ticket flow is bypassed, but every session still reads it.

**9. The same rules are written in many places, and stale context is read every session.** [Doc]
- The verification rule appears in `AGENTS.md` rule 5, `DECISIONS.md` W-01, `WORKFLOW.md` "Test evidence", router `SKILL.md` steps 4 and 7, `.agents/agents/worker.md`, and `TODO.md` rule 5.
- `TODO.md` Inbox has at least six items about deleted code (`diagnostic-triage.tsx`, `module-runner.tsx`, `/mulai`, the seed "Cek Awal", e2e Flow 2, `readiness`/`job-aids` components).
- Missing files are still referenced: `CLAUDE.md` (`PRD.md:3`, `TODO.md:10`), `docs/archive/DESIGN.md` and `docs/PRD-v3.0-draft.md` (`AGENTS.md` document map), `docs/research/app-*-draft.md` (`PRD.md`), `docs/DONE_ARCHIVE.md` (`WORKFLOW.md`).
- `.agents/agents/designer.md` points to `c:\Z_Hamdan\BPS\Pintar-Stat` and the Stormlikes spec. `docs/UI_UX_DESIGN_SPEC.md` (90 KB) specifies routes that D-33 deleted.

**10. Review effort goes into polish before the learning is settled.** [Measured] The 12-17 session ran `better-interface` plus seven `better-*` sub-skills inline in the main context. The L-20 session ran `impeccable`, `better-interface`, deslop and `code-review` on mechanics that were rebuilt hours later. The memory pipeline (impeccable, better-interface, Emil, deslop, code-review, Oxlint) is sound as a once-per-Kelas gate. It is expensive as a per-iteration gate.

**On your branch question (L-20 session):** branches cost almost no tokens. Worktrees cost minutes, not tokens: `npm ci`, and the junction breakage in the `TODO.md` Inbox. The token cost is long sessions and fresh subagents rediscovering context.

**Super-set, the current harness, and ICM** (owner answer 2026-12-18; Super-set read from a shallow clone of `github.com/Nazhra05/Super-set`, last commit 2026-12-05):
- [Doc] PINTAR-STAT is an adoption of Super-set's `agy-app-project-workflow` (the Antigravity variant). Super-set also ships `app-project-workflow` for Claude Code, with `.claude/agents/router.md`, `worker.md`, `reviewer.md` and others, started by `claude --agent router` or by router mode in `.claude/settings.local.json`. That variant was never installed here. This is why Claude Code sessions run without a router (finding 8).
- [Doc] The project then diverged from the template: W-12 removed `guard.sh` and `verify.sh`, which Super-set's router still calls, and D-29 and D-30 rewrote the briefs. Re-installing the template would reintroduce removed rules.
- [Doc] Super-set keeps one byte-identical copy per platform (for example `tools/guard.sh`, 9112 bytes, three times). For a project used on two platforms, copying both variants doubles every rule.
- **What worked in the Super-set app flow:** bounded tickets with `Allow` lists, reviewers by risk tier that found real blocking bugs (4 of 9 tickets on 2026-12-07, `docs/sessions/Session_2026-12-07_research-v2-app-build.md`), and capped report lengths.
- **What failed:** it is a software ticket flow with no gate for learning design. High throughput on an unvalidated curriculum built the wrong app fast. The scope guard had zero catches in 76 tickets (W-12). No token data from that era is available locally.
- [Doc] **The missing mechanism already exists in Super-set, in the other plugin.** `content-project-workflow` has approval gates: brief, storyboard, animatic ("the visual concept of every script line is approved here"), vertical slice ("one scene built to final quality ... sets the bar"), then shots. A `frame-prep` agent prepares evidence, a `visual-reviewer` reports each item as `seen` or `inferred`, and the producer "opens frames only at approval gates". These map directly to learning card, unstyled prototype, and one polished Langkah. Borrow these gates into this project's workflow; do not install a second plugin.
- [Doc, secondary] **ICM** (Interpretable Context Methodology; Van Clief and McDermott, arXiv 2603.16021): numbered stage folders, each with a `CONTEXT.md` that states inputs, process, outputs and checks, plus a root `CONTEXT.md` that routes. One agent reads only the current stage's files, instead of orchestration code and many agents. Community write-ups note two limits: the structure is fixed at setup, and stage outputs are overwritten (git covers versioning here).
- [Inference] **Would ICM make routing easier and cheaper?** For the learning content pipeline, probably yes. Its stages are sequential, mostly single-agent judgment work, and plain Markdown routing works the same in Claude Code and Antigravity. For application code, little gain: code lives in `src/`, not in stage folders, and the token cost there comes from long sessions and subagent rediscovery, which ICM does not remove. Recommendation: apply the ICM idea only to content, using the existing `docs/content/` folder (section E3). Measure it on Kelas 1 before adopting more.

---

## B. Competency boundary

Basis: the documented duties of the Produsen Data Tingkat Daerah (`modul-01:481`), metadata compilation (`modul-01:385`), the Daftar Data procedure (`modul-01:619-623`), walidata checks (`modul-01:563`), and the KAM objectives (`docs/kurikulum/kam-pembinaan-statistik-sektoral.md`). Levels: **P** perform independently, **C** understand and coordinate, **A** awareness only, **X** out of scope.

| Competency | Level | Basis |
|---|---|---|
| Tell data (raw records) from statistik (processed summary); see own records as data | P | ringkasan 01 [Doc] |
| Know where OPD numbers come from: sensus, survei, Kompromin; most OPD output is Kompromin | P (recognize), A (survey method) | ringkasan 01, modul-03 Table 2 [Doc] |
| Know what one row represents and what a column (variabel) is | P | prerequisite for metadata variabel (modul-01:385) [Inference] |
| Keep a table tidy: one value per cell, one unit per column, one name or code per region, blank is not zero | P | research defect list (blueprint section 7) [Doc] |
| Compute and check totals, percentages (right denominator), average versus median, change | P | needed to produce and check own data [Inference] |
| Label a table: title, unit, period, source | P | bridge to metadata [Inference] |
| Complete own data with metadata: sumber, waktu dan metode pengumpulan, cakupan wilayah, tingkat kualitas, riwayat perubahan, produsen, jadwal pemutakhiran | P | UU 28/2026 Pasal 53 ("wajib melengkapi Data dengan Metadata"); modul-01:385 [Doc] |
| Check own data before sending: plausibility, completeness, identifiers removed, open format | P | modul-02 quality dimensions; produsen must comply before walidata checks (modul-01:563) [Doc] |
| Identify own unit's data for the Daftar Data and send it to the walidata | P (own unit), C (forum) | modul-01:619-623 [Doc] |
| Apply the Standar Data, Metadata and Kode Referensi set by BPS for Data Statistik; give input when a definition is missing | C (apply: P) | UU 28/2026 Pasal 41(3), 44(2), 55(3), 56(3); modul-01:481 [Doc] |
| Read a data template (definitions, units, period), fill it from OPD records, check it, and return it to Kominfo | P | BPS staff via the owner, 2026-12-17 [Doc, owner-reported] |
| Work with the walidata (Kominfo): hand over, receive returns, fix | C | modul-01:563 [Doc] |
| Know that a survey by the OPD needs a BPS recommendation (ROMANTIK) before collection | C (when to ask), X (design the survey) | ringkasan 07 [Doc] |
| GSBPM phases, SDI principles as a whole, SSN, kelembagaan principles, EPSS and IPS | A | KAM objectives 2, 5 to 7 [Doc] |
| Sampling, weighting, inference, setting Standar Data, walidata tasks, EPSS evidence compilation | X | not a produsen duty [Inference] |

**Owner answers (2026-12-18) and what they change:**
1. **Actors:** the structure is agen sektoral, walidata (Kominfo), Bappeda and BPS, and the app serves the agen sektoral only. Other roles appear only as the people the agent hands data to or receives requests from. The Walidata Pendukung is not a separate audience. Change: drop C-level content about other roles' work, and keep "who receives your data and what they check".
2. **How data really moves** (BPS staff via the owner, 2026-12-17; covers KCDA and DDA): BPS gives Kominfo a template of the data it needs. Kominfo passes it to the relevant OPD. The OPD fills it, as hardcopy or as a soft file following the template, and returns it to Kominfo. Kominfo compiles everything for BPS. [Inference] This contradicts blueprint section 9, answer 7, which assumed SIPD-RI e-Walidata ("Likely"), at least for KCDA and DDA. It moves the core P-level task to: **read a template's definitions, units and periods; fill it correctly from the OPD's records; check it before returning it**. Part A tidy-table and summary skills (Kelas 1 and 2) become directly job-relevant. Kelas 8.1 should model returning a filled template to Kominfo, not an e-Walidata form.
3. **Legal basis, verified in `UU Nomor 28 Tahun 2026.pdf`:** perangkat daerah kabupaten/kota are Produsen Data (Pasal 41(1)g). They "wajib menerapkan Standar Data, Metadata, dan Kode Referensi dan/atau Data Induk serta Standar Keamanan Data" (Pasal 41(3)), and "wajib menjamin keabsahan, kualitas, keterandalan, dan integritas Data" (Pasal 41(4)). Data Statistik follows the standards "ditetapkan oleh badan yang menyelenggarakan tugas pemerintahan di bidang statistik", that is BPS (Pasal 44(2)). The national standard and metadata are set by the Penyelenggara after a participatory process (Pasal 55). Kode referensi is mandatory for every Produsen Data (Pasal 56(3)). Consequences:
   - Kelas 5 is "apply the BPS standard", not "write it". This settles the earlier open question about who sets the standard.
   - Metadata is an obligation of the producer (P level). Its 8 items give Kelas 6 and 3.3 a legal anchor.
   - "Keabsahan, kualitas, keterandalan, integritas" is the legal reason for Kelas 7 checks.
   - The owner's sentence on the UU fits as the "why it matters" framing in 0.4 and 4.1.
   - [Unknown] Whether BPS's own rules on Standar Data and Metadata (PerBPS 4/2020, 5/2020, cited in `modul-01`) stay in force under Pasal 44(2) or fall under Pasal 139: ask BPS. Until then, teach the concepts and avoid citing regulation numbers on screen.
4. **Certificate:** still expected, and the competency assessment is **completing every Kelas**. Consequence: completion becomes the assessment. Every Langkah's evidence step must pass the copy and click-through tests (section D2), or the certificate certifies clicking. [Doc] This changes `PRD.md` section 7, question 1 (post-test, 10 questions, pass mark 70) and the prize selection, which assumed a test. Owner decision: update the PRD when convenient.
5. **Learner baseline:** unknown and not measurable now. Communication with agents runs mostly through Kominfo, not BPS. Change: the validation plan (section H) relies on in-app evidence once the app is used, not on interviews.
6. **JP, verified in the LAN guideline** (`Keputusan Kepala LAN 567/K.1/PDP.06.1/2025`):
   - Microlearning is content "disetarakan paling banyak 3 (tiga) JP" that answers one problem. Macrolearning is at least 4 JP; for macrolearning, each agency may set its own conversion policy, summing activity durations.
   - Microlearning conversion: `JP = total duration (minutes) x number of activities / 135`, where 135 minutes is the 3 JP maximum (so 45 minutes per JP). The guideline's sample content sheet also says 50 minutes for 1 JP, so the document is not fully consistent.
   - [Inference] Applied to the whole app (31 Langkah of about 3 minutes, so 93 minutes and 31 activities), the formula gives about 21 JP, far past the microlearning cap. The formula does not fit many tiny activities.
   - Applied per Kelas, with each Kelas as one microlearning and each Langkah as one activity (for example 4 Langkah x 3 minutes: 12 x 4 / 135 = 0.36 JP), the 9 Kelas sum to about 2.9 JP. That is close to the KAM's 2 JP and inside the microlearning range.
   - The JP unit and per-Kelas versus whole-app accounting is a decision for you and BPS Pusdiklat. In every case, record real minutes per Langkah: estimated in the card first, measured in the app later. JP is never shown to learners.

**Still open** [Unknown]: whether PerBPS 4/2020 and 5/2020 still apply (see answer 3); whether agents take part in the daftar kebutuhan Data; whether hardcopy filling is common enough to teach transcription checks; the yearly calendar, since the Perpres-based months in blueprint section 1 lose their basis until the UU's implementing regulations are out.

---

## C. Curriculum architecture

**Keep (valid, evidence-backed):** the D-32 two-part structure (literacy, then the agent's own job), sector packs, the Dataku thread, small real-looking data, official terms named last, Kelas 1 to 2 built from the documented defect list, and the 0.2 and 0.3 storyboards as you approved them.

**Change:**
1. **One concept graph, not two courses.** Every Part B Langkah names the Part A concept it depends on and opens by recalling it. Every Part A Kelas ends with one transfer item in the learner's own sector. Threads that already exist implicitly:

   | Part A concept | Reused in Part B |
   |---|---|
   | 1.3 one name per region | 5.4 kode referensi |
   | 1.4 blank is not zero | 7.2 kelengkapan |
   | 2.2 denominator | 5.1 definition changes the number |
   | 3.3 table caption | 6.x metadata |
   | 0.4 who uses your number | 4.1 OPD to walidata to portal |

2. **Add the missing prerequisite:** "one row is one unit (orang, kunjungan, desa); each column is a variabel". The word "variabel" appears nowhere in the Part A storyboards (grep of `docs/content/`), yet Kelas 6 asks for "metadata variabel". This is also the concept behind the confusing "satu baris satu kejadian" in the first 0.1; it needs a decision activity, not copying.
3. **Re-scope Kelas 5** from "write the Standar Data" to "apply the standard definition and classification, see what changes when they differ, and know when to give input". Keep 5.1 and 5.2 (rule toggle); 5.3 becomes "declare which standard Dataku follows" instead of authoring one.
4. **Model the real data flow** (owner answer 2 in section B): BPS template, then Kominfo, then the OPD, then back to Kominfo, then BPS. Use it in 4.1 (who and when) and 8.1 (return a filled template with its checks). Replace the e-Walidata assumption. No separate Walidata Pendukung content (owner answer 1).
5. **Update the legal vocabulary to UU 28/2026** where content names it: 4.2 uses the 7-stage Siklus SDI, or teaches only the stages the agent touches (pengumpulan, pemeriksaan, penyebarluasan), the latter being the smaller choice. 5.3 uses the UU's Standar Data scope. 6.x uses the 8 metadata items. 4.4 says "daftar kebutuhan Data". 4.2's month calendar waits for implementing rules.
6. **Reconsider, do not cut yet:** 3.1 and 3.2 (chart choice, misleading axes). The agent's documented job is producing and sending data, not publishing charts. They may still earn their place as "sense of statistics". Decide after Kelas 0 to 2 are tested with real agents.
7. **Before writing any new Langkah, check that its concept is not already taught.** 0.4 and 4.1 both teach the flow of a number. Make 0.4 the "why" (use and decision) and 4.1 the "who and when" (roles and calendar), with no second flow animation.

---

## D. Instructional design standard

### D1. Learning Design Card
Every Langkah file starts with this card. It replaces the first rows of the current spec table: 9 lines, written before any screen. Because completing every Kelas is the certificate's assessment (section B, answer 4), the Evidence row carries the weight of a test item.

| Field | Content |
|---|---|
| Objective | Observable verb plus object, and level P, C or A (for example "decides whether a blank or a 0 is correct for a unit that did not report", P) |
| Why at work | One sentence from the OPD's real work |
| Source anchor | `file:line` plus the verbatim phrase the concept rests on |
| Prerequisite | Langkah IDs the learner must have done |
| Misconception | The specific wrong belief this Langkah breaks (from `research/PHASES/PHASE_06_SYNTHESIS_AND_LNA/misconceptions_and_failure_modes.md` where possible) |
| Cognitive act | Decide, classify, detect, construct, predict, compare, or explain |
| Evidence | What the learner produces that cannot be produced by copying, guessing, or matching words |
| Transfer item | One short item in a different sector, checked the same way |
| Minutes | Estimated learner time; summed internally for JP, never shown on screen |

The mechanic is chosen **after** the card, to serve the cognitive act. The rhythm Kasus, Coba, Lihat, Namai, Simpan stays as the default, but Coba must be a decision, not an entry.

### D2. Rejection tests (each is pass or fail; one fail sends the card back)
1. **Copy test:** can the learner pass by copying a value that is visible on screen?
2. **Click-through test:** does any screen other than Kasus or Namai advance without a decision?
3. **Cue test:** does the prompt reuse words from the correct option's label?
4. **Remove-the-UI test:** if the interaction were replaced by one sentence, would anything be lost? If not, the interaction is decoration.
5. **Feedback test:** does wrong-answer feedback state the consequence (what goes wrong in the data or the decision), not only "Belum tepat"?
6. **Source test:** does every named term match the source anchor's wording?

Applied to today's files: 0.4 screen 2 fails test 2. 0.3 need 1 fails test 3 (minor). The first 0.1 and 0.2 versions failed test 1, which is what you found by hand.

### D3. Five-lens evaluation (one short evaluator pass, at two points only)
- **When:** on the card plus storyboard before code, and on the unstyled prototype after it is built.
- **Lenses:** domain accuracy (test 6), pedagogy (tests 1 to 4 plus "does the misconception get confronted?"), context (is the "why at work" visible on screen 1?), interaction (test 5, and is it understandable without extra text?), effectiveness (does the transfer item check the same concept in a new setting?).
- **Output:** a 25-line maximum verdict per Langkah. Visual polish is not judged here.

---

## E. Harness architecture

### E1. Stages, owners and gates
| Stage | Who | Context it reads | Output | Gate |
|---|---|---|---|---|
| 1 to 3. Domain interpretation, competency, progression | Main session with you | Blueprint, the needed source sections by line range | Blueprint edits | You approve |
| 4. Learning Design Cards for one Kelas | Main session | Blueprint, Kelas storyboards, misconception list | 3 to 4 cards | **You approve cards (cheapest point to fix)** |
| 5. Storyboard per Langkah | Main session | Card, `docs/content/README.md` | Langkah file | Evaluator pass (D3), text only |
| 6. Unstyled prototype | One Sonnet subagent per Langkah (parallel only if files are disjoint) | That Langkah file, README, the engine files it extends | Diff plus a report of at most 30 lines | Type-check and tests run by the main session |
| 7. Evaluation | One fresh evaluator subagent | Card, storyboard, screenshots from the `verify-pintar-stat` journey (one viewport) | Verdict of at most 25 lines | Fail twice, then stop and redesign the card |
| 8. Owner try-out | You | The running app | Approve, or revise the **card or storyboard** (not code) | You approve |
| 9. Polish and integration, once per Kelas | Subagents | Approved Kelas | `impeccable`, then `better-interface`, mobile, E2E, `code-review`, then merge | Existing W-01 and W-12 rules |

Stages 1 to 5 stay in the main session because they are judgment and conversation. Delegating them is where context gets re-derived and drifts.

### E2. Context and delegation rules
- **One stage per session.** Start from `HANDOFF.md` plus the stage artifact. Clear the session when the stage is done. This is the largest token lever (finding 6).
- **The Langkah file is the handoff.** An implementer never reads the blueprint, the modules, or `research/`. Traceability lives in the card's source anchor.
- **Delegate only when the brief fits in 60 lines and 5 files and the output is a diff or a short report.** Never delegate design judgment. The main session does not redo a subagent's work: it runs the verify commands and reads the report, not the code.
- **Screenshots have one owner:** the `verify-pintar-stat` journey captures them, and the evaluator reads them. The main session opens a screenshot only when the evaluator flags it. Mobile screenshots only at stage 9.
- **Stop conditions:**
  - no approved card, then no storyboard;
  - a source anchor that is unresolved or contradicts the module, then no build (ask BPS or you);
  - a prototype that fails the evaluator twice, then return to the card;
  - a concept already taught elsewhere (grep `docs/content/` for the term), then no new Langkah;
  - an owner rejection of a mechanic, then fix the storyboard first, then the code.

### E3. Platform alignment (both Claude Code and Antigravity stay in use)
- **One rule set, two thin adapters.**
  - `AGENTS.md` (loaded by both platforms; Claude Code loaded it in this session) and a platform-neutral `WORKFLOW.md` of about 60 to 80 lines hold every rule.
  - Roles are named by tier: strong, standard, light. A three-row table maps each tier to Claude models (Opus, Sonnet, Haiku) and to Antigravity models.
  - Each platform folder holds only short role files that point to the matching `WORKFLOW.md` section: `.claude/agents/*.md` (frontmatter plus about 5 lines) and `.agents/agents/*.md`. No rule text is copied into them.
- **Do not re-install Super-set variants** over the project: the project has diverged from them (section A2). Super-set stays the upstream for ideas.
- **Content pipeline routing in the ICM style, inside the existing folder.**
  - `docs/content/README.md` becomes the content router: stages (card, storyboard, prototype, evaluation, try-out), and for each stage what to read, what to write, and the check.
  - Each `kelas-N/` folder holds that Kelas's cards and storyboards.
  - An agent on either platform reads the router and one Kelas folder, nothing else. No new top-level structure. Measure on Kelas 1 (section H) before extending it.
- Delete `.agents/agents/designer.md` (wrong path, Stormlikes). Keep `.agents/hooks.json`.

---

## F. Documentation audit

| Class | Files | Action |
|---|---|---|
| **Authoritative source** | `docs/kurikulum/*.md` and `sumber-pdf/`; `PRD.md`; `docs/curriculum-blueprint.md`; `docs/content/**`; `ARCHITECTURE.md`; `src/infrastructure/db/schema.ts`; `PRODUCT.md`; `.impeccable/surfaces/src-app-belajar.md` | Keep. Fix blueprint Kelas 5 scope and add the card to `docs/content/README.md` |
| **Active decision** | `DECISIONS.md`: W-01, W-02, W-09, W-12, W-13, D-03, D-04, D-30, D-32, D-33 | Keep in place |
| **Superseded decisions** (53 KB read in full when opened) | `DECISIONS.md`: W-04, W-08, W-10, W-11, D-09, D-13 to D-20, D-25 to D-29, D-31 | Move to `docs/archive/decisions-superseded.md`, leaving one index line each |
| **Operational instruction** | `AGENTS.md`, `WORKFLOW.md`, `TODO.md`, `HANDOFF.md`, `.claude/skills/verify-pintar-stat/`, `tools/wt.sh`, `tools/env-guard.js` | Keep. Rewrite `WORKFLOW.md` (E3). Remove dangling references (A2.9). Prune the stale Inbox |
| **Reference** (read only by line range, only in stages 1 to 4) | `research/PHASES/PHASE_02_*/opd_personnel_and_roles.md`, `PHASE_01_*/institutional_role_matrix.md`, `PHASE_06_*/misconceptions_and_failure_modes.md`, `PHASE_08_*/case_bank_opd_kompromin_dan_survei.md`, `PHASE_08_*/job_aids_ja01_to_ja08.md`, `research/KNOWLEDGE_BASE/glossary_and_regulatory_definitions.md`, `docs/research/epss-foundation.md` | Keep; list them once in the `AGENTS.md` map as "Part B design references" |
| **Historical** | the rest of `research/` (about 1.1 MB), `reports/first-time-user-review*` (about 0.7 MB), `docs/sessions/*`, `tickets/*` (57 closed tickets), `docs/UI_UX_DESIGN_SPEC.md`, `research/FINAL_DELIVERABLES/02_APPLICATION_DEVELOPMENT_RECOMMENDATIONS.md` | Archive, or leave and mark historical in the map; never load by default |
| **Redundant or conflicting** | `WORKFLOW.md` and router `SKILL.md` (same loop twice); the verification rule written six times; `.agents/agents/designer.md` (wrong path, Stormlikes); `PRD.md` FR-03 rhythm wording versus card rule D1 | Single source per rule, other files link to it. Delete `designer.md`. Amend FR-03 with your agreement |
| **Authoritative source, new** | `docs/kurikulum/sumber-pdf/UU Nomor 28 Tahun 2026.pdf` (UU SDI) and `567. Keputusan Kepala LAN ... .pdf` (JP rules) | Convert each once to Markdown in `docs/kurikulum/`, like the modules, so later sessions read sections by line range instead of the PDF. Extracted text exists only in the scratchpad now. Mark `modul-01` role and cycle passages as based on the revoked Perpres 39/2019 |

---

## G. Implementation roadmap

### Immediate (low cost, no structural change)
| # | Change | Benefit | Cost or risk |
|---|---|---|---|
| 1 | Add the Learning Design Card and the six rejection tests to `docs/content/README.md` | Catches copy and click-through activities before code | About 15 minutes per Langkah; risk of form-filling, so keep it to 8 lines |
| 2 | Write cards for 0.1 to 0.4; fix 0.4 screen 2 and the 0.3 cue | The pilot becomes the reference example | Small |
| 3 | Put "mechanic first, unstyled; polish once per Kelas after owner try-out" into `WORKFLOW.md` | Ends polish-then-rebuild (finding 2) | None |
| 4 | Session hygiene: one stage per session, clear between, `HANDOFF.md` as the bridge | Largest token reduction (finding 6) | Some re-reading at each start, about 20k tokens |
| 5 | Prune the stale `TODO.md` Inbox and fix dangling references | Less misleading context every session | Minutes |

### Structural (needs your decisions)
| # | Change | Benefit | Cost or risk |
|---|---|---|---|
| 6 | Platform-neutral `WORKFLOW.md` with tier-to-model table, thin role files for both platforms, and content routing in `docs/content/README.md` (section E3) | Both platforms follow the same rules; a Claude session gets a router | One-time rewrite; any rule edit must still be checked against both adapters |
| 7 | Split `DECISIONS.md` into active and archive | Smaller always-read context | Links to old IDs must still resolve |
| 8 | Competency corrections: Kelas 5 scope, the BPS template to Kominfo flow (replacing e-Walidata), and the "variabel and unit" prerequisite | Content matches the job as BPS staff describe it | Blueprint section 9 answer 7 is overturned; a small re-plan of Kelas 4 and 8 |
| 9 | Amend FR-03 (Coba must be a decision; evidence and transfer required) and `PRD.md` section 7 (completion is the assessment; JP computed internally) | Standard enforceable at review; certificate rule written down | PRD change, so your agreement |

### Longer term
| # | Change | Benefit | Cost or risk |
|---|---|---|---|
| 10 | In-app learning evidence once agents use the app: first-try result on evidence and transfer steps, retries, time per Langkah, drop-off per screen. Build it only when the first Kelas ships (YAGNI) | The only realistic learner evidence, since agents cannot be interviewed now (section B, answer 5) | A small schema addition; a privacy note under UU PDP |
| 11 | When Kominfo can reach agents: a 15-minute try-out with 2 or 3 of them on Kelas 0 | Direct check of whether a Langkah is understood | Depends on Kominfo; optional |
| 12 | Generalize the bespoke Langkah components into catalog engines once two Kelas prove which ones recur | Cheaper Langkah later | Premature if done now (YAGNI) |

---

## H. Validation plan

Compare Kelas 1 (4 Langkah, new process) against the Kelas 0 pilot (old process) as the baseline. It is a before-and-after comparison, not a controlled test, so read it with care.

| Indicator | Kelas 0 baseline | Target for Kelas 1 | How measured |
|---|---|---|---|
| Storyboards rewritten after owner try-out | 3 of 3 | at most 1 of 4 | Git history of `docs/content/` |
| Mechanics rebuilt after owner try-out | 2 of 3 | 0 to 1 of 4 | Subagent briefs and commits |
| Activities failing the copy or click-through test at try-out | at least 3 (0.1, 0.2, 0.3 first versions) | 0 | Evaluator verdicts |
| Average main context per model call | about 352k | under 120k | Transcript script (reusable on request) |
| Subagent raw tokens per built Langkah | about 6.7M for 3 Langkah plus 3 pages | about half per Langkah | Transcript script |
| Screenshots opened by the main session per Langkah | about 5 | at most 1 | Transcript script |
| Owner correction messages per Langkah | about 1 to 2 long critiques per Langkah | at most 1, at card stage | Conversation |
| Content-stage files read per Langkah (ICM-style routing) | not measured; blueprint, modules and README read ad hoc | router plus one Kelas folder | Transcript script, Read calls |
| Real learners: transfer step right on first try | n/a | at least 70% | In-app evidence (item 10), once live |
| Real learners: drop-off inside a Langkah | n/a | under 10% per screen | In-app evidence (item 10), once live |

Before launch, learning quality can only be judged by the owner try-out and the rejection tests. Real learner numbers come only after agents use the app.

If the card stage does not reduce try-out rewrites after Kelas 1, the cause is not the format but the design reasoning. Then revisit the competency boundary with BPS staff before building more.

---

## Decisions I need from you
Answered on 2026-12-18: Super-set and ICM, the two platforms, the LAN guideline (JP only), the actors, the data flow, the UU SDI (text verified from the PDF), the certificate, and the learner baseline (all folded in above).

Still open:
1. May I apply the immediate items 1 to 5 (documents and process only, no code), with the Minutes field in the card?
2. May I go on to structural items 6, 8 and 9? They change `WORKFLOW.md`, the blueprint and `PRD.md`, so each needs your yes.
3. JP accounting: per Kelas as microlearning (about 2.9 JP in total) or the whole app as macrolearning under a BPS policy? Probably to settle with BPS Pusdiklat.
4. May I convert `UU Nomor 28 Tahun 2026.pdf` and the LAN guideline to Markdown in `docs/kurikulum/` (adds two files and updates its README)?
5. Ask BPS whether PerBPS 4/2020 and 5/2020 (Standar Data and Metadata Statistik) still apply under UU 28/2026.
