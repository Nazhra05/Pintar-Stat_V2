# Langkah 0.4: Siapa yang memakai angkamu

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | An OPD number travels to plans and decisions, so a wrong number leads to a wrong decision |
| Mechanic | Alur (flow): move one number along its path, then flip it to a typo |
| Visual | A bar chart of 7 kecamatan with a target line, and a decision card at the end of the flow |
| Named at the end | Statistik sektoral, pemanfaatan data |
| Default pack | Health |
| Length | 5 screens, about 3 minutes |
| Grounding | UU 16/1997 (statistik sektoral); `docs/kurikulum/modul-01-satu-data-indonesia.md` (pengguna data, walidata, portal); blueprint section 9 answer 7 (walidata is Diskominfo) |

## Data
Chart title: "Cakupan imunisasi dasar lengkap menurut kecamatan (%)". Target line at 80, labelled "Target contoh 80%".

| Kecamatan | Cakupan (%) |
|---|---|
| Sangir | 88 |
| Sungai Pagu | 90 |
| Koto Parik Gadang Diateh | 83 |
| Sangir Jujuan | 81 |
| Sangir Batang Hari | 68 |
| Pauh Duo | 84 |
| Sangir Balai Janggo | 79 |

Flow stops, left to right:
1. "Puskesmas" (register)
2. "Dinas Kesehatan" (rekap, this is the agent's desk)
3. "Diskominfo (walidata)" (checks and publishes)
4. "Bappeda" (planning)
5. "Keputusan" (decision card)

## Screens
### 1. Kasus
- Pandu: "Angka 68% untuk Sangir Batang Hari kamu kirim bulan ini. Ikuti ke mana ia pergi."
- Stage: the flow line with a token "68%" at stop 2.

### 2. Coba: antar angkanya
- Instruction: "Seret angka ke pemberhentian berikutnya."
- Each drop opens a one-line card at that stop:
  - Stop 3: "Diperiksa, lalu terbit di portal data kabupaten."
  - Stop 4: "Dipakai menyusun rencana kerja tahun depan."
  - Stop 5: the decision card: "Tambah jadwal posyandu keliling di Sangir Batang Hari."
- Dropping on a stop out of order bounces the token back with "Ikuti urutan jalannya."

### 3. Lihat
- At stop 4 the bar chart opens: Sangir Batang Hari is the only bar far under the target line, so the decision card points to it.

### 4. Coba: bagaimana kalau angkanya salah ketik?
- Instruction: "Ubah angkanya menjadi 86, seolah-olah salah ketik, dan lihat apa yang terjadi."
- A toggle on the token: "68" / "86".
- Visual: on 86 the Sangir Batang Hari bar jumps above the target, the chart no longer singles it out, and the decision card changes to "Tidak perlu tambahan jadwal." Children in Sangir Batang Hari are greyed on a small map inset with "Tidak terlayani".
- Pandu after switching back to 68: "Satu angka dari mejamu menentukan ke mana layanan pergi."

### 5. Namai dan Simpan
- Namai: "Angka yang dibuat OPD untuk kebutuhan pemerintahan dan pembangunan disebut **statistik sektoral**. Dipakainya angka itu untuk rencana dan keputusan disebut **pemanfaatan data**."
- Takeaway card:
  - Title: "Angkamu dipakai orang lain"
  - Rule: "Rekap OPD berjalan ke walidata, portal, perencana, lalu keputusan. Angka salah berarti keputusan salah."
  - "Kamu baru belajar: statistik sektoral dan siapa yang memakai angkamu."

## Pack slot
Swap the indicator, the decision and the planning use. Example, education: "Angka putus sekolah SD (%)", decision "Tambah beasiswa di kecamatan tertinggi".
