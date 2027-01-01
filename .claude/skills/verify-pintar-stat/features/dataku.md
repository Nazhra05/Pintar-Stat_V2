# Dataku: choosing it in 4.2, tasks in 5.3, 6.2 and 7.3

Dataku is the dataset the learner chose in 4.2. In 5.3 the learner writes its Standar Data card, in 6.2 its metadata variabel, in 7.3 four checks before sending. The app confirms only what it can know: the content of its example datasets, not a dataset the learner renamed.

## Sub-features

- `DK-0` 4.2 screen 4: the dataset of the agent's own OPD comes first and alone, `Lihat data OPD lain` opens the rest. A choice is needed to go on. Once something is filled in, another card asks `Ganti Dataku?` first; coming back and going on erases nothing.
- `DK-1` 5.3 screen 4 (after the template, the search and the two officers): the learner searches for a standard for their dataset. `Pakai standar ini` fills the five parts word for word; without one they write them, with at least one case that is `Ikut dihitung` or `Tidak ikut dihitung`. A unit as Ukuran or a measure as Satuan shows a reason and blocks. Nothing is stored before `Simpan ke Dataku`, and own text is never called right.
- `DK-2` 6.2 screen 4 (after the gatekeeper, the types and the card for Tari), example dataset: Tari fills two rows from the card. A Tipe Data or Aturan Validasi that does not fit shows its consequence, and `Perbaiki kartunya` goes back to the framed entry; nothing is stored until it fits. The count of the 13 entries in INDAH includes the parts written in 5.3.
- `DK-3` 6.2 screen 4, renamed dataset: the card is never called right; `Ya` for public access asks about names, NIK or addresses, and with them it is never stored as open; `Tidak` passes.
- `DK-4` 7.3 screen 4 (after the shirt machine, the table and the four receivers): four questions with `Sudah` or `Belum`, none of them wrong. All four are needed; `Lihat ringkasan` stores them, and `Belum` takes an earlier `Sudah` back. Without a chosen Dataku nothing is stored.
- `DK-5` Dataku belongs to the account (D-61): a second agent in the same browser does not see it, the first one finds it on another device, and a failed save is sent again with `Coba simpan lagi` on the summary. As long as Dataku has not arrived the Langkah is not done (`e2e/langkah-saving.spec.ts`).

## How to get to it (user POV)

Open 5.3, 6.2 or 7.3 from Belajar and finish the first three screens. DK-0: open 4.2 and finish three screens. Without a choice in 4.2 the app uses the Dinas Kesehatan dataset.

## Driving it with control.mjs

Preconditions: `up --state course-done`. Finishing a Langkah again changes nothing in this state, so one `up` serves all at both viewports. All of them write the Dataku of the same dev account: run them one after the other, never at the same time.

```
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-4-2.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-5-3.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-6-2.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/langkah-7-3.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/dataku-accounts.mjs
```

Proof of saving is the sheet in Pustaka, button `Dataku`.

## Gotchas

- Dataku lives in `users.dataku`. Journeys set it with `setDataku` instead of replaying 4.2, and read it with `storedDataku`. A save arrives a moment after the click, so wait with `expect.poll(storedDataku)`.
- The bottom bar covers the lower part of the form on phones; Playwright scrolls, a learner must too.
