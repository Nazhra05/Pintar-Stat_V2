# Curriculum Blueprint: PINTAR-STAT (v3)

Last updated: 2026-12-24. Authority: `D-46` (30 materials, replaces the 34 Langkah of `D-32`), `D-34`, `D-35`, `D-43`, `PRD.md` (`FR-02`, `FR-03`, `FR-08`, `FR-11`). Agreed with the owner on 2026-12-24; not yet checked by BPS. This document sets what is taught and in which order. The app follows v3 with 30 Langkah since D-49 to D-54; section 6 names the Langkah of v2 each material came from, and section 8 lists what had to change.

## 0. Why a new curriculum
- **Field signal (BPS staff, 2026-12-17, via the owner):** sectoral agents do not know that their work is statistics work, and they do not know basic terms such as Kompromin.
- **Same pattern elsewhere:** BPS regency performance reports note that OPDs "do not yet understand sectoral statistics activities", including metadata, and that frequent staff rotation forces coaching to restart (sources in section 9).
- **The current curriculum starts too high.** It maps one Kelas to each GSBPM phase and stacks many official terms per module. One example is the MOD-01 title, which reads "Daftar Data, Cek INDAH, 5 Komponen Standar Data, Draf Metadata, ROMANTIK, Dummy Table, Quality Gate 1". That is the BPS framework, not what an agent does at the desk.
- **Mismatch in the code.** The interactions are mostly sorting and multiple choice. The learner rarely changes something and sees the result.
- **Why v3 (owner, 2026-12-24):** v2 was measured against two yardsticks at once, the modules and the desk. Now one test decides: **a material is in when the agent does it or decides it at their own desk.** Everything else goes to Pustaka for looking up; BPS staff do not know it by heart either.

## 1. Who we teach
- **Who they are:** a sectoral statistics agent in a Solok Selatan OPD, likely 2 per OPD. Statistics is one task among many. They work in Excel, and their data is mostly compiled from administrative records (Kompromin).
- **Their real yearly duties.** These are the duties of a Produsen Data Tingkat Daerah (`modul-01`, sections 4.2 to 4.3 and the Daftar Data timeline):
  1. Give input on standard data, metadata and interoperability.
  2. Produce data that follows the SDI principles.
  3. Hand data with its metadata to the walidata. The walidata checks it and returns it if it does not comply.
- **Their calendar:**
  - October (T-1) to January: identify the OPD's Daftar Data.
  - February to June: produce the data and send it to the walidata.
  - Then: the walidata checks it.
  - September: release on the Satu Data portal.
- **Starting level: zero.** No assumed statistics, no assumed SDI vocabulary.

## 2. Goals (what "done" means)
- **End goal of the path.** The agent can take one dataset their own OPD produces and prepare it as a package the walidata accepts:
  - a tidy table
  - agreed definitions (Standar Data)
  - metadata
  - checked for plausibility and privacy
  - in an open format, on time

  They know why each part matters and where it sits in the yearly cycle.
- **Part A goal (Kelas 0 to 3):** the agent reads, tidies and summarises a small table correctly and recognises their daily records as statistics.
- **Part B goal (Kerjaku sebagai Agen):** the agent knows their role, their calendar, and each piece of the package, applied to their own OPD's data.
- **Coverage of the official KAM objectives:**
  - data and statistics: Kelas 0
  - SDI: Kelas 1 (kode referensi) and Kelas 4 to 7
  - quality: Kelas 7
  - institutional principles: only kerahasiaan and objektivitas, Kelas 7
  - SSN: only the agent's part, ROMANTIK, Kelas 8
  - PSS and GSBPM: Pustaka only

  The app goes beyond the KAM, whose content is too basic for it. A certificate on the KAM (PRD section 7, question 1) would need the Pustaka topics too.

### Competency boundary (D-35)
Every Langkah objective must fit this table; the per-Langkah audit checks it. Levels: **P** performs alone, **C** understands and coordinates with the person who does it, **A** awareness only, **X** out of scope. Sources follow D-34 (`docs/kurikulum/`); the audit H-01 section B is the longer reasoning.

