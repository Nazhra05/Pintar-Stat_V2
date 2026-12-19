# Langkah 0.4: Siapa yang memakai angkamu

Last updated: 2026-12-18. Authority: `D-32`, `D-35`, `D-36`, `docs/curriculum-blueprint.md` section 6. Shared rules: `docs/content/README.md`. Status: card and screen table approved by router under D-36, owner to check (`C-04`).

## Learning Design Card
| Field | Content |
|---|---|
| Objective | Predicts whether a typo in an OPD number changes the decision made from it, and says who uses the number after it leaves the desk (P) |
| Why at work | The agent's recap feeds a decision (where a service goes); a typo can move the service to the wrong place without anyone seeing it |
| Source anchor | `docs/kurikulum/ringkasan-pembelajaran-pss.md:34` statistik sektoral "Untuk memenuhi kebutuhan instansi tertentu dalam rangka penyelenggaraan tugas-tugas pemerintahan dan pembangunan"; `docs/kurikulum/modul-05-sistem-statistik-nasional.md:423` "harus dapat dimanfaatkan oleh instansinya untuk perencanaan, monitoring, evaluasi, dan/atau penyusunan kebijakan"; `docs/kurikulum/modul-01-satu-data-indonesia.md:311` data "sebagai dasar perencanaan, pelaksanaan, evaluasi, dan pengendalian pembangunan" |
| Prerequisite | 0.2 (the learner has made a recap) |
| Misconception | A number is only an entry in a report, so a small typo does not matter ([Inference]; close to `research/.../misconceptions_and_failure_modes.md` M-03, not relied on); the opposite error is also guarded: not every typo changes the decision |
| Cognitive act | Predict |
| Evidence | Four typo cases judged, where the answer cannot be read off the screen: the learner must find the lowest value before and after the typo, and two of the four typos do not change the decision |
| Transfer item | Case 4: an education table ("Angka putus sekolah SD (%)", rule: the highest gets a scholarship) with a typo that does not change the decision |
| Minutes | 3 |

## Audit (2026-12-18)
| Test | Result | Finding and proposed fix |
|---|---|---|
| 1 Copy | **Fail** | Screen 4 instructs "Ubah angkanya menjadi 86", so the learner only follows a command and the outcome is then shown. Fix: the learner predicts the outcome of typo cases they are given |
| 2 Click-through | **Fail** | Screen 2 (drag the token to the next stop in the only possible order) and screen 4 (a 68/86 toggle) advance without a decision. Fix: Coba becomes four judged cases; the path is a Lihat question |
| 3 Cue | Pass | Reworded so the prompt does not reuse the option labels (see Data) |
| 4 Remove-the-UI | **Fail** | The ordered token drag can be replaced by one sentence ("the number goes from Puskesmas to the decision") with nothing lost. Fix: same as test 2 |
| 5 Feedback | **Fail** | Only "Ikuti urutan jalannya" existed for a wrong action. Fix: every case has a consequence line (Data) |
| 6 Source | **Fail** | (a) "Bappeda" as a stop has no source in `docs/kurikulum/`; the sources say only planning, evaluation and policy (`modul-01:311`, `modul-05:423`). (b) "Tidak terlayani" and the map inset are invented consequences. (c) "terbit di portal data kabupaten" is not sourced (`modul-01:569` says Portal SDI and other media). (d) Logic error: with Sangir Batang Hari at 86, Sangir Balai Janggo (79) is still under the 80 target, so "Tidak perlu tambahan jadwal" was wrong. Fix: the decision is a fixed rule ("the lowest kecamatan gets extra posyandu keliling"), stops are named by role without Bappeda, no map, no portal claim, and the typo case moves the decision to Sangir Balai Janggo |
| 7 Guess | Pass after fix | Two of four cases keep the decision, the order is shuffled once per visit (`practiceOrder`), a missed case returns once at the end (`requeueFirst`), the transfer case is always last |

Also missing: the transfer item (case 4). All fixes applied 2026-12-18. The "Named at the end" term "pemanfaatan data" has no verbatim definition in `docs/kurikulum/`; the Namai wording follows `modul-05:423` (see Report, Inbox).

| Field | Value |
|---|---|
| Kelas | 0, Datamu Sudah Statistik |
| Idea | An OPD number is used by others to decide where a service goes; a typo can send the service to the wrong place, but not every typo does |
| Mechanic | Predict: judge four typo cases on a bar chart (the decision rule is fixed) |
| Visual | A bar chart of 7 kecamatan with a target line at 80; the typo'd bar is orange; a one-line decision under the chart |
| Named at the end | Statistik sektoral, pemanfaatan data |
| Default pack | Health |
| Length | 5 screens, about 3 minutes |
| Grounding | `docs/kurikulum/ringkasan-pembelajaran-pss.md:34` (UU 16/1997, statistik sektoral); `docs/kurikulum/modul-05-sistem-statistik-nasional.md:423`; `docs/kurikulum/modul-01-satu-data-indonesia.md:311` and `:563` (produsen data sends data to the walidata, who checks it); blueprint section 9 answer 1 (walidata is Diskominfo, confirmed) |

