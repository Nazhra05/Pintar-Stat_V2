---
name: interactive-learning-architect
description: How PINTAR-STAT designs and builds a Langkah in which doing is the lesson. Use before designing, rebuilding, or changing the activity or the texts of any Langkah (screens in src/components/langkah, logic in src/domain/learning/kelas-*), and for telling an old Langkah in three moments. Starts with a design card and a clickable example that the owner approves before any code in the app.
---

# Designing a Langkah: doing is the lesson

The learner is a busy OPD employee who does not like to read. They must understand the material from **what they do and what happens because of it**. The name and the explanation come after that. Explanations stay, but the activity has to make sense to someone who skips them (D-47).

Two things make a Langkah, and both have to be right:
- **The activity**: what the learner does and what comes of it. Every material needs its own. 0.3 is the benchmark.
- **The telling**: how the learner knows who they are, what happened and what to do. This is the same everywhere: three moments (D-67). 0.1 to 0.3 are the benchmark; 0.4 follows them and waits for the owner to try it. Kelas 1 to 8 still have the old telling.

## The order of work
1. Read what is there: the row in the blueprint, the card in `docs/content/v3/`, the present screens, and the open questions about this Langkah in `docs/content/v3/00-catatan-per-langkah.md`.
2. Settle the activity (design card below). An approved Langkah keeps its activity; look only for screens that are too full.
3. Write the story and every text first, as plain text, and read it once as somebody who knows nothing ("Telling it").
4. Make a clickable example outside the app: copy `example/template.html` into the scratchpad, and turn it into one file with `example/build.mjs`. Play every way through it at `390x664`, `360x640` and `1440x900`, and look at the pictures yourself.
5. Send the owner the HTML file and one or two pictures of the screens in a row, say in plain words what changed and why, and wait. **No code in the app before the owner has said yes to the example.**
6. Build it in the app, then "Done means" below.

One Langkah at a time, unless the owner asks for more: every example so far brought remarks that changed the next one.

## Before you design
1. The material: its row in `docs/curriculum-blueprint.md` section 6 (what the agent can do afterwards, and the basis).
2. The basis: the section of `docs/kurikulum/` that the row names. Facts, definitions and who does what come from there, never from memory. "Desk practice" in the row means that the modules do not teach it: use the common meaning in your own words, say so on the card, and list it for BPS to confirm.
3. The benchmarks. The activity: 0.3, `kelas-0-3.ts` and `langkah-0-3.tsx`, journey `sensus-survei-kompromin.mjs`. The telling: 0.2, `kelas-0-2.ts` and `langkah-0-2.tsx`, journey `langkah-0-2.mjs`. Drive them and look at the screenshots.
4. Old screens of the same Langkah are not a source for the activity. Read them for the wiring, and for facts and cautions that must not get lost (for example: check an extreme value before choosing the median).

Where an older document says something else about how a Langkah teaches, this skill wins; for the look, `DESIGN.md` wins.

## The design card (no code before the owner says yes)
Answer five questions, then write the screens. Save it as `docs/content/v3/<number>-<slug>.md`, in Bahasa Indonesia, at most 40 lines and 450 words, so the owner can judge it in two minutes. Figures for retries, accepted answers and instruction texts belong in the code, not on the card.

1. **What goes wrong at work** when someone does not understand this? One concrete event, with a victim: a person, an office, a decision.
2. **How can the learner make that mistake themselves**, without being told that it is one? The careless way must be possible, and feel natural.
3. **What happens then**, in the story, without the word "salah"? The consequence shows the lesson; the text only names it.
4. **Can the numbers be worked out in the head?** One small step, such as "4 of 10, so 16 of 40".
5. **Why does pressing at random fail?**

Then a table, one row per screen: what the learner does, what the careless way leads to, what they now know. Close with what you are unsure of (a fact, a term, a rule that BPS has to confirm).

Close to the table: the story in one sentence, with the place and the stretch of time that hold the screens together.

Three to five screens. **Remove a screen** when one sentence could replace it, when it repeats the action of the screen before, or when its only action is opening cards to read them. Add one when it avoids monotony or shows whether the learner has understood.

## Telling it: three moments (D-67)
A screen is told, then done, then told what came of it, never two of them at once. The look is in `DESIGN.md`, "Three moments".

**The test for every text:** cover everything else and read only this. Who am I? What happened? What do I do now? When one of them has no answer, the text is not finished. The owner reads exactly this way.