| Competency | Level | Basis |
|---|---|---|
| Tell data (raw records) from statistik; see own records as data | P | `ringkasan-pembelajaran-pss.md` |
| Tell statistik dasar, sektoral and khusus apart; place own data | P | `modul-05` section 2.2 |
| Know where OPD numbers come from (sensus, survei, Kompromin) | P recognize, A survey method | `ringkasan-pembelajaran-pss.md`, `modul-03` |
| One row is one unit (orang, kunjungan, desa); each column is a variabel | P | prerequisite for metadata variabel (`modul-01:385`) |
| Keep a table tidy: one value per cell, one unit per column, one name or code per region, blank is not zero | P | defect list (section 7) |
| Compute and check totals, percentages, average versus median, change | P | needed to produce and check own data |
| Label a table: title, unit, period, source | P | bridge to metadata |
| Read a data template (definitions, units, period), fill it from OPD records, check it, return it to Kominfo | P | BPS staff via the owner, 2026-12-17 |
| Apply the Standar Data set by BPS; give input when a definition is missing or unclear | P apply, C input | `modul-01:481` (tugas a), `modul-01:809` |
| Use kode referensi for regions | P | `modul-01` section 2.2.4 |
| Complete own data with metadata variabel and metadata indikator | P | `modul-01:385`, PerBPS 5/2020 |
| Metadata kegiatan | A | `modul-01:385` |
| Check own data before sending: plausibility, completeness, identifiers removed, open format | P | `modul-02`, `modul-01:563` |
| Choose data that answers the request and is still current | P | `modul-02` sections 4.1 and 4.3 |
| Keep a figure as recorded when someone asks to change it without evidence | P | `modul-04` section 2.2 |
| Review own data, definitions, codes and metadata every year; propose and record the update | P review, C update with the walidata | `modul-01` Bab 6, `modul-02` Bab 4 |
| Identify own unit's data for the Daftar Data and send it to the walidata | P | `modul-01:619-623` |
| Forum SDI and the full Daftar Data procedure | C | `modul-01:619-623` |
| Work with the walidata: hand over, receive returns, fix | C | `modul-01:563` |
| A survey by the OPD needs a BPS recommendation (ROMANTIK) before collection | C when to ask, X design | `ringkasan-pembelajaran-pss.md` |
| GSBPM, SDI principles as a whole, SSN, kelembagaan (except kerahasiaan and objektivitas), EPSS and IPS | A, in Pustaka only | KAM objectives |
| Sampling, weighting, inference, writing a Standar Data, walidata tasks, EPSS evidence | X | not a produsen duty |

**Main data flow taught (owner-reported, BPS staff 2026-12-17):** BPS gives Kominfo a template of the data it needs; Kominfo passes it to the OPD; the OPD fills it (hardcopy or soft file), checks it and returns it to Kominfo; Kominfo compiles it for BPS. The walidata check and return of `modul-01:563` is the context around it. Other roles appear only as the people the agent hands data to or receives requests from.

## 3. Learning design rules
- **One idea per Langkah.** The title of a Langkah is the name of the material ("Persentase", "Metadata Variabel"), so the agent knows what they are learning (D-46). Inside the Langkah the definition still comes last, after the learner has done something.
- **Doing is the lesson (D-47):** the learner does something, sees what happens because of it, then reads its name; the last screen shows whether they can use it. 3 to 5 screens. How to design one: skill `interactive-learning-architect`.
- **Small data:** 3 to 8 rows, real-looking values, Solok Selatan kecamatan names, the agent's own sector where possible.
- **One instruction at a time:** say what to change and how. Example: "Kolom B masih km. Ubah ke meter: ketik =B2*1000 atau angkanya langsung."
- **Every Langkah has something to look at that reacts:** a nagari, a table, a chart, a total, or a flow.
- **Free retries, no grading,** but a retry brings new figures or a new case, so that trying until it fits does not pass.

## 4. Mechanics catalog (Excel is one of several)
Ideas, not a menu: the activity comes from the material (D-47).

| Mechanic | What the learner does | Typical visual that reacts |
|---|---|---|
| Lembar (mini sheet) | Click a cell, type a value or a simple formula, merge or unmerge, fill a blank | Linked chart or total updates |
| Penggeser (slider) | Drag a value or a denominator | Percentage bar, mean or median marker moves |
| Saklar aturan (rule toggle) | Switch a definition or classification | Count and chart change |
| Peta kecamatan | Tap a kecamatan to fill or check its value | Map shading, missing area highlighted |
| Garis waktu (calendar) | Place tasks on months | The yearly cycle fills in; "this month" marker |
| Kartu formulir (form card) | Fill 3 to 5 fields of a Standar Data or metadata card | A preview shows how a new reader understands the table |
| Alur serah terima (handover flow) | Send a package along OPD to walidata to portal | The package passes or is returned with a reason |
| Pilih grafik (chart switcher) | Switch bar, line, pie, or fix an axis | The chart answers or distorts the question |

