# Learning step (Langkah)

A learner opens a Tahap (topic) from the topic map, sees its Peta Langkah (step map), and works through one Langkah in four parts: a real situation, the right way, hands-on practice, and a comprehension check. Each part unlocks only after its interaction is done. Finishing the Langkah stores it as completed and the step map counts it.

## Sub-features

- `step-topic-map` lists the Tahap cards on `/belajar` with `Mulai Topik` links.
- `step-map` shows `/belajar/<MOD>` with a `N dari 5 Langkah selesai` progressbar, a primary `Mulai Langkah 1` / `Lanjutkan Langkah N` link, and one card per Langkah.
- `step-part-gating` keeps each `Lanjut ke ...` button disabled until the part's interaction is done.
- `step-practice` checks three proposals against the official data shelf with running feedback.
- `step-check` answers one new case with `Periksa Jawaban`.
- `step-complete` finishes with `Selesai Langkah N →`, stores `module_progress.status = 'completed'`, and the step map counts it.
- `step-unit-redirect` sends `/belajar/<MOD>?unit=<UNIT>` to `/belajar/<MOD>/<UNIT>`.

## How to get to it (user POV)

- `/belajar`, then `Mulai Topik` on a Tahap card.
- `/beranda`, then `Lanjutkan: <Tahap>` in the focus region or a TOPIK card in `Jalur Belajar Anda`.
- The plan screen after onboarding, `Mulai: Perencanaan & Standar Data`.
- Inside a Langkah, `Kembali ke Peta Langkah` returns to the step map.

## Driving it with control.mjs

Preconditions:

- Fresh `up` (seed state `new`): no row in `module_progress` for `MOD-01-U1`.
- Journey: `journeys/learning-step.mjs` covers `step-topic-map`, `step-map`, `step-part-gating`, `step-practice`, `step-check`, `step-complete` for `MOD-01-U1` on desktop.

- **Topic map.** `page.goto("/belajar")`; region `Jalur Utama Anda`; the first `getByRole("link", { name: "Mulai Topik" })` opens `/belajar/MOD-01`.
- **Step map.** Heading level 1 `Perencanaan & Standar Data`; `getByRole("progressbar", { name: "0 dari 5 Langkah selesai" })`; region `Peta Langkah belajar` with links named `Langkah 01 ... Cek Data yang Sudah Ada 3 menit` and so on. `Mulai Langkah 1` opens `/belajar/MOD-01/MOD-01-U1`.
- **Part 1, Situasi Nyata.** Region `Langkah 1: Bagian 1 dari 4: Situasi Nyata`. `Lanjut ke Cara yang Benar →` is disabled until `Jalankan Rencana` is clicked; a status then shows `Rp 42 jt terbuang`.
- **Part 2, Cara yang Benar.** `Lanjut ke Praktik Langsung →` is disabled until a shelf item is picked: `getByRole("button", { name: /^Rak 01 Jumlah Penduduk Miskin/ })`.
- **Part 3, Praktik Langsung.** Three cases, answered in order: `/^Rak 02 Laju Pertumbuhan/`, `/^Buat Pendataan Baru$/`, `/^Rak 03 Jumlah Puskesmas/`, clicking `Kasus Berikutnya →` between them. A status then reads `Praktik langsung selesai dengan tepat.` and `Lanjut ke Meja Kerja →` enables. Expected answers come from `expectedAction` / `expectedShelfItemId` in `src/domain/learning/modules-stage-1-2.ts`.
- **Part 4, Cek Paham.** Radiogroup `Langkah mana yang paling tepat untuk Dinas Pertanian?`; pick `/^Kumpulkan di tingkat nagari minggu ini/`, click `Periksa Jawaban`; `Selesai Langkah 1 →` enables. Click it.
- **Persistence.** `db("select mp.unit_id, mp.status, mp.attempts from module_progress mp join users u on u.id = mp.user_id where u.email = 'rahmi@pintar-stat.local' and mp.unit_id = 'MOD-01-U1'")` goes from no row to `completed` with `attempts` 1. Poll it with `expect.poll`: the write lands just after the click.
- **Second view.** `page.goto("/belajar/MOD-01")`; `getByRole("progressbar", { name: "1 dari 5 Langkah selesai" })`.

## Gotchas

- The journey needs a fresh `up`: on a reused instance `MOD-01-U1` is already completed and the precondition check fails by design. Run `down` and `up` between a desktop and a mobile run.
- `e2e/pintar-stat.spec.ts` Flow 2 drives this player through CSS classes (`button.ps-unit-drawer-trigger`, `Unit N` buttons) that V-01 did not check against the live page. Take labels from this file and a fresh ARIA snapshot.
- Every Langkah has its own interactions in parts 1 to 4. For another unit, snapshot each part first and take expected answers from the module definition in `src/domain/learning/`.
- The header buttons `Tahap 1 dari 4: Perencanaan` and `Langkah 1/5` are also buttons; scope `getByRole("button")` by name.
