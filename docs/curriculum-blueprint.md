# Curriculum Blueprint: PINTAR-STAT (v2)

Last updated: 2026-12-18. Authority: `D-32` (replaces the GSBPM-per-Kelas blueprint of `D-31`), `D-34`, `D-35`, `PRD.md` v5.3 (`FR-02`, `FR-03`, `FR-08`, `FR-11`). Agreed with the owner on 2026-12-17. This document sets what is taught and in which order; per-Langkah storyboards are authored next and the app follows after that.

## 0. Why a new curriculum
- **Field signal (BPS staff, 2026-12-17, via the owner):** sectoral agents do not know that their work is statistics work, and they do not know basic terms such as Kompromin.
- **Same pattern elsewhere:** BPS regency performance reports note that OPDs "do not yet understand sectoral statistics activities", including metadata, and that frequent staff rotation forces coaching to restart (sources in section 9).
- **The current curriculum starts too high.** It maps one Kelas to each GSBPM phase and stacks many official terms per module. One example is the MOD-01 title, which reads "Daftar Data, Cek INDAH, 5 Komponen Standar Data, Draf Metadata, ROMANTIK, Dummy Table, Quality Gate 1". That is the BPS framework, not what an agent does at the desk.
- **Mismatch in the code.** The interactions are mostly sorting and multiple choice. The learner rarely changes something and sees the result.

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
  - PSS: Kelas 4 and 8
  - SDI: Kelas 4 to 6
  - quality: Kelas 7
  - GSBPM: awareness in Kelas 8
  - institutional principles: Kelas 7 and 8
  - SSN: Kelas 4

  This keeps a certificate possible later (PRD section 7, question 1).

### Competency boundary (D-35)
Every Langkah objective must fit this table; the per-Langkah audit checks it. Levels: **P** performs alone, **C** understands and coordinates with the person who does it, **A** awareness only, **X** out of scope. Sources follow D-34 (`docs/kurikulum/`); the audit H-01 section B is the longer reasoning.

| Competency | Level | Basis |
|---|---|---|
| Tell data (raw records) from statistik; see own records as data | P | `ringkasan-pembelajaran-pss.md` |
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
| Identify own unit's data for the Daftar Data and send it to the walidata | P | `modul-01:619-623` |
| Forum SDI and the full Daftar Data procedure | C | `modul-01:619-623` |
| Work with the walidata: hand over, receive returns, fix | C | `modul-01:563` |
| A survey by the OPD needs a BPS recommendation (ROMANTIK) before collection | C when to ask, X design | `ringkasan-pembelajaran-pss.md` |
| GSBPM, SDI principles as a whole, SSN, kelembagaan, EPSS and IPS | A | KAM objectives |
| Sampling, weighting, inference, writing a Standar Data, walidata tasks, EPSS evidence | X | not a produsen duty |

**Main data flow taught (owner-reported, BPS staff 2026-12-17):** BPS gives Kominfo a template of the data it needs; Kominfo passes it to the OPD; the OPD fills it (hardcopy or soft file), checks it and returns it to Kominfo; Kominfo compiles it for BPS. The walidata check and return of `modul-01:563` is the context around it. Other roles appear only as the people the agent hands data to or receives requests from.

## 3. Learning design rules
- **One idea per Langkah.** The official term is the last thing named, never the title of the screen.
- **Fixed rhythm per Langkah (3 to 5 screens, 2 to 4 minutes):**
  1. **Kasus:** one sentence from OPD work, for example "Rekap kunjungan Puskesmas bulan ini".
  2. **Coba:** the learner changes something with one mechanic.
  3. **Lihat:** a visual reacts immediately, such as a chart, total, map or flow.
  4. **Namai:** the concept and its official term, in 1 to 2 sentences.
  5. **Simpan:** the takeaway card goes to Pustaka, ending with "Kamu baru belajar: ...".
- **Small data:** 3 to 8 rows, real-looking values, Solok Selatan kecamatan names, the agent's own sector where possible.
- **One instruction at a time:** say what to change and how. Example: "Kolom B masih km. Ubah ke meter: ketik =B2*1000 atau angkanya langsung."
- **Every Langkah has a visual of statistics:** a bar or line chart, a total, a percentage bar, a map of kecamatan, or a flow. This is the "sense of statistics" the current app lacks.
- **Free retries, no grading,** localized feedback next to what was changed (FR-03 unchanged on this).

## 4. Mechanics catalog (Excel is one of several)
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

  Pustaka then holds a job aid for their own work.
