# Kelas 0: Beranda, the Langkah screens, saving, Pustaka

An agent opens Beranda, follows "Lanjutkan" into the current Langkah, works through its screens (Kasus, Coba, Lihat, Namai, Simpan) with free retries, saves the Langkah from the dock, and finds the takeaway card in Pustaka. Each Langkah has its own journey in `journeys/langkah-K-N.mjs`; a Langkah without one is not verified yet.

## Sub-features

- K0-1 Beranda: greeting, curved Langkah path, current Langkah with "Lanjutkan", OPD card ("Peringkat X dari Y", days left).
- K0-2 Langkah 0.1 "Data dan Statistik": gives a paper (`Daftar ...` or `Rekap ...`) to each of two guests, by drag or by tap, and sees what follows; corrects a number after a phone call (`Catatan <name>, N kg`, or the board: `Total di papan`, `Rata-rata di papan`), then works out `Total` and `Rata-rata` with the calculator on the stage (a tap on a field takes over its number; `Rumus rata-rata` opens the formula); carries three of six folders (`Map <title>, <state>`) out from under a leaking roof while a clock of 45 seconds runs, without penalty. A wrong try brings another case. Journey: `journeys/langkah-0-1.mjs`; start from `up --state course-done`.
- K0-3 Langkah 0.2 "Mengolah Data": types a recap of seven irrigation reports; restacks the same reports (`Per kecamatan`, `Per kerusakan`, `Per pelapor`) and loads one tool; sends three trucks by the sacks on the slips, not by the number of slips (`Gudang, taruh kembali ...` takes one back); composes a recap for three requests, outcomes only after the last one with the needed recap beside each miss, new requests for every miss. Journey: `journeys/langkah-0-2.mjs`; start from `up --state course-done`.
- K0-4 Langkah 0.3 "Sensus, Survei, Kompromin": the learner does each method before its name appears. Ask 10 of 40 houses (`Rumah N, ...`) and estimate with the slider; walk five streets as BPS, then the two closed houses; collect records from three office books; mark the houses the complaint book misses; answer requests with a method, outcomes only after the last one, new requests for every miss. Journey: `journeys/sensus-survei-kompromin.mjs`; start from `up --state course-done`.
- K1-1 Langkah 1.1 "Satu sel, satu nilai" (Kelas 1, same screen rhythm): Kasus predicts whether the sum counted six rows, Coba marks the cells a sum skips (`<kecamatan>: <isi sel>`, dock `Periksa`), predicts the total, rewrites row 7, then a health table; a missed beat returns once; Lihat predicts the bar count; Namai names `Tabel rapi` and `Interoperabilitas data` (first pill by a real mouse drag). Journey: `journeys/langkah-1-1.mjs`; start from `up --state kelas-1` (1.1 current, so saving adds exactly one row).
- K1-2 Langkah 1.2 "Satuan yang sama" (Kelas 1, same screen rhythm): Kasus predicts why the Pauh Duo bar is a sliver, Coba judges three cases (A and C shuffled, health case last; options are numbers, a missed case returns once), Lihat predicts the corrected total then what changes for km, Namai names `Satuan` and `Ukuran` (first pill by a real mouse drag). Journey: `journeys/langkah-1-2.mjs`; start from `up --state course-done` (1.2 already done, so saving adds no row; the journey asserts Rahmi's completion row exists and the count did not drop).
- K1-3 Langkah 1.3 "Satu nama untuk satu wilayah" (Kelas 1, same screen rhythm): Kasus predicts whether six bars are six kecamatan, Coba gives each written name one of seven codes (six names shuffled, the health table last; a missed name returns once and its pills lock after a miss), Lihat predicts the merged ranking and the three Sangir bars become one bar of 245, Namai names `Kode referensi` and `Data induk` (first pill by a real mouse drag). Journey: `journeys/langkah-1-3.mjs`; start from `up --state course-done` (1.3 already done, so saving adds no row; the journey asserts Rahmi's completion row exists and the count did not drop).
- K1-4 Langkah 1.4 "Tidak melapor bukan nol" (Kelas 1, same screen rhythm): Kasus predicts whether a typed 0 means no planting, Coba decides "Ketik 0" or "Kosongkan" for four situations (shuffled, health case last; a missed case returns once), Lihat predicts the average after blanking (313,3) and the total after the late report (2.070) while the three live cells change, Namai names `Missing value` and `Response rate` (first pill by a real mouse drag). Last Langkah of Kelas 1: the dock link after saving reads "Kembali ke Beranda". Journey: `journeys/langkah-1-4.mjs`; start from `up --state course-done` (1.4 already done, so saving adds no row; the journey asserts Rahmi's completion row exists and the count did not drop).
- K0-5 Saving: the finish button sits in the dock (`.lk-dock`) and writes one `step_completions` row; "Tersimpan di Pustaka." then a dock link to the next Langkah. Covered per Langkah by its journey.
- K0-6 Pustaka: one card per completed Langkah (heading = takeaway title, link to open the Langkah again). Covered at the end of each Langkah journey.

## How to get to it (user POV)

`/beranda`, then "Lanjutkan". Belajar (`/belajar`) lists the Kelas by Jalur (see `belajar.md`); Pustaka is `/pustaka`. A Langkah that is not open yet redirects to `/belajar`; an unbuilt Langkah route returns 404.

## Driving it with control.mjs

`up --state course-done`, then `drive .claude/skills/verify-pintar-stat/journeys/langkah-0-1.mjs` on desktop and with `--viewport mobile`. A journey for a later Langkah starts from the seed state that opens it (`step-3` opens 0.3) or saves the earlier Langkah first; it asserts the `step_completions` count before and after saving with read-only queries.

## Gotchas

- Opening a 404 route logs a console error, which fails a drive; prove the order gate with the DB integration test instead.
- The intro dialog opens in an effect after the screen renders; wait about 400 ms before deciding it is closed (see `start` in `langkah-0-1.mjs`).
- On mobile a wide table scrolls sideways inside its own box.
- `journeys/focus-ring.mjs`: no focus ring with mouse or finger on 0.3, the Kelas dialog and Pustaka, and always one with the keyboard. Add a screen there when it moves the focus by itself.
- `journeys/lazy-learner.mjs` with `LANGKAH=0-3` (any Langkah): presses at random for 300 presses and passes when it does not reach the summary. On 2026-12-24: 0.3 holds, 8.4 (197 presses) and 5.1 (37) do not.
