# Pustaka, Peringkat and Profil (`/pustaka`, `/peringkat`, `/profil`)

Peringkat shows the three OPD at the top on a podium, says what would bring the own OPD past the next one, and lists the others. Pustaka keeps the cards of the finished Langkah, six guides and the sheet of Dataku. Profil shows the last Gelar, the way to the collection, the rank, and the way out. Koleksi (`/profil/koleksi`) shows all nine Gelar.

## Sub-features

- AP-1 Ranking: all Langkah finished so far per agent; with the same score the OPD that reached it first is above; without a Langkah no number, "Belum mulai". Rules and counts: `src/domain/beranda/standings.ts`.
- AP-2 The sentence under the podium in seven situations: behind somebody, behind somebody who cannot be passed any more, all agents done, first, not begun, nobody has begun, and (not shown) an account that waits for approval.
- AP-3 Pustaka, `Aturan`: a fold per Kelas with small cards, the last one open. A card opens `/pustaka/kelas-<K>?kartu=<L>`, all cards of the Kelas side by side, each with `Ulangi Langkah ini`; a Kelas without a finished Langkah leads to `/belajar/kelas-<K>`. The search shows from nine cards on, marks the word, and also finds the official terms.
- AP-4 Pustaka, `Panduan` and `Dataku`: six guides, all closed at first; the calendar is named a national guideline; an entry of Dataku that is not filled in links to its Kelas.
- AP-6 Profil, last panel: `Suara saat belajar` is the same switch as in the instruction of a Langkah; `Hubungi kami` opens WhatsApp, `Kebijakan Privasi` opens `/privasi`.
- AP-5 Koleksi, from Profil: a Gelar is in color with its day when earned, grey until then, with a bar while under way; each opens a sheet.

## How to get to it (user POV)

The links in `Menu utama` or `Menu bawah`.

## Driving it with control.mjs

`drive .claude/skills/verify-pintar-stat/journeys/pustaka-peringkat-profil.mjs` from `up --state course-done`, at both viewports.

## Gotchas

- An OPD that cannot be passed any more, and a ranking in which nobody has begun, cannot be reached here: `db` only reads. Their counts are in `standings.test.ts`.
- What a closed fold holds is hidden from role queries.
- The podium rises for about a second; screenshots wait for it.
