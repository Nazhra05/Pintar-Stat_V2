# Pustaka, Peringkat and Profil (`/pustaka`, `/peringkat`, `/profil`)

Peringkat shows the three OPD at the top on a podium, says what would bring the own OPD past the next one, and lists the others. Pustaka keeps the rules of the finished Langkah, three guides (the national calendar, GSBPM, EPSS) and the sheet of Dataku. Profil shows the last Gelar, all nine, and the way to the settings and out.

## Sub-features

- AP-1 Ranking: Langkah per agent this month; with the same score the OPD that reached it first is above; without a Langkah no number, "Belum mulai". Rules and counts: `src/domain/beranda/standings.ts`.
- AP-2 The sentence under the podium in five situations: behind somebody, first, not begun, nobody has begun, and (not shown) an account that waits for approval.
- AP-3 Pustaka, `Aturan`: a fold per Kelas, the last one open; the whole rule is a link to its Langkah. The search shows from nine rules on, marks the word, and also finds the official terms.
- AP-4 Pustaka, `Panduan` and `Dataku`: the calendar is named a national guideline; an entry of Dataku that is not filled in links to its Kelas.
- AP-5 Profil: Gelar earned, under way or locked, each opens a sheet; `Pengaturan` clears the remembered screens of this device.

## How to get to it (user POV)

The links in `Menu utama` or `Menu bawah`.

## Driving it with control.mjs

`drive .claude/skills/verify-pintar-stat/journeys/pustaka-peringkat-profil.mjs` from `up --state course-done`, at both viewports.

## Gotchas

- The first of the month (nobody has begun) cannot be reached here: `db` only reads. Its counts are in `standings.test.ts`.
- What a closed fold holds is hidden from role queries.
- The podium rises for about a second; screenshots wait for it.