## 5. Personalization
- **Profile inputs** (already partly in the app): OPD, which gives the sector, and the region, which is fixed to Solok Selatan.
- **Sector packs.** Each Langkah has a scenario slot filled from a pack per sector: health, education, social affairs, population, agriculture, public works, plus a generic fallback. The mechanic and the concept stay the same; the table, labels and numbers change. Example: "jarak tempuh ke Puskesmas" for health, "panjang jalan kabupaten" for public works.
- **"Dataku" thread in Part B.** At the start of Kelas 4 the agent picks one dataset their OPD actually produces, from the OPD's Daftar Data list or typed in. Kelas 4 to 8 carry that dataset through:
  - its Daftar Data row
  - its Standar Data card
  - its metadata
  - its checks
  - its package
  - its yearly review and update

  Pustaka then holds a job aid for their own work.
- **Calendar awareness.** Beranda can say where the yearly cycle is this month, for example "Februari: saatnya memproduksi data". This is a later extension, not a first-build item.
- **Three Jalur (D-43).** Kenal Data (Kelas 0), Olah dan Sajikan Data (Kelas 1 to 3), Kerjaku sebagai Agen (Kelas 4 to 8). Langkah 0.1 comes first; when it is done, the first Langkah of every Kelas opens, and inside a Kelas the order stays (D-56).
- **Placement (later).** An agent who passes a short check may skip Part A Kelas. This is the "skip by test" extension already named in FR-02.

## 6. The path: 2 parts, 9 Kelas (0 to 8), 30 materials
One material is one Langkah. "From" is the Langkah of v2 that is in the app today. "Desk practice" means that the modules do not teach it: it comes from the defect list (section 7) and the BPS signal that agents lack the basics. The mechanic of each material is designed when it is built, to fit that material; no single mechanic serves all of them.

### Part A: data literacy (Kelas 0 to 3; Jalur Kenal Data and Olah dan Sajikan Data)

**Kelas 0: Dasar**

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 1 | Data dan Statistik | Tells a raw record from a processed result | 0.1 | `ringkasan-pembelajaran-pss.md` section 01 |
| 2 | Mengolah Data | Turns records into a recap | 0.2 | same |
| 3 | Sensus, Survei, Kompromin | Chooses how to get the data | 0.3 | same |
| 4 | Statistik Dasar, Sektoral, Khusus | Knows which kind their own data is | 0.4, new content | `modul-05` section 2.2 |

**Kelas 1: Tabel**

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 5 | Tabel Rapi | Writes one value in one cell | 1.1 | desk practice; interoperabilitas in `modul-01` section 2.2.3 |
| 6 | Satuan | Makes units equal before adding up | 1.2 | `modul-01` section 6.1 (ukuran, satuan) |
| 7 | Kode Referensi | Uses codes so that tables can be joined | 1.3 | `modul-01` section 2.2.4 |
| 8 | Data Kosong dan Nol | Tells "not reported yet" from a true zero | 1.4 | desk practice; response rate in `modul-02:575-583` |

**Kelas 2: Angka**

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 9 | Konsistensi Total | Finds the figure that makes a total wrong | 2.1 | desk practice |
| 10 | Persentase | Decides what the percentage is of | 2.2 | desk practice |
| 11 | Rata-rata dan Median | Chooses the one that represents the data | 2.3 | desk practice |
| 12 | Pertumbuhan | Computes a change as a number and as a percentage | 2.4 | desk practice |

**Kelas 3: Penyajian**

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 13 | Jenis Grafik | Chooses a chart that fits the question | 3.1 | desk practice |
| 14 | Sumbu Grafik | Recognises a chart that misleads | 3.2 | desk practice |
| 15 | Keterangan Tabel | Completes title, unit, year and source | 3.3 | interpretabilitas in `modul-02` Bab 2 |

### Part B: Kerjaku sebagai Agen (personalized, "Dataku" thread)

**Kelas 4: Satu Data**

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 16 | Produsen Data dan Walidata | Sends data and handles what comes back | 4.1, with the old 8.1 | `modul-01` section 3.2 and Bab 4 |
| 17 | Daftar Data | Chooses and registers the data of their own OPD | 4.2, from the old 4.3 and 4.4 | `modul-01` section 5.1 |

