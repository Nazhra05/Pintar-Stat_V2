# Dataku: choosing it in 4.3, tasks in 5.3 and 6.2

Dataku is the dataset the learner chose in 4.3. In 5.3 the learner writes its Standar Data card, in 6.2 its metadata variabel. The app confirms only what it can know: the content of its example datasets, not a dataset the learner renamed.

## Sub-features

- `DK-0` 4.3 screen 3: the dataset of the agent's own OPD comes first and alone, `Lihat data OPD lain` opens the rest. A choice is needed to go on. Once something is filled in, another card asks `Ganti Dataku?` first; coming back and going on erases nothing.
- `DK-1` 5.3 screen 3 (after the search for an existing standard on screen 2): no field looks right because it is filled; a unit as Ukuran or a measure as Satuan shows a reason; `Lanjut` opens after the learner's own answer about the Definisi. The example is a national standard with another Ukuran and Satuan.
- `DK-2` 6.2 screen 2, example dataset: Tipe Data and Aturan Validasi must fit, with the consequence shown at once.
- `DK-3` 6.2 screen 2, renamed dataset: never `Tepat!`; `Ya` for public access asks about names, NIK or addresses; `Tidak` passes.

## How to get to it (user POV)

Open 5.3 or 6.2 from Belajar and finish the first screen. DK-0: open 4.3 and finish two screens. Without a choice in 4.3 the app uses the Dinas Kesehatan dataset.

## Driving it with control.mjs

Preconditions: `up --state course-done`. The journeys do not finish the Langkah, so one `up` serves all at both viewports.

```
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-4-3-pilih.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-5-3.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-6-2.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-metadata.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-dda-dan-standar.mjs
```

Proof of saving is the card in Pustaka, tab `Dataku OPD`.

## Gotchas

- Dataku lives in `localStorage` (`pintar-stat:dataku`), not in the database. `langkah-6-2.mjs` renames it there instead of replaying 4.3.
- The bottom bar covers the lower part of the form on phones; Playwright scrolls, a learner must too.
