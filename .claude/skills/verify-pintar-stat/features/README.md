# PINTAR-STAT verification map

This directory is the maintained source for verifying the user-facing behaviour of PINTAR-STAT. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- The app was started with `control.mjs up` from a git worktree and serves `http://127.0.0.1:3100`.
- `control.mjs doctor` reports `"ok": true`, including `port owned by this run` and `database` on `pintar_stat_verify`.
- The seed state is `new` unless a feature says otherwise. In `new`, the dev account Rahmi is a `Pemeriksa Data OPD (Walidata Pendukung)` (role tier 2) at Dinas Komunikasi dan Informatika, with no completed Langkah.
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

- [Onboarding and diagnostic check](./onboarding.md) covers role choice, the two work questions, the five-case check, the learning plan, and the stored profile. Journey: `journeys/onboarding.mjs`.
- [Learning step (Langkah)](./learning-step.md) covers the topic map, the Peta Langkah, the four-part Langkah player, and stored completion. Journey: `journeys/learning-step.mjs`.
- [Practice and case exam](./practice.md) covers the reminder drill cards and the ten-finding case exam navigator.
- [Job aids and privacy guard](./job-aids.md) covers the tool tabs, deep links, the 38-indicator search, and the NIK privacy guard.
- [Profile and settings](./profile-settings.md) covers the private profile, the 20 JP progress, and saving role settings.

Not mapped yet: the landing page `/`, `/beranda` as a hub (it is the second view in several recipes), and `/kesiapan` (team readiness with `n < 3` masking).