**Kelas 5: Standar Data**

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 18 | Definisi | Settles what is counted and what is not | 5.1 | `modul-01` sections 2.2.1 and 6.1 |
| 19 | Klasifikasi | Uses groups that can be compared | 5.2 | same |
| 20 | Standar Data | Finds the BPS standard and uses it | 5.3 | same |

**Kelas 6: Metadata**

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 21 | Jenis Metadata | Tells metadata kegiatan, variabel and indikator apart | 6.1 | `modul-01` section 2.2.2 |
| 22 | Metadata Variabel | Fills in the metadata of their own data | 6.2 | same |

**Kelas 7: Kualitas** (in the app 24 and 26 come last, as 7.4 and 7.5: D-52)

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 23 | Akurasi | Checks an odd figure with its source | 7.1, plus the typo of 0.4 | `modul-02` section 4.2 and lines 613-641 |
| 24 | Relevansi dan Aktualitas | Chooses data that answers the request and is still current | 7.4 | `modul-02` sections 4.1 and 4.3 |
| 25 | Kerahasiaan | Keeps people from being recognised | 7.2 | `modul-04` section 2.4 |
| 26 | Objektivitas | Does not change a figure because someone asks | 7.5 | `modul-04` section 2.2; the desk situation is our own reading of it |
| 27 | Format Terbuka | Sends a file that can be processed right away | 7.3 | `modul-01` section 2.2.3 |

**Kelas 8: Proses**

| No | Material | What the agent can do | From | Basis |
|---|---|---|---|---|
| 28 | ROMANTIK | Knows when BPS has to be notified | 8.1 | `modul-05` section 3.1 |
| 29 | Reviu Data | Compares data and rules with today's situation and notes what no longer fits | 8.2 | `modul-01` Bab 6, `modul-02` Bab 4 |
| 30 | Pemutakhiran | Repairs what no longer fits together with the walidata, and records what changed and why | 8.3 | same |

### Moved to Pustaka (look up, not a Langkah)
- the national calendar of the four SDI stages (done, D-51)
- the names of the five EPSS levels and GSBPM (done, D-54)
- legal bases, the principles of kelembagaan except materials 25 and 26, aksesibilitas, and SSN as a system

### How the materials relate to the EPSS levels
Solok Selatan is at level 3 of 5 (IPS 2.93, `docs/research/epss-foundation.md` section 8). A level is not a set of topics: the topics stay the same and the way the institution carries them out changes.

| Level | What happens, for one topic such as Standar Data | In the path |
|---|---|---|
| 1 to 3 | not applied by all, then each in their own way, then all by one rule | materials 1 to 28 |
| 4 | the application is reviewed and evaluated regularly | 29 Reviu Data |
| 5 | the result of the review is used to update, together with the walidata | 30 Pemutakhiran |

- Materials 1 to 28 stay although level 3 is reached: the rules exist, but agents still need help to fill in metadata (owner, 2026-12-24).
- Materials 29 and 30 practise on what came before: definisi, kode referensi, metadata, akurasi.
- The criteria per level are known in full only for Standar Data; the modules ask for the same review and update for the other topics. EPSS assesses the institution, so finishing the path does not raise a level.

### Not settled
- **Kelas names:** the names above are topic names. Whether the Kelas in the app ("Datamu Sudah Statistik" and so on) take them is not decided.

## 7. Relationship to earlier work
- **`research/` workspace (11-phase study):** it produced 7 modules (`MOD-00` to `MOD-06`), which were in the app until D-33. That curriculum is optimised for EPSS indicators and starts at planning (Standar Data, metadata, ROMANTIK). It assumes basic data literacy, which the field signal in section 0 says agents do not have.

  Its evidence stays in use:
  - About 90% of OPD output is Kompromin built from Excel registers.
  - The recurring defects are merged cells, non-reporting units typed as zero, inconsistent region codes, NIK or small-cell disclosure, and missing annual review. These defects feed Kelas 1, 5, 7 and 8.
  - Its misconception list, job aids and cases are a source for the Langkah and for checking their content.
  - Where to look, under `research/PHASES/` unless another folder is named:
    - who the agents are and how they work: `PHASE_02_LEARNER_AND_OPD_REALITY/`
    - misconceptions M-01 to M-15: `PHASE_06_SYNTHESIS_AND_LNA/misconceptions_and_failure_modes.md`
    - cases and job aids: `PHASE_08_STANDALONE_MATERIALS/`
    - terms and rules: `research/KNOWLEDGE_BASE/glossary_and_regulatory_definitions.md`
    - every source: `research/SOURCE_REGISTRY.md`
  - Its legal updates apply to all content: UU 16/1997 is still the statistics law, PerBPS 10/2023 (SDSN) replaced PerBPS 4/2021 (unverified; `modul-01` cites PerBPS 4/2021, which applies per D-34), and Permendagri 5/2024 introduces SIPD-RI e-Walidata.