| Moment | What it says | How |
|---|---|---|
| Story, one or two beats | who the learner is, what happened, then what is wanted and what limits it | everyday sentences in the order things happen; a thing is named before it is used, and comes into the picture at that word |
| Work | the heading says what to do, with the word of the control | an order ("Hitung laporan dari tiap kecamatan"), no riddle, no clue, no exception; beside it only what is needed for the work |
| Result | the title says what happened, the text why it matters | after a mistake the one who was left out says it, in their own words; after a right answer the official name is put on the thing itself |

- The screens of a Langkah are **one stretch of time in one place**: a day at the office (0.1), Monday to Thursday at the agriculture office (0.2). Whoever needs something is told about before they ask.
- A wrong try brings a new case with one short beat of its own. Whoever repairs their own work goes straight back to it, without the story.
- No guide character, no small labels above content, no small notes, no clock, no disabled button.
- **One person at a time.** Several requests on one screen, or results that come only after the last one, were too much (0.2).
- Choices about the same thing stand in one panel, and only one of them can be taken (the pairs of 0.1).
- A picture has to be named by somebody who sees it alone and small. Rubbish is a bag, a bottle and a can, not colored balls. A paper shows words that can be read, not an empty sheet, and it shows the case that is told: not a clogged canal for somebody whose canal leaks.
- Easier is fine, confusing is not. A statistic is shown in more than one form: a number, a table, a chart.

What failed, and what stands there now. The first one confused the owner, the others fail the same test:

| Before | Why it failed | Now |
|---|---|---|
| "Dua tamu menunggu di mejamu. Kertas mana untuk siapa?" | Which guests? Which papers? | "Pagi ini kantormu membagikan seragam gratis untuk 48 anak. Kamu memegang daftar nama dan rekap jumlahnya." Then the guests come. |
| "Satu kertas satu laporan. Berapa kertas dari tiap kecamatan?" | a clue and a riddle | "Hitung laporan dari tiap kecamatan" |
| "Mobilnya hanya muat satu alat. Cocokkan dengan isi laporannya." | says how to think, not what to do | "Pilih alat yang menyelesaikan paling banyak laporan" |
| "Baru 6 dari 7 laporan yang terhitung." in a card at the bottom | the eye passes over it, and nobody is hurt by it | Pak Ujang stands there with his paper: "Laporan saya belum kamu hitung." |

## Why 0.3 works
| The learner | The careless way | What it shows |
|---|---|---|
| asks 10 of 40 houses, estimates all | asks houses in one corner: far off | a survei is not just asking some people |
| counts everybody, street by street | skips two closed houses: 5 people vanish | a sensus misses nobody, and takes 21 days |
| looks for an answer due this afternoon | walks to the houses: evening, no answer | Kompromin uses what the office already has |
| compares the complaint book with the nagari | trusts the book | Kompromin does not know who never came |
| answers new requests, one at a time | guesses: hears what came of it, gets another request | whether they can choose |

Take the way of thinking, **not the houses, the slider or the requests**. Another material needs another activity. To find it, ask what the learner would have to do with their hands to feel the difference:
- **Telling apart** (data or statistik): handle things in which the difference can be felt.
- **Cause and effect** (median, definisi): change one thing and watch a number move; predict before it moves.
- **Checking and repairing** (table, metadata): work in the table itself and live with what was overlooked.
- **Roles and flow** (walidata, ROMANTIK): send something along and get it back.

## What failed before
- **Tell first, then ask:** open three cards, read, then match. The learner clicks through (the first 0.3).
- **Try until it fits:** a card that only stays in the right place, or four options with a retry on the same question (8.4: the owner finished it without reading a word; `lazy-learner.mjs` does it too).
- **The question is the explanation:** a long prompt with cue words, and options of which one sounds responsible.
- **The answer can be copied:** the value to fill in stands on the screen, or the task says what to type.
- **More text as a repair.** If the activity does not teach, change the activity.

