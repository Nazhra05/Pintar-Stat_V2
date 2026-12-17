# Profile and settings

`/saya` (header link `Profil: Rahmi`) is the learner's private space: name, OPD, role, active pathway, progress toward the 20 JP certificate, role and work settings, and a private list of topic progress. Saving the settings updates the learner profile and changes which topics and menu items the learner sees.

## Sub-features

- `profile-summary` shows heading level 1 with the display name and a line with OPD, role, and active pathway.
- `profile-20jp` lists the three 20 JP requirements (`Tiga langkah syarat 20 JP`) with their status and links.
- `profile-settings-save` saves display name, OPD, role, and the two work switches with `Simpan Pengaturan`.
- `profile-topic-list` lists private topic progress (`Daftar Progres Topik Pribadi`).

## How to get to it (user POV)

- Header link `Profil: Rahmi` (desktop) or `Saya` in `Menu bawah` (mobile; label from `e2e/shell.spec.ts`, not re-checked in V-01).

## Driving it with control.mjs

Preconditions:

- `up` with seed state `new`. No journey ships yet; write one in the scratchpad from these steps.

- **Summary.** `page.goto("/saya")`; region `Profil pribadi pengelola data` with heading level 1 `Rahmi` and the text `Peran: Pemeriksa Data OPD (Walidata Pendukung)` in seed `new`.
- **Settings.** Region `Peran dan Pengaturan Belajar`: textbox `Nama Tampilan`, combobox `OPD / Instansi`, group `Pilih peran utama di OPD` with five toggle buttons (the stored role is `aria-pressed="true"`), checkboxes `OPD menjalankan survei lapangan ...` and `Baru ditugaskan atau pasca mutasi (≤ 30 hari) ...`, button `Simpan Pengaturan`.
- **Save.** Check `getByRole("checkbox", { name: /^OPD menjalankan survei lapangan/ })` and click `Simpan Pengaturan`; a status reads `Profil Rahmi (Dinas Komunikasi dan Informatika Kabupaten Solok Selatan) dan peran <role> tersimpan.`
- **Persistence.** `db("select role_tier, runs_survey from learner_profiles lp join users u on u.id = lp.user_id where u.email = 'rahmi@pintar-stat.local'")`: `runs_survey` goes from `false` to `true`.
- **20 JP.** List `Tiga langkah syarat 20 JP` has `Lulus Ujian Studi Kasus` (link `/belajar/kapston`), `Ikut 2x Klinik Data` (link `/kesiapan`, plus textbox and `Simpan Catatan Pembina`), `Karya Nyata OPD Lolos Cek Privasi` (link `/alat-bantu?alat=portfolio`).

## Gotchas

- Wait for the `tersimpan.` status before querying the database; the save is a server action.
- Per `e2e/shell.spec.ts` (not re-checked in V-01), choosing `Pimpinan Daerah (Kepala OPD / Sekda)` switches to the executive view and hides learner navigation such as `Kesiapan Tim`. After driving that role, run `up` again before other features.
- The `Simpan Cadangan ke Perangkat` backup and `Simpan Catatan Pembina` were not driven in V-01.
