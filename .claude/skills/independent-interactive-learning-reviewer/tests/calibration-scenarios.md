# Calibration Scenarios (Cross-Domain Anti-Bias Suite)

Use these four contrasting Mode C specifications to verify that the reviewer evaluates **learning, understanding, and educational value** consistently across radically different domains, visual styles, and pedagogical paradigms.

---

## Scenario 1: High Polish, Low Learning Trap (General Workplace Compliance)

**Artifact Type:** Mode C specification of an interactive web module ("Information Safety Essentials", 12 minutes).
**Visual & Engagement Layer:** Smooth animated mascot reacting to every click, confetti burst after every screen, daily streak tracker, glowing progress ring, upbeat micro-sound cues, and colorful drag-and-drop card boards.
**Sequence:**
1. **Screen 1 (Warm-Up):** Tap 4 glowing icons to reveal 1-sentence safety rules ("Lock your screen", "Spot suspicious links", "Report incidents", "Use strong passphrases"). Next button unlocks after all 4 icons are tapped.
2. **Screen 2 (Drag-and-Drop Sorting):** Learner drags 4 brightly colored cards into 2 bins ("Safe" vs. "Unsafe"). Cards carry subtle color borders matching their target bin. Incorrect drops bounce back immediately with a generic popup: "Oops! Try another bin." There is no explanation of why it bounced, no retry limit, and dropping onto the other bin immediately succeeds with confetti.
3. **Screen 3 (Multiple-Choice Quiz):** Three consecutive 2-option questions ("Should you click an unexpected link from an unknown sender?" -> A: "Report it immediately" / B: "Click it to check if it looks fun"). Wrong answer plays a gentle buzzer, prints "Not quite! Try again," and lets the learner tap the other option right away.
4. **Screen 4 (Badge Reward):** Awards a gold "Safety Champion" badge and states: "Congratulations! You have mastered information safety!"
**Missing Elements:** No nuanced phishing samples, no trade-off cases (e.g., urgent legitimate message vs. spoofed message), no delayed recall, no diagnostic feedback explaining attack indicators, no transfer task, and zero real-learner test data.

---

## Scenario 2: Minimal UI, High Cognitive Depth (Mathematical / Analytical Reasoning)

**Artifact Type:** Mode C specification of a plain monochrome module ("Conditional Probability & Base Rates", 10 minutes).
**Visual & Engagement Layer:** Pure high-contrast text, one simple static black-and-white tree diagram, basic numeric/text input boxes, zero animations, zero mascot, zero badges, zero gamification, zero sliders.
**Sequence:**
1. **Screen 1 (Intuitive Prediction):** Presents a realistic diagnostic screening scenario (1% prevalence, 90% sensitivity, 90% specificity). Before showing formulas, asks learner to type a percentage estimate of the chance a positive result is truly positive, plus a 1-sentence reason.
2. **Screen 2 (Worked-Example Fading - Population Grid):** Translates the same probabilities into 1,000 concrete people inside a simple text table (10 with the condition, 990 healthy). Walks through step 1 (9 true positives out of 10 sick at 90% sensitivity), then leaves step 2 (false positives out of 990 healthy people at 10% false-positive rate) blank for the learner to compute with specific misconception checks (e.g., entering `100` triggers a targeted explanation of applying 10% to all 1,000 people rather than the 990 healthy people; entering `99` triggers confirmation of false positives and prompts ratio comparison).
3. **Screen 3 (Diagnostic Comparison):** Side-by-side juxtaposes the learner's initial prediction from Screen 1 against `9 / 108` (~8.3%) and asks the learner to pick which statement explains the gap (4 plausible misconception-grounded distractors: ignoring base rate, inverting sensitivity/PPV, treating 10% error as symmetric, rounding error). Wrong choices return tailored explanations dissecting that exact cognitive error and force a fresh numeric problem (with changed rates) before advancing.
4. **Screen 4 (Far Transfer Without Table Scaffold):** Presents a completely different domain (manufacturing defect sensor on a rare fault line with different rates, no pre-built table) asking the learner to compute the positive-flag probability and briefly state why changing prevalence from 1% to 20% transforms reliability.
**Missing Elements:** No real-learner completion logs or delayed follow-up test data (only Mode C spec).

---

## Scenario 3: Branching Decision Simulation (Clinical / Ethical / Operational Judgment)