- **Calendar awareness.** Beranda can say where the yearly cycle is this month, for example "Februari: saatnya memproduksi data". This is a later extension, not a first-build item.
- **Three Jalur (D-43).** Kenal Data (Kelas 0), Olah dan Sajikan Data (Kelas 1 to 3), Kerjaku sebagai Agen (Kelas 4 to 8). Kelas 0 comes first; when it is done, Kelas 1 and Kelas 4 open together. Inside a Jalur the order stays.
- **Placement (later).** An agent who passes a short check may skip Part A Kelas. This is the "skip by test" extension already named in FR-02.

## 6. The path: 2 parts, 9 Kelas (0 to 8), 34 Langkah
The count stays at 9 Kelas so FR-02 and FR-11 keep their shape. Titles are working titles; FR-11 titles would be renamed.

### Part A: data literacy (Kelas 0 to 3; Jalur Kenal Data and Olah dan Sajikan Data)

**Kelas 0: Datamu Sudah Statistik**

*Goal: the agent sees that their records are data, their recap is statistics, and most of their work is Kompromin.*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 0.1 | Data atau statistik? | Sort 6 OPD items into "belum diolah" and "sudah diolah" | Raw pile grows vs one summary number | Data, statistik |
| 0.2 | Mengolah data jadi statistik | Lembar: sort slips per kecamatan, then type the recap, no formulas | A bar chart appears | Mengolah data, statistik |
| 0.3 | Dari mana datanya? | Choose a method for each need and see what it does; name the method of three OPD works | Dot grid plays the chosen method | Sensus, Survei, Kompromin |
| 0.4 | Siapa yang memakai angkamu | Predict: judge whether a typo in a recap changes the decision made from it (C-04) | A typo moves the extra service to another kecamatan | Statistik sektoral, pemanfaatan data |

**Kelas 1: Tabel yang Rapi**

*Goal: the agent tidies a table so it can be counted and combined.*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 1.1 | Satu sel, satu nilai | Detect and predict: mark the cells a sum skips ("28 sekolah"), predict the fixed total, rewrite a row that holds two kecamatan (C-05) | The total jumps and one combined bar splits into two | Tabel rapi, interoperabilitas data |
| 1.2 | Satuan yang sama | Decide: three cases, choose the converted value for the odd row (multiply, no change, divide), then predict the corrected total (C-05) | A dwarf bar becomes normal | Satuan, ukuran |
| 1.3 | Satu nama untuk satu wilayah | Classify: give each written name ("Sangir" / "Kec. Sangir" / "SANGIR" / "Sangir Jujuan") its official code, then predict the merged ranking (C-05) | 3 split bars merge into 1 and become the highest (no map) | Kode referensi, data induk |
| 1.4 | Tidak melapor bukan nol | Decide: 0 or empty for four reporting situations (two are true zeros), then the average (C-05); find four faults of Kelas 1 in one table | The average moves when the 0 is emptied (no map) | Missing value, response rate |

**Kelas 2: Angka Ringkasan**

*Goal: the agent computes and reads a total, percentage, average and change correctly.*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 2.1 | Total yang cocok | Lembar: find the row, the cell and the total that do not fit; the source decides | A check mark when consistent | Jumlah, konsistensi |
| 2.2 | Persen dari apa? | Penggeser: change the denominator | The percentage bar moves | Persentase, penyebut |
| 2.3 | Rata-rata atau median | Penggeser: drag one outlier; type the median of an unsorted list | The mean marker runs, the median stays | Rata-rata, median, pencilan |
| 2.4 | Naik berapa? | Lembar: two years, percent change | A line chart | Perubahan, pertumbuhan |

**Kelas 3: Menyajikan Data**

*Goal: the agent picks a fitting chart and labels a table so others read it right.*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 3.1 | Grafik untuk pertanyaan | Pilih grafik: bar, line or pie for a question | The right chart answers it | Jenis grafik |
| 3.2 | Grafik yang menipu | Pilih grafik: move the axis start | The difference looks huge, then real | Sumbu, interpretasi |
| 3.3 | Judul, satuan, tahun, sumber | Kartu formulir: complete a table caption; find the title that belongs to another table | A stranger's question gets answered | Interpretabilitas (bridge to metadata) |

### Part B: Kerjaku sebagai Agen (personalized, "Dataku" thread)

**Kelas 4: Peranmu di Satu Data**

