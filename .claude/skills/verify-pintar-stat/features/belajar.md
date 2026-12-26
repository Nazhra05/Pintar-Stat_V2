# Belajar (`/belajar`)

The catalog is three Jalur panels, "Kenal Data", "Olah dan Sajikan Data" and "Kerjaku sebagai Agen". The Jalur of the suggested next Langkah is open (the last one when everything is done); the others are folded and can be opened, also when locked. An open Jalur lists one row per Kelas, and each row leads to the Kelas page.

## Sub-features

- BL-1 Which Jalur is open at the start.
- BL-2 Row states, spoken after the Kelas name: ", berikutnya", ", selesai", ", terkunci", ", N dari M Langkah selesai".
- BL-3 A locked Jalur says "Terbuka setelah Langkah pertamamu selesai." and still opens.
- BL-4 Keyboard, reduced motion, and no horizontal scrolling at 360 px.

## How to get to it (user POV)

The "Belajar" link in `Menu utama` or `Menu bawah`.

## Driving it with control.mjs

`drive .claude/skills/verify-pintar-stat/journeys/belajar.mjs` from `up`, `up --state kelas-1` and `up --state course-done`, at both viewports.

## Gotchas

- A Jalur header is a button named by the Jalur title, inside a heading of the same name.
- Rows of a folded Jalur are hidden from role queries. `/belajar` lists no Langkah.
