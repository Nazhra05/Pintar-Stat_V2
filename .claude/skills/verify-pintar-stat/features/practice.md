# Practice and case exam

Two practice surfaces sit under `/belajar`. The reminder drill (`/belajar/penyegaran`) shows one case card at a time with immediate feedback and no time pressure. The case exam (`/belajar/kapston`) shows a simulated OPD file and a ten-finding audit sheet that counts toward the 20 JP requirement (pass mark 75).

## Sub-features

- `drill-tabs` switches between `Siap Dijawab (N)` and `Semua Kartu (N)` in the tablist `Mode kartu latihan pengingat`.
- `drill-answer` enables `Periksa Jawaban` after a choice and shows the `Penjelasan hasil jawaban` region, then `Kartu Berikutnya →`.
- `exam-file` shows the article `Berkas simulasi pengajuan data OPD` with the table `Cuplikan berkas lampiran simulasi OPD`.
- `exam-navigator` moves between findings 01 to 10 and marks the current one.

## How to get to it (user POV)

- `/belajar`, region `Latihan & Evaluasi`: `Buka Latihan Pengingat` and `Buka Ujian Studi Kasus`.
- `/saya`, the `Buka ↗` link next to `Lulus Ujian Studi Kasus` opens the exam.

## Driving it with control.mjs

Preconditions:

- `up` with seed state `new`. No journey ships yet; write one in the scratchpad from these steps.

- **Drill card.** `page.goto("/belajar/penyegaran")`; main region `Latihan Singkat Pengingat`. The first card is an article (`Standar Data Statistik Peternakan` in seed `new`) with a radiogroup `Pilihan jawaban <card title>`. `Periksa Jawaban` is disabled until a radio is clicked; after clicking it, the region `Penjelasan hasil jawaban` appears and `Kartu Berikutnya →` is shown.
- **Drill tabs.** Click `getByRole("tab", { name: /Semua Kartu/ })`; it gets `aria-selected="true"`.
- **Exam file.** `page.goto("/belajar/kapston")`; heading level 1 `Ujian Audit Kasus Data`; article `Berkas simulasi pengajuan data OPD`. On mobile, click `getByRole("tab", { name: "Lihat Berkas" })` first (from `e2e/pintar-stat.spec.ts`, not re-checked in V-01).
- **Exam navigator.** `const nav = page.getByRole("navigation", { name: "Navigasi temuan audit 01 sampai 10" })`; `nav.getByRole("button", { name: /^Temuan 3\b/ }).click()`; that button gets `aria-current="step"` and an article `Temuan 3 dari 10` appears in the region `Lembar audit 10 temuan`.

## Gotchas

- Navigator buttons are named `Temuan N belum diisi` until answered; match with `/^Temuan N\b/`.
- Drill side effects were not checked in V-01. Before claiming one, query `spaced_retrieval_items` before and after the answer.
- Submitting the whole exam was not driven in V-01. Map its submit flow and stored result before relying on it.
