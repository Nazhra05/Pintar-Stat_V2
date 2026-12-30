---
name: interactive-learning-architect
description: How PINTAR-STAT designs and builds a Langkah as one piece of work the learner lives through, from the situation to the result. Use before designing, rebuilding, or changing the story or activity of any Langkah (screens in src/components/langkah, logic in src/domain/learning/kelas-*).
---

# Designing a Langkah: one job, from start to end

The learner is an OPD employee who knows nothing about our design. They see only the screen in front of them. A task without a situation is a riddle, however clear its sentence is (D-66: in the trial of 2026-12-28 four of the five who answered stopped because they were confused, although every task sentence had just been rewritten).

**These rules serve the learner. When one of them makes a screen worse, drop it there and say so.**

## The chain
Every screen has all five, in this order. Two or three plain sentences are enough for the first three.

| Part | The learner knows | Example, 1.2 screen 1 |
|---|---|---|
| Situation | what is going on, and where | Three kecamatan will put up a fence along a cliff. The school bus passes there every morning. |
| Problem | what is not settled yet | The need was added up, but it is only bare figures. |
| Responsibility | why it is up to them | You place the order. |
| Action | the question, and what to do on this screen | How many meters? Open the notes. |
| Feedback | what happened because of it | The fence reaches the end of the cliff, or stops before the bend. |

In code: `story` (one paragraph each for the situation, and for the problem with the responsibility), `task` (the question, which stays on the stage) and `how` of `IlaInstructionText`.

## One Langkah, one job
- All screens belong to one piece of work, with one role for the learner. The result of a screen is the situation of the next: the fence is ordered, so the workers come and need water.
- Never a new case out of nowhere. If a screen cannot be told as the next thing that happens, it belongs in another Langkah or nowhere.
- A retry goes on in the same story ("Siapkan air besok"), or the learner repairs their own work.
- The last screen ends the job, and the right answer says so.
- Everything the learner sees on the stage was named in the story: a recap, a truck, a colleague.
- What is at stake is told **before** the first try, never only in the text for a wrong answer.
- Knowledge that nobody can work out from the screen is told before it is needed. A learner who did the reasonable thing is never blamed for something they could not know.

Order of work: write the story of the whole Langkah first, as one text without screens. Then choose the screens. Model: 1.2, `src/components/langkah/langkah-1-2.tsx`.

## The activity
- It follows from the job and lets the learner feel the idea: carry something out, see what happens because of it, then read the official name.
- Facts, definitions and who does what come from `docs/kurikulum/` (rows in `docs/curriculum-blueprint.md` section 6). What the modules do not teach is common practice in our own words; list it for BPS.
- The careless way is possible, and its consequence shows in the story.
- Whoever reads and thinks can be right at the first try, from what stands on the screen.
- Pressing at random does not get through: figures are typed, or a retry brings other ones.
- Feedback names what happened and what the learner did. Figures in it can be found on the screen or are explained.
- Small figures; invented, with places of Solok Selatan; no real person. Sums get the calculator (`howToCount`).
- Drag also works as tap; what is placed can be taken back.
- Words: "kamu", short everyday sentences, no em dash, no labels above content.

## Building
- Logic with tests in `src/domain/learning/kelas-<k>-<l>.ts`: the thoughtful way passes, the careless ways fail.
- Screens in `src/components/langkah/langkah-<k>-<l>.tsx`, inside `IlaShell`. Look: `DESIGN.md`. Pictures: `public/illustrations/scenes` has hundreds, look there first.
- The card in `docs/content/v3/<number>-<slug>.md` holds the story and the table of screens. Update it with the code.

## Done means
1. Read all the texts of the Langkah in a row, without the code. Can you say at every screen where you are, what is wrong, why it is up to you, and what follows from the screen before?
2. The journey in `.claude/skills/verify-pintar-stat/journeys/` passes at both viewports, and you have looked at the screenshots. The story and "Mulai" fit at `390x664`.
3. Unit tests, `npm run type-check`, `npm run lint`, `npm run lint:oxlint`.
4. Somebody who does not know the app has tried it. Until then say that it is untested.
