# How OPD data work really runs: answers of BPS staff (December 2026)

Passed on by the owner on 2026-12-23, 2026-12-24 and 2026-12-25. No names: the people and the participant documents stay out of the repo. The official curriculum (`docs/kurikulum/`) still decides what is taught (D-34, D-35); this file explains the practice behind the examples.

## Data requests and the DDA
- OPD work often starts from a request or a forum, not from the SDI calendar.
- The template is an emptied table of the publication Daerah Dalam Angka (DDA) or Kecamatan Dalam Angka (KCDA): table title, period and column heads, no definitions.
- Timing: template at the end of December or early January, FGD in February, final on 28 February.
- OPD ask Kominfo first; Kominfo passes open questions to BPS. Kominfo also helps slow OPD with the metadata, BPS monitors.
- Every figure in the DDA should have a definition; a missing one is an error of BPS and gets revised.
- In the DDA "-" means zero and "…" means not available.
- Coaching is roughly every quarter, by agreement.
- Exercise material: 105 tables of 9 OPD. Real defects: table 9.1 has the title of cooperatives over tax columns, 4.3.17 a PKH head under a Desawisma title, 9.3 a title that does not fit its columns.

## Standar Data
- Modul 3 (`docs/kurikulum/`, line 684) says: search the existing standard first, propose one only when it is missing.
- The public site with the national standards is https://ms-sds.apps.bps.go.id/sds. The INDAH address in Modul 1 no longer works.

## Metadata and INDAH
- Metadata variabel has 13 entries in INDAH (Modul 1 lists 12, an older form; Ukuran and Satuan are asked too). Metadata indikator has 14, among them Interpretasi, Metode Perhitungan and Rumus. Status: Draft, Submit, "Perlu Perbaikan".
- Only BPS and the walidata have accounts. Official flow: the OPD fills the form, the operator of the walidata enters it, BPS checks it as Pembina Data and returns it inside INDAH.
- Practice: OPD struggle with the many entries, so they fill them in INDAH in one room, guided by the walidata. From 2021 to 2025 this closed the yearly coaching in the BPS hall; in 2026 INDAH was down on that day, so the walidata now sits with each OPD in turn.
- Best practice: the OPD knows that metadata must be reported and does so by itself. Second best, today: the OPD can fill it in with guidance.
- Most often empty and most important: "interpretasi indikator".

## ROMANTIK beside metadata
ROMANTIK comes before the activity and controls that it follows the BPS procedure. Metadata is made at the start, middle and end; it reports the activity to users, with BPS as the controller. Some entries look alike, the purposes differ.

## Which activities need a recommendation (2026-12-25)
- **Compiling routine records (Kompromin), for example the monthly visits of the Puskesmas:** no recommendation, as long as the OPD designs no new statistical activity. `modul-03` 3.2.1.1 says the same.
- **A satisfaction survey for the own evaluation:** needs one, through ROMANTIK, before it starts. That the result stays in the office does not remove the duty. `modul-03` 3.2.1.1 asks it of every survey; `modul-05` names only activities whose results get published, so the lessons follow `modul-03` and this answer.

## Calendar of Satu Data (2026-12-25)
- The months of `modul-01` (collection February to June, check June to July) do not apply to a kabupaten by themselves. The schedule can follow the work calendar of the region, coordinated by the walidata (Diskominfo).
- According to BPS there is a regent regulation on Satu Data: Peraturan Bupati Solok Selatan 13/2026, set on 8 May 2026. It does not prove that a yearly calendar was set. **Not verified:** two web searches on 2026-12-25 did not find it, and `docs/research/epss-foundation.md` still names Perbup 24/2022. The app does not mention either.

## Where the lessons use it
| Langkah | What |
|---|---|
| 1.4 | the signs "-" and "…" of the DDA |
| 3.3 | the title that belongs to another table (after DDA table 9.1) |
| 4.1 | the template of BPS that comes through Diskominfo |
| Pustaka, "Kalender nasional Satu Data" | the deadline of the DDA beside the national calendar, and that the dates here come from Diskominfo |
| 5.3 | search the existing standard first, then ask Diskominfo; real entries of the catalogue in `src/domain/learning/bps-standards.ts` |
| 6.1 | the interpretation of an indicator, the entry most often empty |
| 6.2 | the 13 entries in INDAH; who writes, enters and checks metadata (one sentence in the summary) |
| 8.1 | ROMANTIK beside metadata; every survey needs a recommendation, also for the own evaluation; Kompromin does not |
| Pustaka, "Lima tingkat kematangan (EPSS)" | the five EPSS levels (Peraturan BPS 3/2022, article 5; not from these answers) |

## Still open (2026-12-25)
- **Calendar:** whether Solok Selatan has set yearly dates, and the text of Perbup 13/2026.
