# Sign-in and registration

`/masuk` and `/daftar` are a split screen: the action on a white side, one illustration panel beside it (below it on phones). Google is the only sign-in. A new account gives a name and where it comes from: an OPD or BPS (an admin checks it, learning is open meanwhile, rejected data can be corrected), or Umum (active at once). Only OPD count in the ranking (D-59).

## Sub-features

- `AU-1` `/masuk` signed out: button `Masuk dengan Google`, link `Daftar di sini`.
- `AU-2` `/masuk?error=AccessDenied`: an alert above the button.
- `AU-3` `/daftar` signed out: button `Lanjutkan dengan Google`.
- `AU-4` `/daftar` signed in without an account: `Nama lengkap`, the radios `Agen OPD`, `BPS`, `Umum` under `Mendaftar sebagai`, `OPD tempat bertugas` (only with OPD), `Kirim pendaftaran`, errors, and the record table that follows the fields. On phones the record sits under the form, without a picture.
- `AU-5` `/daftar/terkirim`: link `Mulai Langkah pertama`. Umum goes to `/beranda` instead.
- `AU-9` BPS and Umum after registering: not in Peringkat, no rank and no "Agen Statistik Sektoral" in Profil and at a Gelar, and 0.4 lets them imagine an OPD. Covered by `e2e/auth.spec.ts`.
- `AU-10` An approved account opens `Ubah pendaftaran` in Profil (`/daftar/ubah`), sends another OPD or BPS and waits for the admin, who sees `Pindah dari ...` (D-63); `/daftar` leads it to Beranda. In `/admin` a decision on data that changed meanwhile answers `Belum ada yang diputuskan` and shows the new data. Covered by `e2e/auth.spec.ts`.
- `AU-6` rejected agent: heading `Perbaiki datamu` on `/daftar`.
- `AU-8` `/daftar` is mirrored (action side right). The links between `/masuk` and `/daftar` slide the two sides past each other (text fade only on phones and with reduced motion). Browser back and forward swap without the slide.
- `AU-7` pages sharing auth parts: `/admin` queue and the `Keluar` button on `/profil`.

## How to get to it (user POV)

Open any agent page while signed out, or `/masuk`. A Google account that is not registered lands on `/daftar`. The admin rejects or approves on `/admin`.

## Driving it with control.mjs

Preconditions: `up` (state `new`). `journeys/auth.mjs` covers `AU-1` to `AU-8` at both viewports on one `up`; the desktop run also checks 1024px and 360px widths.

```
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/auth.mjs
node .claude/skills/verify-pintar-stat/scripts/control.mjs drive .claude/skills/verify-pintar-stat/journeys/auth.mjs --viewport mobile
```

Signed-out states use `signOut()`, other accounts `signIn(email, name)`. Proof of registration and rejection is the `users` row (`full_name`, `status`, OPD).

## Gotchas

- Google's own pages cannot be driven; the handover is asserted in `e2e/auth.spec.ts`.
- Re-running a viewport without a new `up` fails: its account is already registered.
- A screenshot taken right after typing can catch the record value fading in (240ms).
- React skips view transitions for `popstate`, so Back and Forward cannot slide through `<ViewTransition>` alone.
