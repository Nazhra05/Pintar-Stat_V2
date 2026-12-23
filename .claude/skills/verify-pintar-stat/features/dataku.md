# Dataku tasks in 5.3 and 6.3

Dataku is the dataset the learner chose in 4.3. In 5.3 the learner writes its Standar Data card, in 6.3 its metadata variabel. The app confirms only what it can know: the content of its six example datasets, not a dataset the learner renamed.

## Sub-features

- `DK-1` 5.3 screen 2: no field looks right because it is filled; a unit as Ukuran or a measure as Satuan shows a reason; `Lanjut` opens after the learner's own answer about the Definisi. The example is from another dataset.
- `DK-2` 6.3 screen 2, example dataset: Tipe Data and Aturan Validasi must fit, with the consequence shown at once.
- `DK-3` 6.3 screen 2, renamed dataset: never `Tepat!`; `Ya` for public access asks about names, NIK or addresses; `Tidak` passes.

## How to get to it (user POV)

Open 5.3 or 6.3 from Belajar and finish the first screen. Without a choice in 4.3 the app uses the Dinas Kesehatan dataset.

## Driving it with control.mjs

Preconditions: `up --state course-done`. The journeys do not finish the Langkah, so one `up` serves both at both viewports.

```
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-5-3.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-6-3.mjs
```

Proof of saving is the card in Pustaka, tab `Dataku OPD`.

## Gotchas

- Dataku lives in `localStorage` (`pintar-stat:dataku`), not in the database. `langkah-6-3.mjs` renames it there instead of replaying 4.3.
- The bottom bar covers the lower part of the form on phones; Playwright scrolls, a learner must too.
