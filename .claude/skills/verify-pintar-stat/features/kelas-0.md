# Kelas 0 pilot: Langkah 0.1 to 0.3, Beranda, Belajar, Pustaka

An agent opens Beranda, follows "Lanjutkan" into Langkah 0.1, works through five screens per Langkah (Kasus, Coba, Lihat, Namai, Simpan) with free retries, saves each Langkah with "Selesai Langkah K.N", and finds the takeaway card in Pustaka. Langkah 0.4 shows as "Segera hadir" (D-33).

## Sub-features

- K0-1 Beranda: greeting, curved Langkah path, current Langkah with "Lanjutkan", OPD card ("Peringkat X dari Y", days left).
- K0-2 Langkah 0.1: type two slips into rows 6 and 7 (cells named `Baris N, Kolom`), wrong cells get `aria-invalid`; split row 4 via "Menu baris 4" then menu item "Sisipkan baris di bawah"; question "Berapa yang datang untuk Imunisasi?" answered with button "2".
- K0-3 Langkah 0.2: recap inputs `Jumlah kunjungan <kecamatan>` (typed or `=COUNTIF(C2:C9;"Sangir")`, Enter checks), `Total kunjungan` (8 or `=SUM(B2:B5)`), then the 412-row month view.
- K0-4 Langkah 0.3: tray buttons `Lihat cara: <caption>` (screen 1) and `Taruh kartu di: <caption>` (screen 2); cards in order C, A, B, C.
- K0-5 Saving: "Selesai Langkah K.N" writes one `step_completions` row; "Tersimpan di Pustaka." then a link "Lanjut ke Langkah K.N+1" or "Kembali ke Beranda".
- K0-6 Pustaka: one card per completed Langkah (heading = takeaway title, link "Buka lagi Langkah K.N").

## How to get to it (user POV)

`/beranda`, then "Lanjutkan". Belajar (`/belajar`) lists every Kelas with its Langkah; Pustaka is `/pustaka`. A Langkah that is not open yet redirects to `/belajar`; an unbuilt Langkah route returns 404.

## Driving it with control.mjs

`up` (state `new`), then `drive .claude/skills/verify-pintar-stat/journeys/kelas-0.mjs` on desktop and with `--viewport mobile`. The journey asserts Rahmi's completion count 0, 1, 2, 3 with read-only queries and ends on Pustaka and Beranda. Use `up --state step-3` to start at Langkah 0.3.

## Gotchas

- Opening a 404 route logs a console error, which fails a drive; prove the order gate with the DB integration test instead.
- On mobile the register in 0.1 scrolls sideways inside its own box; the row menu button is pinned to the right edge.
- Langkah 0.2 screen 4 plays a short animation before the 412 state; wait for the text "412".
