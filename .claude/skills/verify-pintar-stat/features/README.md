# PINTAR-STAT verification map

This directory is the maintained source for verifying the user-facing behaviour of PINTAR-STAT. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- The app was started with `control.mjs up` and serves `http://127.0.0.1:3100`.
- `control.mjs doctor` reports `"ok": true`, including `port owned by this run` and `database` on `pintar_stat_verify`.
- The seed state is `new` unless a feature says otherwise. In `new`, the dev account Rahmi at Dinas Komunikasi dan Informatika has no completed Langkah. Other states: `step-3` (two done), `step-4` (three done, 0.4 current), `kelas-1` (all four Kelas 0 Langkah done, 1.1 current), `returning` (two done 14 days ago), `course-done` (all eight seeded Langkah done, Kelas 0 and Kelas 1).
- Never drive port 3000 or an instance this run did not start.

## Driving conventions

- Start each recipe from a fresh `up` unless its preconditions say the state from another recipe is fine. Journeys change the database; the next `up` resets it.
- Locate by ARIA role and accessible name, copied exactly. The copy is Bahasa Indonesia.
- Accessible names keep their written case even where CSS shows uppercase. Assert on the accessible name, not on `innerText`.
- Desktop (`1440x900`) is the default viewport. Run `--viewport mobile` (`390x844`) when the change touches layout or navigation; the shell swaps `Menu utama` for `Menu bawah` on mobile.

## Proof and skip reporting

- Capture the user action and the resulting state with `shot` or `snap` at each meaningful step.
- Mutation proof is a read-only `db` query before and after, plus a second user-facing view of the stored value.
- Record the feature file, the sub-feature IDs, the viewport, and the evidence folder with every claim.
- Report an unreachable path with the attempted step and the unmet precondition. Never weaken a journey to make it pass.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behaviour. It then uses exactly four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with control.mjs`, and `Gotchas`.

## Features

- [Kelas 0](./kelas-0.md) covers Beranda, the Langkah screens, and saving. One journey per Langkah: `journeys/langkah-K-N.mjs`.
- [Dataku in 4.2, 5.3, 6.2 and 7.3](./dataku.md) covers the choice, the Standar Data card, the metadata form, the four checks, and that each account has its own. Journeys: `journeys/dataku-accounts.mjs`, `journeys/langkah-4-2.mjs`, `journeys/langkah-5-3.mjs`, `journeys/langkah-6-2.mjs`, `journeys/langkah-7-3.mjs`.
- [Sign-in and registration](./auth.md) covers `/masuk`, `/daftar`, `/daftar/terkirim`, rejection, and the `/admin` and `/profil` parts they share. Journey: `journeys/auth.mjs`.

- Learning content, from the first screen to the summary: one journey per Langkah (`journeys/langkah-K-N.mjs`, `sensus-survei-kompromin.mjs` for 0.3), from `up --state course-done`. They take the careless way first and check that nothing is wider than the page.
- [Pustaka, Peringkat, Profil](./app-pages.md) covers the three pages beside learning. Journey: `journeys/pustaka-peringkat-profil.mjs`.
- [Belajar](./belajar.md) covers the three Jalur panels of `/belajar`. Journey: `journeys/belajar.mjs`.
- [Detail Kelas](./kelas.md) covers `/belajar/[kelas]`. Journey: `journeys/kelas-page.mjs`.
- The opening rule (D-56): `journeys/two-parts.mjs` proves which Langkah can be opened by address, from `up` (state `new`) and `up --state step-3`. `journeys/all-open.mjs` finishes 0.1 from `up` and checks the page that shows all Kelas open.

Not mapped yet: the landing page `/`.
