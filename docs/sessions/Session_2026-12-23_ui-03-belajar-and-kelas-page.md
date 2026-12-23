# Session Report: UI-03, Belajar and the Kelas page (2026-12-23)

## Summary
Ticket UI-03 is built, reviewed and pushed (`62dc09f`, `301ce9d`). The owner saw five versions in the session and corrected each one; the final wishes are in the ticket (`git show 62dc09f:tickets/UI-03.md`) and in D-43 and D-44.

## What changed
- **Opening rule (D-43):** Kelas 0 first; when it is complete, Kelas 1 and Kelas 4 open together. Enforced on the server.
- **`/belajar`:** three Jalur panels that fold and open, one row per Kelas.
- **`/belajar/[kelas]`:** identity card and a path of data tiles; the path stands on the side the picture faces (right: Kelas 0, 1, 3, 5, 7; left: 2, 4, 6, 8). One action area with one button. The bar "Yang akan kamu kuasai" shows only at the top of the page and opens 34 skill sentences. The card slides to the other side between two Kelas, as on sign-in and registration.
- **Pictures (D-44):** 49 isometric SVG files replace the Antigravity art of Kelas, Langkah and three scenes. The selected Langkah hovers and now and then moves a part.
- **Buttons:** one accent color per Kelas on Beranda and on the Kelas page.

## Tried and dropped
- Rive CLI 1.16.0 works from the terminal, but the owner's free plan shows a black splash of about 2.4 s each time a file loads. The owner chose SVG and CSS.
- A round disc under the icon, a drawn line between the Langkah, the Gelar and a count in the identity card, and a line with the Kelas name that sticks on the phone: all rejected by the owner.

## Verification
- 435 of 435 unit tests, type-check, lint (0 errors) and Oxlint clean.
- Journeys `kelas-page`, `belajar` and `two-parts` pass at both viewports in the states they cover (new, kelas-1, course-done; `kelas-page` also step-3 before the last review fixes).
- E2E 16 of 18; database integration tests 20 of 21. The three failures are old: `foundation.spec.ts:118` at both viewports and "ranks Diskominfo 7 of 10".
- Not checked: a real phone, Safari, a screen reader (O-06).

## Reviews
Code: no blocking bug and no way found to open a locked Langkah. UI: two must-fixes (the bar was covered in short windows; Tab could leave the dialog), both fixed and covered by the journey. The rest is in `docs/INBOX.md`.

## Way of working, for the next session
- The owner found one long designer run too slow: split independent parts over at most 4 subagents.
- The scripts that draw the pictures are only on this machine: `.verify-runs/ui-03-ref/ikon-src/` (ignored by git).