- **Mapping of the research modules:**
  - `MOD-01` to `MOD-04` feed Kelas 4 to 8.
  - `MOD-05` (survey and big data) shrinks to material 28 (ROMANTIK).
  - `MOD-06` (walidata) is out of scope, because the walidata is a different office, not the agent.
  - `MOD-00` (diagnostic) becomes the later placement check.
- **D-31 Kelas 0 storyboards** (GSBPM mental model, 6 Langkah): removed by `C-02`. The storyboards of v2 for Part A were deleted on 2026-12-31; what still holds of them is at the end of `docs/content/v3/00-catatan-per-langkah.md`.

## 8. What changes in the product
- **From v2 to v3 (D-46), not started:**
  - titles: every Langkah takes the name of its material
  - merges: 1.3 with 5.4 and 1.4 with 7.2 (done, D-49), 3.3 with 6.1 (done, D-50), the old 4.1 with 8.1 and 4.3 with 4.4 (done, D-51)
  - new: 24 and 26 (done, D-52), 30; new content for 4 and 29
  - out of the path, into Pustaka: the old 4.2 (done, D-51) and 8.3
  - saved progress of registered agents must follow the merges, so that nobody loses finished Langkah
- **Documents (done with D-32):**
  - `PRD.md` FR-02, FR-03 and FR-11 now point to this document.
  - FR-02 no longer ties one Kelas to each GSBPM phase.
- **Existing content in the code:** removed at once on 2026-12-18 (D-33). The pilot builds Langkah 0.1 to 0.3; the rest waits for the owner's review of the pilot.
- **Engines:** one reusable engine family replaces most bespoke labs:
  - mini sheet plus linked chart
  - slider
  - toggle
  - map
  - timeline
  - form card
  - flow

  The list is a starting point, not a limit (section 6). The pilot (D-33) proves the mini sheet with a linked chart (0.1, 0.2) and a card sort (0.3).
- **Titles (FR-11).** Real roles in statistical work, chosen by the owner on 2026-12-26 (D-58):

  | Kelas | Title |
  |---|---|
  | 0 | Pengolah Data |
  | 1 | Penyusun Tabel Statistik |
  | 2 | Analis Statistik |
  | 3 | Penyaji Statistik |
  | 4 | Produsen Data |
  | 5 | Ahli Standar Data |
  | 6 | Ahli Metadata |
  | 7 | Penjamin Mutu Data |
  | 8 | Pengelola Statistik Sektoral |

## 9. Open questions: working answers (2026-12-17)
Answers of BPS staff on daily practice (DDA, INDAH, ROMANTIK), received in December 2026: `docs/research/bps-answers-2026-12.md`.
Answered by desk research where a public source exists; otherwise the most likely answer is adopted as an assumption. BPS staff may overturn any assumption; content follows the answer below until then.

