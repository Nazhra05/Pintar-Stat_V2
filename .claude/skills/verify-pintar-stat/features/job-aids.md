# Job aids and privacy guard

`/alat-bantu` (menu label `Alat Kerja`) holds printable forms and checklists, a searchable reference of the 38 EPSS indicators, and the 20 JP portfolio packager whose privacy guard blocks pasted data that contains a 16-digit NIK. The guard scans in the browser; nothing pasted is sent to the server.

## Sub-features

- `aids-tabs` switches between `Alat Kerja & Formulir` and `Referensi 38 Indikator EPSS`.
- `aids-quick-cards` opens one of four quick tools (`Serah Terima Mutasi`, `Definisi & Metadata`, `Cek Tabel & Privasi`, `Kumpulkan Karya 20 JP`); the active one is `aria-pressed="true"`.
- `aids-deeplink` opens a tool from the URL: `?alat=JA-07` selects the indicator tab, `?alat=portfolio` opens the packager.
- `aids-matrix-search` filters the 38 indicators by name.
- `aids-nik-guard` blocks a sample containing a NIK and disables the download and save buttons; `Muat Contoh Aman` loads a clean sample and enables them.

## How to get to it (user POV)

- Top navigation `Alat Kerja` (desktop `Menu utama`, mobile `Menu bawah`).
- `/beranda`, region `Alat Kerja Paling Sering Dipakai`: `Buka Alat Kerja` and three form cards.
- `/saya`, `Buka ↗` next to `Karya Nyata OPD Lolos Cek Privasi` (opens `?alat=portfolio`).
- In a Langkah part 4, a `Buka ... di Alat Kerja` link; in feedback regions, `Buka Panduan di Alat Kerja`.

## Driving it with control.mjs

Preconditions:

- `up` with any seed state. No journey ships yet; write one in the scratchpad from these steps.

- **Tabs.** `page.goto("/alat-bantu")`; heading level 1 `ALAT KERJA HARIAN OPD`; `getByRole("tab", { name: "Alat Kerja & Formulir" })` is selected; region `Empat alat kerja cepat` has four buttons.
- **Deep link to the indicators.** `page.goto("/alat-bantu?alat=JA-07")`; the tab `Referensi 38 Indikator EPSS` has `aria-selected="true"` and a heading level 2 `Referensi 38 Indikator EPSS (38 tampil)` is visible.
- **Search.** `getByLabel(/Cari nama indikator/).fill("ROMANTIK")`; the heading changes to `Referensi 38 Indikator EPSS (1 tampil)`. Clearing the field returns `(38 tampil)`.
- **Privacy guard, blocked.** `page.goto("/alat-bantu")`; click `getByRole("button", { name: /Kumpulkan Karya 20 JP/ })`; region `Pemindai Privasi Data Warga` appears. `getByLabel(/Tempel Cuplikan CSV/).fill("sim_nik,kecamatan,nilai\n1311021504900001,Sangir,12")`; a status starting `Diblokir Penjaga Privasi` appears; buttons `Unduh Paket Dokumen (.json)` and `Simpan Ringkasan Penilaian Anonim` are disabled.
- **Privacy guard, clean.** Click `Muat Contoh Aman`; text `Lolos Pemeriksaan Privasi` appears and `Unduh Paket Dokumen (.json)` is enabled.
- **Deep link to the packager.** `page.goto("/alat-bantu?alat=portfolio")`; the region `Pemindai Privasi Data Warga` is visible without a click.

## Gotchas

- The NIK in the sample is synthetic. Never paste real personal data into the guard, even locally.
- The section heading renders uppercase via CSS; `innerText` returns `REFERENSI 38 INDIKATOR EPSS (1 TAMPIL)` while the accessible name keeps mixed case.
- The `/beranda` form cards all link to plain `/alat-bantu` (no deep link) in V-01's observation; they land on the default tool, not on the card's form.
- Downloads (`.json`, `.md`, CSV) need `page.waitForEvent("download")`; none were driven in V-01.