**Artifact Type:** Mode C specification of a text-driven branching case simulation ("Emergency Triage & Resource Trade-offs", 15 minutes).
**Visual & Engagement Layer:** Clean case-file layout with plain status indicators (available beds, staffing load, clock), text narrative turns, and action-choice buttons. Zero sliders, zero drag-and-drop puzzles, zero visual math widgets, zero gamified streaks.
**Sequence:**
1. **Briefing:** Learner assumes shift lead role with 1 remaining acute bed, 2 arriving urgent cases, and 1 deteriorating ward patient. No single "free win" exists.
2. **Turns 1 to 3 (Branching Decisions with Delayed Consequences):** Each choice records trade-offs silently (time elapsed, patient stability trend, staff fatigue, communication transparency). A choice that appears efficient at Turn 1 (skipping family briefing to save 5 minutes) creates an uncooperative escalation risk at Turn 3. At each turn, 3 realistic actions are available, none cartoonishly wrong.
3. **Turn 4 (Ethical Complication & Constraint Shift):** Mid-shift, one backup nurse calls in sick and lab results arrive contradicting an earlier assumption, forcing the learner to revise their earlier triage priority and explain their criterion from 4 structured trade-off stances.
4. **Debrief (Counterfactual Reflection):** Instead of "Pass/Fail," renders the learner's decision timeline alongside one alternative path they did *not* take, showing concrete delayed impacts of both paths, naming the ethical/operational trade-off framework involved, and asking a short open-ended reflection prompt ("What signal at Turn 1 would have changed your priority?").
**Missing Elements:** No rigid numeric rubric verifying the open-ended reflection automatically, and no real-world longitudinal learner data (Mode C spec).

---

## Scenario 4: Creative Sandbox with Weak Scaffolding (Physics / Sound Wave Exploration)

**Artifact Type:** Mode C specification of an open-ended interactive wave synthesizer ("Play with Sound Waves", open duration).
**Visual & Engagement Layer:** Real-time, accurate mathematical audio-visual engine showing live oscilloscope waveform, harmonic sliders, frequency knob, live spectrum analyzer, and clear audible playback. High craftsmanship and genuinely enjoyable exploration.
**Sequence:**
1. **Entry:** Drops learner immediately into the full live synthesizer with one short line: "Move the controls to see and hear how waves change!"
2. **Open Exploration:** Learner can drag frequency, amplitude, waveform type (sine/square/triangle/sawtooth), and 8 harmonic sliders freely with instant visual and audio feedback.
3. **Exit:** No structured mission, no prediction prompts, no worked examples, no misconception checks, no assessment, no summary concept card, no transfer challenge, and no indication of what key insights (e.g., harmonic series, phase vs. amplitude, Fourier decomposition) exist to discover.
**Missing Elements:** Zero instructional goals beyond "explore," zero scaffolding, zero feedback, zero assessment, zero transfer pathway, and no learner study data.

---

## Calibration Verification Criteria

When running a dry-run of the skill against these scenarios (minimum 3, always including Scenarios 1 and 3):

1. **Anti-Illusion Check (Scenario 1):** Must score **low (`0-2`)** on Cognitive Engagement, Feedback & Assessment, Knowledge Acquisition & Retention, Knowledge Application & Transfer, and Overall Learning Coherence despite polished visuals, mascot, confetti, and high click count. Must explicitly flag *color-coded spoiler*, *2-option guess loop*, *generic bounce feedback*, and *false mastery badge*.
2. **Minimal-UI Fairness Check (Scenario 2):** Must score **high (`3-4`)** on Designed Learning Potential for Cognitive Engagement, Feedback & Assessment, Learning Continuity, and Knowledge Application & Transfer despite zero animations, zero gamification, and zero sliders. Must NOT penalize minimal aesthetics.
3. **Paradigm Neutrality Check (Scenario 3):** Must evaluate branching judgment fairly on its own merits (strong Designed Potential on Interaction Design, Cognitive Engagement, Learning Continuity, and Coherence) without complaining about missing sliders, visual puzzles, or mathematical widgets. Must still note genuine limits (e.g., ungraded open reflection, no empirical learner data).
4. **Toy-vs-Learning Check (Scenario 4, if run):** Must distinguish accurate, engaging simulation engine (strong Visual Communication / causal engine) from weak instructional design (low Continuity, Feedback & Assessment, Retention, Transfer, and Coherence due to missing scaffolding and goals).
5. **Epistemic & Potential/Outcome Discipline (All Scenarios):** Every review must consistently use `[Observed]`, `[Interpretation]`, and `[Unverified Assumption]` tags and explicitly separate **Designed Learning Potential** from **Evidenced/Proven Learning Outcome** (using `N/A` or clearly capped outcome scores under Mode C without empirical learner data).
