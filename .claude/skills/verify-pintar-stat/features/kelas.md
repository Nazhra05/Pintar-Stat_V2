# Detail Kelas (`/belajar/[kelas]`)

The identity of the Kelas (illustration, name, goal) beside a winding column of data tiles, one per Langkah; the column is on the right for Kelas 0, 1, 3, 5, 7 and on the left for Kelas 2, 4, 6, 8. Only the selected tile carries the Langkah illustration; the others show a check (done), a play mark (current) or a lock. A tap on a tile or its name selects it; one action area below the path names the selected Langkah and offers "Mulai", "Lanjutkan" or "Buka lagi". A locked one says what comes first and offers no button.

## Sub-features

- KL-1 Selected at the start: the current Langkah, the last one when the Kelas is finished, the first one when the Kelas is locked.
- KL-2 Locked wording: a Langkah names the current Langkah; a Kelas names the Kelas before it, or Kenal Data (Kelas 1 and 4).
- KL-3 The action area is on the first screen; tiles do not overlap, and at the end of the scroll the action area covers neither the last tile nor "Pindah Kelas".
- KL-6 At least 40 px (phones 28 px) free between a tile and what is below it; path side and mirrored shift per Kelas.
- KL-7 The picture in the card is on the card's side; "Pindah Kelas" arrives at the right Kelas and selection in a view transition; the selected illustration hovers over its contact shadow; reduced motion has neither loop nor travel.
- KL-8 The page opens at scroll 0, except when the third or a later Langkah is current: then that one is second of the tiles in view (the last one as near as the end of the page allows). A second Langkah scrolls only when the action area would cover it. "Yang akan kamu kuasai" opens a sheet (skill per Langkah, filled box when done, Gelar; focus moves in and returns); the button shows at the top only, goes on scroll, keeps its place, and shows on keyboard focus.
- KL-5 One illustration on the path; rows keep their height on selection; the button has the Kelas accent here and on Beranda; on the phone the back link is never cut by the top bar.
- KL-4 Keyboard from `/belajar` to the Langkah, reduced motion, 360 px, and on desktop 1280x720 and 1920x1080.

## How to get to it (user POV)

"Belajar", open a Jalur, tap a Kelas row. The previous and next Kelas are linked under the path.

## Driving it with control.mjs

`drive .claude/skills/verify-pintar-stat/journeys/kelas-page.mjs` from `up`, `up --state step-3`, `step-4`, `kelas-1` and `course-done`, at both viewports.

## Gotchas

- Tiles are toggle buttons in the list "Urutan Langkah <Kelas>", named "<Langkah>, selesai|berikutnya|terkunci".
- The button of the action area is a link.