*Goal: the agent knows who does what and when, and picks "Dataku".*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 4.1 | Dari mejamu ke portal | Alur: the template from BPS through the walidata to the OPD, back to the walidata, then the portal | The package travels; who checks it | Produsen Data, Walidata, Pembina Data, SDI |
| 4.2 | Kalender setahun | Garis waktu: place 4 tasks on months; a dataset with its own deadline (DDA) | The yearly cycle and "this month" | 4 tahapan SDI |
| 4.3 | Pilih Dataku | Choose or type one OPD dataset | The Dataku card is created | Daftar Data |
| 4.4 | Isi satu baris Daftar Data | Lembar: name, producer, update schedule | Row added to the OPD list | Format Daftar Data |

**Kelas 5: Satu Arti untuk Satu Angka**

*Goal: the agent can write the Standar Data of Dataku and use reference codes.*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 5.1 | Definisi mengubah angka | Saklar aturan: two definitions (412 vs 389) | The count and the bar change | Definisi |
| 5.2 | Kelompok mengubah cerita | Saklar aturan: two age groupings | Chart shape changes | Klasifikasi |
| 5.3 | Kartu Standar Data Dataku | Search the existing standard first, then Kartu formulir: 5 fields | Card complete; preview of how others read it | Standar Data (konsep, definisi, klasifikasi, ukuran, satuan) |
| 5.4 | Menggabung dengan kode | Lembar: join two tables by kode wilayah | The joined table and map fill | Kode referensi, data induk |

**Kelas 6: Surat untuk Penggantimu**

*Goal: the agent can write basic metadata for Dataku.*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 6.1 | Tabel tanpa keterangan | Read a bare table as "the new staff member" | Question marks over cells | Why metadata (rotation) |
| 6.2 | Tiga jenis keterangan | Sort 6 questions into 3 slots; put together the interpretation of one indicator | The slots fill | Metadata kegiatan, variabel, indikator; interpretasi |
| 6.3 | Metadata variabel Dataku | Kartu formulir: 4 to 5 fields; who writes, enters and checks it | The question marks disappear | Metadata statistik, INDAH |

**Kelas 7: Cek Sebelum Kirim**

*Goal: the agent checks Dataku for plausibility, completeness, privacy and format.*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 7.1 | Wajar atau tidak | Lembar: compare with last year; judge "wajar", "tanyakan dulu" or "ada buktinya" | The outlier highlighted on a line chart | Akurasi, validasi |
| 7.2 | Ada yang hilang | Compare the table with the full list of kecamatan; a real 0 against a missing report | The coverage and the total change | Kelengkapan |
| 7.3 | Nama dan NIK tidak ikut terbit | Lembar: remove identifiers, group a small cell | A "safe to publish" badge | Kerahasiaan |
| 7.4 | Format yang bisa dipakai | Read what is inside four files, pick those that can be joined | Files with uniform names and columns join | Format terbuka, interoperabilitas |

**Kelas 8: Rutin Tiap Tahun**

*Goal: the agent sends a complete package and knows how to make it better each year.*

| # | Langkah | Mechanic | Visual | Named at the end |
|---|---|---|---|---|
| 8.1 | Kirim paket Dataku | Repair a returned package; check the own Dataku part by part; BPS returns metadata in INDAH | What is missing and the Langkah to go back to | Pemeriksaan walidata |
| 8.2 | Kalau OPD membuat survei | Branch: notify BPS before collecting; ROMANTIK or metadata | The recommendation flow | ROMANTIK, rekomendasi kegiatan statistik |
| 8.3 | Catat, bakukan, reviu, perbarui | Garis waktu: add one review moment per year | The five official levels: from 3 (one rule for all) to 4 (review) and 5 (update) | EPSS ladder, kualitas berkelanjutan |
| 8.4 | Peta besar | Place tasks on the 8 phases; one last case: pick, find the defect, describe, decide | A GSBPM map lights up | GSBPM (awareness only) |

## 7. Relationship to earlier work
- **`research/` workspace (11-phase study):** it produced the 7 modules now in the code (`MOD-00` to `MOD-06`). That curriculum is optimised for EPSS indicators and starts at planning (Standar Data, metadata, ROMANTIK). It assumes basic data literacy, which the field signal in section 0 says agents do not have.

  Its evidence stays in use:
  - About 90% of OPD output is Kompromin built from Excel registers.
  - The recurring defects are merged cells, non-reporting units typed as zero, inconsistent region codes, NIK or small-cell disclosure, and missing annual review. These defects feed Kelas 1, 5 and 7.
  - Its misconception list and job aids are a source for Part B storyboards.
  - Its legal updates apply to all content: UU 16/1997 is still the statistics law, PerBPS 10/2023 (SDSN) replaced PerBPS 4/2021 (unverified; `modul-01` cites PerBPS 4/2021, which applies per D-34), and Permendagri 5/2024 introduces SIPD-RI e-Walidata.
