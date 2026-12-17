# Langkah 2.2: Persen dari apa?

Last updated: 2026-12-17. Authority: `D-32`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: draft for owner review (`C-02`).

| Field | Value |
|---|---|
| Kelas | 2, Angka Ringkasan |
| Idea | A percentage depends on what you divide by; choose the denominator that matches the question |
| Mechanic | Penggeser (slider) over three possible denominators, then a two-kecamatan comparison |
| Visual | A percentage bar that moves; counts and percentages ranked side by side |
| Named at the end | Persentase, pembilang dan penyebut |
| Default pack | Health |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/modul-01-satu-data-indonesia.md` (Standar Data: definisi and ukuran of an indicator) |

## Data
Case number: "Bayi di Sangir yang sudah diimunisasi lengkap tahun ini: **340**"

Possible denominators (slider stops):

| Stop | Label | Value | Result |
|---|---|---|---|
| 1 | "Seluruh penduduk Sangir" | 37.000 | 0,9% |
| 2 | "Semua bayi di Sangir (sasaran)" | 400 | 85,0% |
| 3 | "Bayi yang datang ke posyandu" | 350 | 97,1% |

Comparison table (screen 4):

| Kecamatan | Diimunisasi | Sasaran bayi | Cakupan |
|---|---|---|---|
| Sangir | 340 | 400 | 85,0% |
| Sangir Jujuan | 150 | 160 | 93,8% |

## Screens
### 1. Kasus
- Pandu: "Kepala dinas bertanya: berapa persen bayi di Sangir sudah diimunisasi lengkap?"
- Stage: a fraction card "340 / ?" above a horizontal percentage bar (0 to 100).

### 2. Coba: geser penyebutnya
- Instruction: "Geser untuk memilih angka pembagi. Lihat persennya."
- As the slider moves, the fraction card and the bar update: 0,9%, 85,0%, 97,1%.
- Then a confirm button "Ini jawabannya" on the current stop.
- Feedback:
  - Stop 1: "Penduduk dewasa tidak perlu imunisasi bayi. Pembaginya terlalu luas."
  - Stop 3: "Bayi yang tidak datang ke posyandu ikut tidak terhitung. Pembaginya terlalu sempit."
  - Stop 2: accepted.

### 3. Lihat
- The three results stay as ghost marks on the bar, so the learner sees one count giving 0,9%, 85% or 97%.
- Pandu: "Angka 340 sama, tapi persennya bisa apa saja. Pertanyaannya yang menentukan pembagi."

### 4. Coba: bandingkan dua kecamatan
- Two bar charts side by side: "Jumlah diimunisasi" (Sangir 340 far ahead) and "Cakupan" (empty).
- Instruction: "Hitung cakupan Sangir Jujuan: 150 dibagi sasarannya, 160."
- Accepted: 93,8 (or 93,75; a formula `=150/160` shown as a percentage is fine).
- Visual: the "Cakupan" chart fills and the ranking flips: Sangir Jujuan 93,8% is ahead of Sangir 85,0%.
- Pandu: "Jumlahnya lebih kecil, cakupannya lebih tinggi."

### 5. Namai dan Simpan
- Namai: "**Persentase** = pembilang dibagi penyebut, dikali 100. **Pembilang** adalah yang dihitung (340 bayi). **Penyebut** adalah semua yang seharusnya dihitung (400 bayi sasaran)."
- Takeaway card:
  - Title: "Persen dari apa?"
  - Rule: "Sebelum menghitung persen, tanyakan: dari semua yang mana? Tulis penyebutnya di samping angka persen."
  - "Kamu baru belajar: persentase, pembilang dan penyebut."

## Pack slot
Swap the indicator and its three candidate denominators. Example, education: "Siswa SD yang lulus" over "semua siswa kelas 6" vs "semua siswa SD" vs "siswa yang ikut ujian".