## Data
Chart title: "Cakupan imunisasi dasar lengkap menurut kecamatan (%)". Target line at 80, labelled "Target contoh 80%". "Angka contoh" under the chart (shared rule). Decision rule, always visible above the chart: "Tambahan jadwal posyandu keliling diberikan ke kecamatan dengan cakupan terendah."

| Kecamatan | Cakupan (%) |
|---|---|
| Sangir | 88 |
| Sungai Pagu | 90 |
| Koto Parik Gadang Diateh | 83 |
| Sangir Jujuan | 81 |
| Sangir Batang Hari | 68 |
| Pauh Duo | 84 |
| Sangir Balai Janggo | 79 |

Typo cases (Coba). The chart shows the typo'd value with that bar orange; the sentence names the true value. Choices for every case: "Ya, sasarannya sama" and "Tidak, sasarannya bergeser". Instruction (all cases): "Setelah angka salah ketik ini dipakai, apakah kecamatan penerimanya tetap sama?" (the transfer case: "Satu lagi, dari sekolah: setelah angka salah ketik ini dipakai, apakah kecamatan penerima beasiswa tetap sama?")

| # | Typo | Decision after the typo | Right answer | Feedback when wrong |
|---|---|---|---|---|
| 1 | Sangir Batang Hari: benar 68, terketik 86 | Sangir Balai Janggo (79) is now lowest | Bergeser | "Setelah 68 menjadi 86, yang terendah kini Sangir Balai Janggo. Tambahan jadwal pindah dari kecamatan yang paling butuh." |
| 2 | Sangir: benar 88, terketik 80 | Sangir Batang Hari (68) still lowest | Sama | "Sangir tetap jauh di atas 68. Terendah masih Sangir Batang Hari, jadi keputusan tidak bergeser." |
| 3 | Pauh Duo: benar 84, terketik 48 | Pauh Duo (48) is now lowest | Bergeser | "Setelah 84 menjadi 48, Pauh Duo tampak terendah. Tambahan jadwal pergi ke kecamatan yang sebenarnya baik-baik saja." |
| 4 | Transfer, captioned "Satu lagi, dari sekolah:" and the rule "Beasiswa diberikan ke kecamatan dengan angka putus sekolah SD tertinggi." Table "Angka putus sekolah SD (%)": Sangir 2,1; Sungai Pagu 1,4; Sangir Jujuan 2,8; Pauh Duo 3,6. Sungai Pagu: benar 1,4, terketik 1,7 | Pauh Duo (3,6) still highest | Sama | "Sungai Pagu tetap jauh di bawah Pauh Duo. Tertinggi masih Pauh Duo, jadi keputusan tidak bergeser." |

Kasus shows the true chart (no typo). Cases 1 to 3 are shuffled once per visit with `practiceOrder`; case 4 is always last.

Path stops for Lihat, left to right, each a choice: "Puskesmas", "Kamu, di Dinas Kesehatan", "Diskominfo (walidata)", "Perencana dan pimpinan". An arrow between neighbouring stops (right on desktop, down on a phone) shows the order; no numbers.

## Screen table
Approved by router under D-36, owner to check. Built on the 0.1 pattern (shared blocks, results in the reserved result area, Simpan in the dock). The learning target is the card's objective: predict whether a typo in an OPD number changes the decision made from it, and say who can still catch it. Recall in every row is chosen or predicted by the learner, never read.

| Screen | Instruction (Pandu) | Object | Target | How the result shows | What the learner must recall |
|---|---|---|---|---|---|
| 1 Kasus | "Kecamatan mana yang mendapat tambahan jadwal posyandu?" | The true bar chart of 7 kecamatan with the decision rule above it (material) | The seven bars (tap one) | Any answer is accepted; the result area names the lowest kecamatan and says the recap decides where the service goes; the tapped and the lowest bar are marked | A prediction: which kecamatan the rule picks |
| 2 Coba | "Setelah angka salah ketik ini dipakai, apakah kecamatan penerimanya tetap sama?" | The chart with the typo'd bar in orange and the sentence "<Kecamatan>: yang benar <benar>, terketik <typo>."; case 4 is an education chart | Two choices: "Ya, sasarannya sama", "Tidak, sasarannya bergeser" | Right: choice turns green, "Tepat!" with "Kenapa?" (the consequence line). Wrong: the choices lock for this case, "Belum tepat" with "Kenapa?"; "Berikutnya" moves on and the case returns once at the end. The transfer case is always last | Find the lowest (or highest) before and after the typo, and judge whether the decision moves; two of four typos do not move it |
| 3 Lihat | "Sebelum angka itu pergi dari mejamu, siapa yang masih bisa mencocokkannya dengan buku register?" | The path as four stops (material) | The four stops, each a choice | Result area: wrong "Belum tepat. Coba lagi." with "Kenapa?"; right "Tepat!" with "Kenapa?"; "Lanjut" waits for the right stop | Who can still check the number against the register: the learner, at the desk |
| 4 Namai | "Seret istilah yang pas ke titik-titik." | One definition at a time as the largest text (material), in random order | The blank in the definition; two term pills (drag or tap) | Wrong: the pill slides back, "Belum tepat. Coba lagi." with "Kenapa?". Right: the blank shows the term in green, "Tepat! Ini definisi <term>.", then "Berikutnya" or "Lihat ringkasan"; then both term cards and "Lanjut" | The terms statistik sektoral and pemanfaatan data from their definitions |
| 5 Simpan | "Ringkasannya sudah siap disimpan." | The takeaway card | "Selesai" in the dock | "Tersimpan di Pustaka.", then the dock link to the next Langkah | Numbers are used by others, so check them at the desk |

