# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Sectoral statistics agents in the OPDs of Solok Selatan Regency, likely 2 per OPD. Statistics is one task among many for them; they work in Excel and most of their data is compiled from administrative records (Kompromin). They start from zero: no assumed statistics or Satu Data vocabulary. They learn in short breaks at an office desktop (`1440x900`) or on a phone (`390x844`). Leaders (Sekda, heads of OPD, Kepala BPS) only open the public OPD ranking. Source: `PRD.md` section 2, `docs/curriculum-blueprint.md` section 1.

## Product Purpose
A standalone PWA that supports the BPS sectoral statistics coaching programme. It builds data and statistics awareness and basic competence, and keeps that knowledge in the OPD when staff rotate. Success: agents use it (complete Langkah), understand the reasons behind their data tasks, and return to Pustaka as a reference at work (`PRD.md` section 1).

## Positioning
Learning is built on the agent's own work: an OPD case, real-looking Solok Selatan data in 3 to 8 rows, and a statistical visual that reacts at once to what the learner changes. Literacy first (Kelas 0 to 3), then the agent's own job (Kelas 4 to 8, "Kerjaku sebagai Agen"), personalized by OPD sector (D-32).

## Operating Context
Used between other office duties, in sessions of 2 to 4 minutes per Langkah. The coaching programme around the app supplies time, leader demand, and real tasks; the monthly OPD ranking, seen by leaders, is the trigger to take part.

## Capabilities and Constraints
- 9 Kelas (0 to 8), 30 Langkah; 0.1 opens every Kelas (D-56). Each Langkah is one piece of work told from start to end (D-66); free retries, no grading; takeaway card saved to Pustaka.
- Agents sign in with Google and register; the admin approves (D-40).
- Screens say Kelas and Langkah; working terms (course, fase, sesi) never appear on screen.
- Out of scope: chat or AI bots, social feeds, point marketplaces, background music, spin-wheels, new cartoon mascots (official BPS mascots may be used).

## Brand Commitments
- Name PINTAR-STAT, logo in `references/brand/pintar-stat/`; BPS Kabupaten Solok Selatan.
- Voice: Indonesian, semi-formal, friendly, no slang, no arcade tone. Pandu is the in-app guide, at most two short sentences per screen.
- Titles per Kelas (Pengolah Data for Kelas 0): roles in statistical work, not names of civil-service positions (D-58).

## Evidence on Hand
- Design cards of the Langkah: `docs/content/v3/`.
- Pandu images: `public/pandu/`, `public/karakter/`.
- All numbers in Langkah are illustrative and labelled "Angka contoh"; no official figures. No testimonials, usage numbers or outcomes exist; do not invent them.

## Product Principles
- The situation first, then the task: the learner always knows what is going on and why it is up to them. The official term comes after they have done it.
- Every Langkah shows statistics on screen: a chart, total, map or flow that reacts.
- One instruction at a time; feedback sits next to what was changed.
- Useful on its own, not only because of the ranking.

## Accessibility & Inclusion
Sufficient contrast, body text at least 16px and zoomable, keyboard and touch both work, responsive at `390x844` and `1440x900` (`PRD.md` section 5).