| # | Question | Working answer | Basis |
|---|---|---|---|
| 1 | Walidata and calendar for Solok Selatan | **Walidata:** Diskominfo Solok Selatan, its Bidang Statistik dan Persandian. **Calendar:** the national cycle in `modul-01` (October to January identify the Daftar Data, February to June produce and submit, walidata checks, September release). | Walidata: **Confirmed**. BPS and the Diskominfo statistics division ran the metadata and e-Walidata training for OPD on 19 November 2024. Calendar: **Assumption**, no local calendar found. |
| 2 | OPD dataset lists (Daftar Data per OPD) | No public list was found. "Dataku" offers a short seed list per sector pack, drawn from common Kompromin datasets, and always lets the agent type their own dataset. | **Assumption**. The regency portal was unreachable and no OPD list was published elsewhere. |
| 3 | Sector packs for the first release | Health, education, social affairs, population and civil registration, agriculture, public works, plus the generic fallback. The first build (Langkah 1.2) uses public works ("panjang jalan kabupaten") and health ("jarak ke Puskesmas"). | **Assumption**. These are the largest routine register producers in a regency and match the research finding that most output is Kompromin. |
| 4 | Kecamatan names | The 7 names are correct: Sangir, Sangir Jujuan, Sangir Balai Janggo, Sangir Batang Hari, Sungai Pagu, Pauh Duo, Koto Parik Gadang Diateh. The seat is Padang Aro. There are 39 nagari. | **Confirmed**. |
| 5 | Placement check | Yes, but not in the first release. A short check per Part A Kelas lets an experienced agent skip that Kelas. It reuses the `MOD-00` diagnostic idea (section 7). | **Assumption**. It follows FR-02 "skip by test" and the BPS signal that most agents need the basics. |
| 6 | Scope of Part A | Keep 4 Kelas (15 materials). Each Langkah is 2 to 4 minutes, so Part A takes under an hour in total. | **Assumption**. The BPS signal is that agents lack the basics, which argues against shrinking Part A. Adding more would delay the agent's own job in Part B. |
| 7 | Submission channel | **Template flow (D-35):** BPS gives Kominfo a data template, Kominfo passes it to the OPD, the OPD fills, checks and returns it to Kominfo. Material 16 models this flow, not an e-Walidata form. | **Owner-reported** (BPS staff, 2026-12-17; covers KCDA and DDA). Replaces the earlier "Likely" SIPD-RI e-Walidata answer. Whether e-Walidata is also used for other data is unknown. |

Still worth asking BPS staff when convenient: is there a local Daftar Data calendar? Can Diskominfo share the OPD Daftar Data list (it would replace the seed lists in answer 2)? Do OPD enter data in e-Walidata themselves, or send files that Diskominfo enters?

## 10. Sources
- Official curriculum in this repo:
  - `docs/kurikulum/ringkasan-pembelajaran-pss.md`
  - `docs/kurikulum/modul-01-satu-data-indonesia.md` (roles and Daftar Data timeline)
  - `docs/kurikulum/modul-03-proses-bisnis-statistik.md` (Table 2, Survei vs Kompromin)
  - `docs/kurikulum/kam-pembinaan-statistik-sektoral.md`
  - `docs/research/epss-foundation.md`
  - `research/FINAL_DELIVERABLES/01_EXECUTIVE_SUMMARY_AND_RESEARCH_SYNTHESIS.md` (Kompromin share, defect list, legal updates)
- BPS regency reports on OPD understanding and staff rotation:
  - [Laporan Kinerja BPS Kabupaten Pasangkayu 2022](https://ppid.bps.go.id/upload/doc/Laporan_Kinerja_2022_BPS_Kabupaten_Pasangkayu_1687855128.pdf)
  - [Laporan Kinerja BPS Provinsi Bali 2023](https://ppid.bps.go.id/upload/doc/Laporan_Kinerja_BPS_Provinsi_Bali_Tahun_2023_1717121858.pdf)
  - [Renstra BPS Kabupaten Batang 2025-2029](https://ppid.bps.go.id/upload/doc/Ranwal_Renstra_2025-2029_1750124111.pdf)
- Regency guides on Produsen Data duties:
  - [Pedoman Statistik Sektoral Kabupaten Magetan](https://kominfo.magetan.go.id/wp-content/uploads/2024/07/Buku-Pedoman-Penyelenggaraan-Statistik-Sektoral.pdf)
  - [Pedoman Kabupaten Bondowoso](https://sadab.bondowosokab.go.id/dataset/a6fcab43-025e-4dee-a251-607f6a8cce53/resource/9c554cb8-e054-41f9-97c2-a5e0d4a924a2/download/buku-pedoman-penyelenggaraan-statistik-sektoral-di-kabupaten-bondowoso.pdf)
- Section 9 answers:
  - [BPS Solok Selatan: Bimtek metadata statistik sektoral dan sosialisasi modul e-Walidata SIPD (19 November 2024)](https://solokselatankab.bps.go.id/en/news/2024/11/19/118/bimtek-pengisian-metadata-statistik-sektoral-dan-sosialisasi-modul-e-walidata-sipd.html)
  - [South Solok Regency (Wikipedia; districts table from BPS data)](https://en.wikipedia.org/wiki/South_Solok_Regency)
  - [e-Walidata SIPD-RI user guide, Kabupaten Berau](https://data.beraukab.go.id/home/storage/unduhan/20241201095226.pdf)
- Not reachable on 2026-12-17: `opendata.solselkab.go.id` (HTTP 522), and the Badung guide (request rejected).