Wrong answers in Coba lock the choice instead of allowing a retry, because there are only two options (DESIGN.md section 4, "Right after a miss, with only two options").

## Screens
All next actions use the frame's action bar; screens 2 to 5 have "Kembali". Kasus and Coba use the one-column stage, Lihat and Namai the wide one. The chart is one object that stays on screen from Kasus through Coba; only its orange bar changes.

### 1. Kasus
- Instruction (Kasus question): "Kecamatan mana yang mendapat tambahan jadwal posyandu?" The chart (true values) is the choice set: the learner taps a bar.
- Any answer is accepted (prediction). Dock: "Sangir Batang Hari, 68%, yang terendah. Angka rekap dari mejamu menentukan ke mana layanan pergi." The tapped and the right bar are marked.

### 2. Coba: salah ketik, apa akibatnya
- Four cases (Data), one at a time. Chart with the typo'd bar in orange, the sentence "<Kecamatan>: yang benar <benar>, terketik <typo>." (case 4 on its education table), then the two choices.
- Wrong: the choices lock for this case; the consequence line from Data shows in the dock; "Lanjut" moves on and the case returns once at the end. The learner cannot switch the choice right after a miss. Right: the choice turns green with the same consequence line as the reason ("Kenapa?").
- Case 4 caption: "Satu lagi, dari sekolah:". No counter on screen (no eyebrow labels).

### 3. Lihat
- Instruction: "Sebelum angka itu pergi dari mejamu, siapa yang masih bisa mencocokkannya dengan buku register?" The path is shown as four tappable stops (Data); the right one is "Kamu, di Dinas Kesehatan".
- Wrong: "Pihak ini hanya menerima angka rekapmu, bukan buku registernya. Salah ketik paling mudah ketahuan di mejamu." Right: "Tepat! Produsen data menyampaikan data ke walidata, dan walidata memeriksa kesesuaiannya dengan prinsip Satu Data Indonesia. Buku register ada di tanganmu, jadi cek di mejamu dulu." (`modul-01:563`; the register part follows 0.2). "Lanjut" is disabled until right.

### 4. Namai
- Instruction: "Seret istilah yang pas ke titik-titik."
- Retrieval practice as in 0.1: each definition one at a time, in random order, as the largest text on the stage; the blank is the drop target; the two terms are small pills dragged into it (or tapped).
  - "Statistik yang dibuat instansi pemerintah untuk memenuhi kebutuhan tugas pemerintahan dan pembangunan instansi itu, disebut ........." (Statistik sektoral; `ringkasan:34`)
  - "Statistik itu dipakai untuk perencanaan, monitoring, evaluasi, dan penyusunan kebijakan, disebut ........." (Pemanfaatan data; `modul-05:423`)
- Wrong: the pill slides back; "Belum tepat. Coba lagi." with "Kenapa?" (definition's `mistake`, for example "Itu menyebut siapa yang membuat angkanya, bukan dipakai untuk apa."). Right: the blank shows the term in green, "Tepat! Ini definisi <term>.", then "Berikutnya" (after the last one "Lihat ringkasan"). Then both term cards appear and "Lanjut" is enabled.

### 5. Simpan
- Takeaway card:
  - Title: "Angkamu dipakai orang lain"
  - Rule: "Angka dari OPD dipakai untuk rencana dan keputusan. Satu salah ketik bisa memindahkan layanan ke tempat yang salah, jadi cek di mejamu sebelum dikirim."
  - "Kamu baru belajar: statistik sektoral dan pemanfaatan data, serta mengecek angka sebelum dikirim."

## Pack slot
Swap the indicator, the decision rule and the seven values per sector, keeping two typo cases that change the decision and one that does not among cases 1 to 3; case 4 always comes from a different sector than the pack and does not change the decision. Example, education: "Angka putus sekolah SD (%)", rule "Beasiswa diberikan ke kecamatan dengan angka tertinggi" (the transfer case then comes from health).
