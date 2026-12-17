# PINTAR-STAT logo assets

All PNGs have a transparent background. White inside the logo (letter counters, the ring around the pie chart, the small sparkle on the P) is transparent too, so the black and white versions stay readable.

| Folder | Use | Files |
|---|---|---|
| `primary-logo/` | The full logo (brand mark plus "INTAR-STAT"). Use it in navigation and documents. | `pintar-stat-logo-color.png`, `-black.png`, `-white.png` |
| `brand-mark/` | The "P" mark alone, on a square canvas. Use it for the favicon, app icons, and small spaces. | `pintar-stat-mark-color.png`, `-black.png`, `-white.png` |
| `source/` | The original upload (`pintar-stat-logo-original.jpeg`) and the recoloured version on white (`pintar-stat-logo-white-bg.png`, "INTAR" in the P's light blue `#01A2EA`). Every PNG above is cut from the white-background version. | |

Pick the variant by background: `color` on white or light surfaces and on dark surfaces where the colours stay legible, `black` on light surfaces when colour is not available, `white` on dark or photo backgrounds.

Copies used by the app:

- `public/brand/pintar-stat-logo.png`: the colour primary logo at 120px height, in the app and landing navigation.
- `public/icons/favicon-32.png`, `public/icons/favicon-64.png`: the colour brand mark, referenced from `src/app/layout.tsx`.
- `public/icons/icon-192.png`, `icon-512.png` (transparent), `icon-maskable-512.png` (on `#EEF8FF`, mark inside the 80% safe zone): PWA icons in `src/app/manifest.ts`.
- `public/icons/apple-touch-icon.png` (on `#F4FAFF`): the iOS home screen icon in `src/app/layout.tsx`.