- **Mapping of the research modules:**
  - `MOD-01` to `MOD-04` feed Kelas 4 to 8.
  - `MOD-05` (survey and big data) shrinks to the branch in Langkah 8.2.
  - `MOD-06` (walidata) is out of scope, because the walidata is a different office, not the agent.
  - `MOD-00` (diagnostic) becomes the later placement check.
- **D-31 Kelas 0 storyboards** (GSBPM mental model, 6 Langkah): removed by `C-02`. `docs/content/` now holds the Part A storyboards of section 6 (index: `docs/content/README.md`).

## 8. What changes in the product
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

  The pilot (D-33) proves the mini sheet with a linked chart (0.1, 0.2) and a card sort (0.3).
- **Titles (FR-11), provisional.** Seven existing title names are reused so their emblems carry over; two names are new and need emblems:

  | Kelas | Title | Status |
  |---|---|---|
  | 0 | Melek Data | existing |
  | 1 | Penjernih Data | existing |
  | 2 | Detektif Data | existing |
  | 3 | Pencerita Data | existing |
  | 4 | Penerjemah Kebutuhan | existing |
  | 5 | Arsitek Data | existing |
  | 6 | Penjaga Jejak Data | new |
  | 7 | Penjaga Mutu | new |
  | 8 | Nakhoda Data | existing |

  Perakit Instrumen and Penjelajah Data drop out. The owner may rename any of them.

## 9. Open questions: working answers (2026-12-17)
Answered by desk research where a public source exists; otherwise the most likely answer is adopted as an assumption. BPS staff may overturn any assumption; content follows the answer below until then.

| # | Question | Working answer | Basis |
|---|---|---|---|
| 1 | Walidata and calendar for Solok Selatan | **Walidata:** Diskominfo Solok Selatan, its Bidang Statistik dan Persandian. **Calendar:** the national cycle in `modul-01` (October to January identify the Daftar Data, February to June produce and submit, walidata checks, September release). | Walidata: **Confirmed**. BPS and the Diskominfo statistics division ran the metadata and e-Walidata training for OPD on 19 November 2024. Calendar: **Assumption**, no local calendar found. |
| 2 | OPD dataset lists (Daftar Data per OPD) | No public list was found. "Dataku" offers a short seed list per sector pack, drawn from common Kompromin datasets, and always lets the agent type their own dataset. | **Assumption**. The regency portal was unreachable and no OPD list was published elsewhere. |
| 3 | Sector packs for the first release | Health, education, social affairs, population and civil registration, agriculture, public works, plus the generic fallback. The first build (Langkah 1.2) uses public works ("panjang jalan kabupaten") and health ("jarak ke Puskesmas"). | **Assumption**. These are the largest routine register producers in a regency and match the research finding that most output is Kompromin. |
| 4 | Kecamatan names | The 7 names are correct: Sangir, Sangir Jujuan, Sangir Balai Janggo, Sangir Batang Hari, Sungai Pagu, Pauh Duo, Koto Parik Gadang Diateh. The seat is Padang Aro. There are 39 nagari. | **Confirmed**. |
| 5 | Placement check | Yes, but not in the first release. A short check per Part A Kelas lets an experienced agent skip that Kelas. It reuses the `MOD-00` diagnostic idea (section 7). | **Assumption**. It follows FR-02 "skip by test" and the BPS signal that most agents need the basics. |
| 6 | Scope of Part A | Keep 4 Kelas (15 Langkah). Each Langkah is 2 to 4 minutes, so Part A takes under an hour in total. | **Assumption**. The BPS signal is that agents lack the basics, which argues against shrinking Part A. Adding more would delay the agent's own job in Part B. |
| 7 | Submission channel | **Template flow (D-35):** BPS gives Kominfo a data template, Kominfo passes it to the OPD, the OPD fills, checks and returns it to Kominfo. Langkah 4.1 and 8.1 model this flow, not an e-Walidata form. | **Owner-reported** (BPS staff, 2026-12-17; covers KCDA and DDA). Replaces the earlier "Likely" SIPD-RI e-Walidata answer. Whether e-Walidata is also used for other data is unknown. |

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
