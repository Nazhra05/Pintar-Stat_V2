# Onboarding and diagnostic check

A learner picks a role in their OPD, answers two questions about their work, and either skips or takes a five-case check. The app then shows a learning plan and stores the role, the two answers, the score, and the pathway on the learner profile.

## Sub-features

- `onb-role` chooses one of five roles; `Lanjut ke Langkah 2 →` moves on.
- `onb-work-questions` sets the two switches (field survey, newly assigned or post-mutasi).
- `onb-check-gating` keeps `Lanjut →` disabled until the current case is answered, with a running `Terjawab N dari 5 kasus` status.
- `onb-feedback` shows the `Penjelasan hasil jawaban` region after each answer.
- `onb-plan` shows `Rencana Belajar Anda Sudah Siap!` with `Topik Utama Anda`.
- `onb-skip` skips the check with `Lewati Cek Awal, Mulai dari Dasar` and lands on `/beranda`.
- `onb-executive` routes the `Pimpinan Daerah (Kepala OPD / Sekda)` role to the one-page leader summary instead of the check.
- `onb-persist` stores the profile in `learner_profiles` and shows the role on `/saya`.

## How to get to it (user POV)

- Open `/mulai` directly.
- On `/beranda`, the `Ubah Peran` link or the `Penyesuaian Peran & Cek Awal` journey card.
- On `/belajar`, `Atur Peran Saya` or `Buka Kembali` on the `Penyesuaian Peran & Cek Awal` card.
- On `/saya`, `Ulangi Cek Awal`.
- On the plan screen, `Ubah Peran` returns to step 1.

## Driving it with control.mjs

Preconditions:

- Fresh `up` (seed state `new`): Rahmi has role tier 2.
- Journey: `journeys/onboarding.mjs` covers `onb-role`, `onb-work-questions`, `onb-check-gating`, `onb-feedback`, `onb-plan`, `onb-persist`, on both viewports.

- **Role.** `page.goto("/mulai")`; heading level 1 `PERAN APA YANG ANDA JALANKAN DI OPD?`; radiogroup `Daftar peran di OPD`. Click `getByRole("radio", { name: /^Pengelola Data OPD/ })` (role tier 1), then `getByRole("button", { name: /Lanjut ke Langkah 2/ })`. The progressbar reads `Langkah 2 dari 3: Kondisi Tugas`.
- **Work questions.** Heading level 1 `DUA PERTANYAAN SINGKAT TENTANG TUGAS ANDA`; two checkboxes named `Apakah OPD Anda menjalankan survei lapangan ...` and `Apakah Anda baru ditugaskan atau baru mutasi ...`. Buttons: `Lanjut Cek Cepat (3 Menit) →`, `Lewati Cek Awal, Mulai dari Dasar`, `← Ubah Peran`.
- **Check.** Each case is a region `Cek Awal Kasus N dari 5` with one radiogroup. Before answering, `Lanjut →` is disabled and the status reads `Terjawab N-1 dari 5 kasus`. After clicking a radio, the region `Penjelasan hasil jawaban` appears (`Tepat` or `Belum Tepat`) and `Lanjut →` enables. On case 5 the button is `Lihat Rencana Belajar →`. In case 1, the second option is the correct one.
- **Plan.** Heading level 1 `Rencana Belajar Anda Sudah Siap!`, heading level 2 `Topik Utama Anda`, buttons/links `Mulai: Perencanaan & Standar Data`, `Buka Beranda`, `Ubah Peran`.
- **Persistence.** `db("select lp.role_tier, lp.runs_survey, lp.is_post_mutasi, lp.diagnostic_score, lp.pathway_mode, lp.updated_at from learner_profiles lp join users u on u.id = lp.user_id where u.email = 'rahmi@pintar-stat.local'")` before and after: `role_tier` 2 becomes 1 and `updated_at` moves. With case 1 right and the rest on option 1, the score is 20 and `pathway_mode` is `novice`.
- **Second view.** `page.goto("/saya")`; the region `Profil pribadi pengelola data` contains `Peran: Pengelola Data OPD`.
- **Skip.** From the work questions, `Lewati Cek Awal, Mulai dari Dasar` lands on `/beranda` (`expect(page).toHaveURL(/\/beranda$/)`).

## Gotchas

- Step 1 preselects the stored role, so in seed `new` the `Pemeriksa Data OPD (Walidata Pendukung)` radio is already checked. Choose a different role to prove that a change was stored.
- Answering is a click on a `radio` role element (a button), not a native input; there is no separate submit per case.
- In seed `new`, `/beranda` shows `TOPIK 01 Selesai` and `1 dari 5 topik utama selesai` while `/belajar` shows `0 dari 5` and `/saya` shows the check as `Belum Mulai`. That mismatch is reported in the TODO Inbox (V-01); do not treat it as caused by your change.
- `onb-skip` and `onb-executive` were not driven in V-01: the skip button is from the live step 2 snapshot, the `/beranda` landing and the leader summary from `e2e/pintar-stat.spec.ts` Flow 1.
- Full-page screenshots draw the sticky focus bar in the middle of the image. Use `shot(name, { fullPage: false })` when judging layout.
