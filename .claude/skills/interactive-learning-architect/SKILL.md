---
name: interactive-learning-architect
description: How PINTAR-STAT designs and builds a Langkah in which doing is the lesson. Use before designing, rebuilding, or changing the activity of any Langkah (screens in src/components/langkah, logic in src/domain/learning/kelas-*). Starts with a design card that the owner approves before any code.
---

# Designing a Langkah: doing is the lesson

The learner is a busy OPD employee who does not like to read. They must understand the material from **what they do and what happens because of it**. The name and the explanation come after that. Explanations stay, but the activity has to make sense to someone who skips them (D-47).

## Before you design
1. The material: its row in `docs/curriculum-blueprint.md` section 6 (what the agent can do afterwards, and the basis).
2. The basis: the section of `docs/kurikulum/` that the row names. Facts, definitions and who does what come from there, never from memory. "Desk practice" in the row means that the modules do not teach it: use the common meaning in your own words, say so on the card, and list it for BPS to confirm.
3. The benchmark: 0.3, `src/domain/learning/kelas-0-3.ts` and `src/components/langkah/langkah-0-3.tsx`. Drive `sensus-survei-kompromin.mjs` and look at the screenshots; for a card alone the newest ones in `.verify-runs/<run>/` will do.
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

Three to five screens. **Remove a screen** when one sentence could replace it, when it repeats the action of the screen before, or when its only action is opening cards to read them. Add one when it avoids monotony or shows whether the learner has understood.

## Why 0.3 works
| The learner | The careless way | What it shows |
|---|---|---|
| asks 10 of 40 houses, estimates all | asks houses in one corner: far off | a survei is not just asking some people |
| counts everybody, street by street | skips two closed houses: 5 people vanish | a sensus misses nobody, and takes 21 days |
| looks for an answer due this afternoon | walks to the houses: evening, no answer | Kompromin uses what the office already has |
| compares the complaint book with the nagari | trusts the book | Kompromin does not know who never came |
| answers new requests, all sent at once | guesses: sees each outcome, gets new requests | whether they can choose |

Take the way of thinking, **not the houses, the slider or the requests**. Another material needs another activity. To find it, ask what the learner would have to do with their hands to feel the difference:
- **Telling apart** (data or statistik): handle things in which the difference can be felt.
- **Cause and effect** (median, definisi): change one thing and watch a number move; predict before it moves.
- **Checking and repairing** (table, metadata): work in the table itself and live with what was overlooked.
- **Roles and flow** (walidata, ROMANTIK): send something along and get it back.

## What failed before
- **Tell first, then ask:** open three cards, read, then match. The learner clicks through (the first 0.3).
- **Try until it fits:** a card that only stays in the right place, or four options with a retry on the same question (8.4: the owner finished it without reading a word; `lazy-learner.mjs` does it too).
- **The question is the explanation:** a long prompt with cue words, and options of which one sounds responsible.
- **More text as a repair.** If the activity does not teach, change the activity.

## Rules for the activity
- **Clear before hard (D-65, `DESIGN.md`).** Failing is for the careless way and for a common misunderstanding, never for not knowing what the task is. Whoever reads and thinks can be right at the first try, from what stands on the stage. Mistakes become rarer from the first screen to the last; when the last one still fails often, the screens before it did not teach.
- The hint from the third mistake works out the case that just went wrong, with what the learner chose, then asks one question for the next case. When the retry keeps the case, it works out one part only.
- A wrong try brings a new situation or new figures, unless the learner repairs their own work. A puzzle that shows live whether it fits is "try until it fits": take the live display away, or use it only to explore.
- An estimate is right when the reasoning behind it is right: accept a range, and prove with a test that a careless guess rarely lands in it.
- Feedback says what happened, not which answer is right. Exception: when the last task is over and the next try brings new cases, show the right result beside theirs, so that they see the difference (0.2, owner 2026-12-24). The place it talks about gets a frame on the stage, except when that would give away what is still missing.
- In the last task, results show only after everything has been sent, and what was missed comes back with a new case.
- Every wrong text must be true for every way to get there. Every right path must really be right: test all of them.
- Everything that can be placed can be taken back. What lies on the stage can be dragged as well as tapped (0.1).
- A Langkah with sums gets the calculator of the shell (`howToCount`, D-48): behind its icon on every screen, with the formula only for who asks. No text or drawing says that something has to be worked out when noticing it is the lesson. A clock may add excitement, never a penalty (0.1).
- Figures are small and invented, with the names of Solok Selatan. No real person.
- Words: "kamu", short everyday sentences, one task per screen, no em dash, no "·", no labels above content. The title is the name of the material.

## Building
- Logic first, in `src/domain/learning/kelas-<k>-<l>.ts`, with tests that prove: the thoughtful way always passes, the careless ways of the card fail, the same answer on every screen does not finish the Langkah, a second try cannot reuse the first.
- The screen in `src/components/langkah/langkah-<k>-<l>.tsx`, inside `IlaShell` with `instruction`, `resultCard` and `feedback.term`. Look and behaviour of these: `DESIGN.md`. Do not rebuild them per Langkah. The stage uses the space; its drawings are simple isometric SVG.
- The title is the name of the material. Changing it touches `kelas-meta.ts` (the title is a key), `langkah-catalog.ts`, `seed-data.ts`, their tests and `kelas-page.mjs`.
- What the learner must keep in mind while working stands on the stage, because the instruction closes. Test it with a blind reading: somebody who sees only the screenshot after "Mulai" (`hints-random.mjs`, `<kl>-<at>-0`) says what to do, what decides, and whether the sentence gives the answer away.
- Keyboard and screen reader: every object is a button with a name that says its state.

## Done means
1. A journey in `.claude/skills/verify-pintar-stat/journeys/` that takes the careless way first and then the thoughtful one, on desktop and mobile. Look at every screenshot yourself.
2. `LANGKAH=<k>-<l>` with `lazy-learner.mjs`: the random presser does not reach the summary. Run it three times.
3. Unit tests, `npm run type-check`, `npm run lint`, `npm run lint:oxlint`.
4. The owner has tried it without reading. Until then it is a trial: say so, and do not claim that people learn from it.

## Who does what
The idea is the hard part and is not delegated: the main session settles the card with the owner. When a subagent is asked for a card, it is a draft: the main session checks every figure and cuts it down first. A subagent may build and test an approved card; give it the card, this skill and the paths, and use the model of the main session, at most three at a time, each with its own Langkah. The main session looks at the screenshots itself before the owner does.
