---
version: 1
slug: "src-app-belajar"
primary_target: "src/app/belajar"
related_targets: ["src/app/beranda","src/app/pustaka"]
---

# Surface brief: Langkah player (curriculum v2 pilot)

- Scope: `/belajar/kelas-0/langkah-1` to `langkah-3`; the same world carries Beranda, Belajar and Pustaka.
- Mode: Operate (the learner completes a 2 to 4 minute task).
- Audience and job: OPD sectoral statistics agent, starting from zero, learns one idea per Langkah between office duties on desktop or phone.
- Proof: storyboards in `docs/content/kelas-0/`; numbers illustrative, labelled "Angka contoh".
- Constraints: Bahasa Indonesia semi-formal; no score; a missed item in a series moves to the end of the queue (docs/content/README.md rejection test 7); feedback beside the changed control; keyboard and touch; 1440x900 and 390x844.
- Open decisions: DESIGN.md not yet written; UI identity uses the logo colours, function colours stay conventional, palette not final (owner, 2026-12-18).

## Direction contract
- THESIS: the statistic is the hero. A live readout sits above the worksheet and reacts to every correct entry; refuses the category default of a quiz card with a progress bar.
- OWN-WORLD: incumbent tactile world (1.5px ink borders, small offset shadows, Anton display, Poppins body). Logo colours carry the UI identity: navy ink #0D2B45, blue #0B6FB0 for primary actions and current state, sky, green and orange for brand moments. Function colours stay conventional (green correct, red wrong, amber hint, blue info). Cheerful supporting colours (sunny yellow, pink, violet) carry chart series and chips so the app feels friendly; the palette is not final.
- STORY: the learner reads one Pandu line, changes the sheet, watches the readout move, learns the official term, saves the takeaway card to Pustaka.
- FIRST VIEWPORT: focus bar (back, Langkah label, five rhythm segments); Pandu line; readout band (counter, icon strip or bar chart) full width; worksheet below; sticky action bar bottom right with one primary button.
- FORM: readout above, worksheet below; position 7 of 7 grounded structures; seed:7849b8df01b3b238.
- FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