## Rules for the activity
- **Clear before hard (D-65, `DESIGN.md`).** Failing is for the careless way and for a common misunderstanding, never for not knowing what the task is. Whoever reads and thinks can be right at the first try, from what stands on the stage. Mistakes become rarer from the first screen to the last; when the last one still fails often, the screens before it did not teach.
- The hint from the third mistake works out the case that just went wrong, with what the learner chose, then asks one question for the next case. When the retry keeps the case, it works out one part only. At most three short sentences and 40 words, true for every wrong answer (`hint-rules.ts`). It is read again during the next case, so it names things and never says "ini".
- A wrong try brings a new situation or new figures, unless the learner repairs their own work. A puzzle that shows live whether it fits is "try until it fits": take the live display away, or use it only to explore.
- An estimate is right when the reasoning behind it is right: accept a range, and prove with a test that a careless guess rarely lands in it.
- Feedback says what happened, not which answer is right. The place it talks about is seen first (`after`), when something on it has changed.
- In the last task the learner chooses alone, without help from the screen. What comes of it is told after each answer, and the next one always needs something else, so that one answer cannot be used twice (`one-at-a-time.ts`, used in 0.3 and 0.4; `requestAfter` in 0.2). Who asks must not give the answer away: in 0.3 BPS asks for all three methods. In the Langkah with the old telling, results show only after everything has been sent.
- Every wrong text must be true for every way to get there. Every right path must really be right: test all of them.
- Everything that can be placed can be taken back. What lies on the stage can be dragged as well as tapped (0.1).
- A Langkah with sums gets the calculator of the shell (`howToCount`, D-48), only on the screen where something has to be worked out, and the story says where it is ("Pakai kalkulator di kanan atas").
- Figures are small and invented, with the names of Solok Selatan, and written the Indonesian way (`1.880`, `52,6`). No real person.
- Words: "kamu", short everyday sentences, one task per screen, no em dash, no "·", no labels above content. The title is the name of the material.

## Building
- Logic first, in `src/domain/learning/kelas-<k>-<l>.ts`, with tests that prove: the thoughtful way always passes, the careless ways of the card fail, the same answer on every screen does not finish the Langkah, a second try cannot reuse the first.
- The texts stand there too, as functions of the round, with the marks of `captionOf` (`caption.ts`): `^` brings in the next thing, `*word*` is a key word. A test keeps every beat under ten seconds (`kelas-0-2.test.ts`, first test), another one keeps the hints clear (`hint-rules.ts`).
- The screen in `src/components/langkah/langkah-<k>-<l>.tsx`, inside `IlaShell` with `moments`: `opening` (`id`, `beats`), `task` and `result` (`beats`, `after`). Start from `langkah-0-2.tsx`. A new `id` tells the story again, the same `id` does not. `feedback` still says right or wrong, for the sound and the count of mistakes. `primaryDisabled` leaves the button out. `instruction`, `onStage` and `feedback.term` belong to the old telling and go.
- The people, things, small papers and stamps of what is told: `ila/story-parts.tsx`. Something that comes in at a word: `Arrives` in `ila/moments.tsx`. Give all pictures to `usePicturesReady`.
- New pictures: `.verify-runs/aset-3d/README.md` (only on the machine of the owner). Show the owner the picture before it goes into the app.
- Delete what the old screens needed: functions, styles, pictures, tests, and what journeys look for.
- The title is the name of the material. Changing it touches `kelas-meta.ts` (the title is a key), `langkah-catalog.ts`, `seed-data.ts`, their tests and `kelas-page.mjs`.
- What the learner must keep in mind while working stands on the stage or in the heading, because the story is gone by then.
- Keyboard and screen reader: every object is a button with a name that says its state.

## Done means
1. A journey in `.claude/skills/verify-pintar-stat/journeys/` that takes the careless way first and then the thoughtful one, on desktop and mobile. Look at every screenshot yourself. Also the hint after three mistakes on every screen (`stuck` in `hints.mjs`), and every other journey that names a class or a text of the old screens: `grep -rl "l<kl>-" .claude/skills/verify-pintar-stat e2e` (`all-open.mjs` was forgotten with 0.1).
2. It fits: nothing wider than the page at 320 px, and hardly any scrolling at `390x664`; say how much is left. `LANGKAH=<k>-<l>` with `lazy-learner.mjs`: the random presser does not reach the summary. Run it three times, side by side.
3. Unit tests, `npm run type-check`, `npx eslint src e2e .claude`, `npm run lint:oxlint`.
4. The card in `docs/content/v3/`, `features/kelas-<k>.md`, the row in `TODO.md` (C-17) and `HANDOFF.md` say what is there now.
5. The owner has tried it. Until then it is a trial: say so, say that no real phone was used, and do not claim that people learn from it.

## Who does what
The idea and the texts are the hard part and are not delegated: the main session settles the card and the example with the owner. When a subagent is asked for a card, it is a draft: the main session checks every figure and cuts it down first. A subagent may build and test an approved card; give it the card, this skill and the paths, and use the model of the main session, at most three at a time, each with its own Langkah. The main session looks at the screenshots itself before the owner does.
