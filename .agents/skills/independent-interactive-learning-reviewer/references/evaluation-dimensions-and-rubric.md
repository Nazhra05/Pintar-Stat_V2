# Evaluation Dimensions and Rubric (11 Dimensions)

Use this rubric during Step 5 of the evaluation workflow. Score every dimension strictly from observable evidence, keeping the North Star Principle in view: evaluate learning, understanding, and educational value rather than interface polish or interaction volume.

## Universal Rating Scale (`0-4` + `N/A`)

| Score | Label | Operational Meaning |
|---|---|---|
| `0` | Critically Deficient / Counterproductive | Actively harms learning, introduces or reinforces misconceptions, enables trivial false mastery, or blocks comprehension. |
| `1` | Weak / Superficial | Minimal educational value; shallow interactions, major pedagogical or logical gaps, or mostly passive compliance. |
| `2` | Partially Effective / Mixed | Core learning elements exist and some value is plausible, but undermined by notable gaps in alignment, feedback, cognitive depth, load, or assessment validity. |
| `3` | Solid / Effective | Consistently supports meaningful understanding with strong internal evidence and only targeted/minor improvements needed. |
| `4` | Exemplary / High-Impact | Exceptionally aligned, demands genuine reasoning, resists shallow guessing, and demonstrably supports durable understanding and transfer. |
| `N/A` | Insufficient Evidence | Cannot be validly scored from the available artifact or access mode. Must explicitly explain what evidence is missing. Never guess a number. |

## Anti-Inflation Scoring Rules

1. **No polish bonus:** Smooth transitions, modern styling, expressive characters, audio effects, badges, streaks, or rich media earn zero points on learning dimensions unless they directly reduce extraneous load or deepen comprehension.
2. **No interactivity bonus:** Clicks, drags, toggles, or multi-step widgets earn credit only when they execute a meaningful cognitive operation tied to the learning goal.
3. **Completion != Mastery:** Reaching a final screen or unlocking a summary badge is never evidence of mastery, retention, or transfer.
4. **Cap unverified claims:** In Mode C (static spec only), mark **Evidenced/Proven Learning Outcome** as `N/A`, or `0` only where the spec deterministically guarantees failure or a bypassable mastery claim (never `1-3` from a spec alone). Never award `4` to **Evidenced/Proven Learning Outcome** without credible external learner performance data.
5. **Separate Potential vs. Outcome:** For every dimension, report TWO judgments:
   - **Designed Learning Potential (`0-4` / `N/A`):** What the structure, content, mechanics, and alignment make realistically possible for a motivated target learner.
   - **Evidenced/Proven Learning Outcome (`0-4` / `N/A`):** What is actually verified by game-resistant assessments, runtime probes, or real learner evidence inside the artifact. When no real learner outcome data exists, cap outcome judgment strictly to what the built-in checks actually prove (or mark `N/A` if nothing verifies real understanding).
6. **Minimum-link logic & no arbitrary double jeopardy:** Do not average away a fatal misconception or bypassable core assessment into a generous score. Score each root defect heavily in its **primary dimension** (e.g., visual spoiler -> Dim 6/Dim 4; arithmetic slip -> Dim 2; missing transfer -> Dim 8), cross-reference its cascading effect concisely in Dim 11 rather than inflating identical deductions across unrelated dimensions.

---

## Dimension 1: Learning Methodology & Mechanics

**Operational Definition:** Identifies the pedagogical approach(es) and core learning mechanics employed, and evaluates how appropriately they fit the nature of the content, target learning goals, and likely learner readiness without favoring any single paradigm.

**Core Diagnostic Questions:**
- What specific instructional method(s) and mechanics are actually in use (not merely claimed)?
- Do these mechanics match the type of knowledge targeted (declarative, procedural, conceptual, strategic/judgment, or spatial-visual)?
- Would a simpler or different mechanism teach the same concept more clearly, or is the current choice genuinely justified?

**Score Descriptors:**
- `0`: Method fundamentally contradicts the learning goal (e.g., pure memorization drill to teach ambiguous ethical judgment, or unguided guessing for foundational safety rules) and creates false competence.
- `1`: Mechanics feel bolted onto content ("decorative wrapper" or arbitrary gamification) with weak fit to the knowledge type.
- `2`: Approach is broadly reasonable for parts of the topic, but key sections rely on mismatched mechanics or fall back to passive exposition where active reasoning is needed.
- `3`: Methods and mechanics clearly suit the targeted knowledge type and learner progression across nearly all activities.
- `4`: Exemplary fit-for-purpose synthesis; mechanics emerge directly from the structure of the domain so manipulating or deciding *is* practicing the core skill.

**Red Flags / Anti-Patterns:** *Chocolate-covered broccoli* (arbitrary game mechanics masking dull drills), *single-mechanic lock-in* (forcing every concept into the same template regardless of fit), *unscaffolded discovery* for complex novices.

**Valid Evidence Examples:** Explicit mapping between concept structure and activity type; comparison of mechanics across sections; observation of whether a mechanism could be replaced by plain text with zero loss in understanding.

---

## Dimension 2: Contextual Understanding

**Operational Definition:** Evaluates accuracy, relevance, conceptual depth, internal consistency, validity of assumptions, and sufficiency of context/information needed to sustain learning.

**Core Diagnostic Questions:**
- Are domain facts, definitions, formulas, terms, and worked numbers internally consistent and accurate?
- Are underlying assumptions, illustrative data limits, or scope boundaries transparent to the learner?
- Does the learner receive enough contextual framing to understand *why* a problem matters without drowning in irrelevant prose?

**Score Descriptors:**
- `0`: Material teaches demonstrably false domain rules, pervasive factual errors, or contradictory principles that actively mislead learners.
- `1`: Context is thin, ambiguous, or disconnected from realistic use; unexplained jargon, missing definitions, or a **headline arithmetic/worked-example contradiction** (even if the conceptual goal is sound) undermines learner trust.
- `2`: Mostly accurate core facts, but weakened by minor inconsistencies, unclear scenario assumptions, abrupt concept jumps, or missing rationale behind rules.
- `3`: Accurate, internally consistent, adequately contextualized, and honest about illustrative examples or simplifying assumptions. (If evaluating a summarized Mode C spec that omits full factual details, score structural authenticity up to `3` only with an explicit `[Unverified Assumption]` noting domain-expert verification is pending; otherwise use `N/A`.)
- `4`: Deeply accurate and sharply contextualized; illuminates conceptual relationships, edge conditions, and real-world boundaries cleanly with zero extraneous fluff.

**Red Flags / Anti-Patterns:** Contradictory numbers between prompt and visual, leaking the correct answer via mismatched phrasing, unflagged fictional data presented as fact, jargon introduced before meaning.

**Valid Evidence Examples:** Verified arithmetic sums, cross-checked definitions across steps, explicit "illustrative data" markers, consistency between scenario narrative and scored answer key.

---

## Dimension 3: Interaction Design

**Operational Definition:** Evaluates interaction quality, learner agency, decision-making, exploration, manipulation, experimentation, and causal clarity between actions and consequences. Strictly separates **navigational/mechanical interaction** from **cognitive/meaningful interaction**.

**Core Diagnostic Questions:**
- What proportion of learner actions are purely navigational/mechanical versus genuinely cognitive/meaningful?
- Do learner actions produce immediate, transparent, causally linked state changes that reveal how the underlying system works?
- Can learners explore alternatives, compare states, or test hypotheses safely?

**Score Descriptors:**
- `0`: Interactions are broken, deceptive, unresponsive, or strictly linear click-throughs disguised as interactive tasks.
- `1`: Dominated by navigational/mechanical actions (clicking Next, flipping decorative tabs, placing items with only one obvious destination); very little meaningful agency.
- `2`: Mix of meaningful choices/manipulations and passive or formalistic clicks; causal feedback is sometimes opaque or overly constrained.
- `3`: Most interactions require deliberate decisions or manipulations with clear cause-and-effect consequences that illuminate the concept.
- `4`: High agency and tight action-consequence coupling; learners can test predictions, inspect edge cases, observe emergent behavior, and build intuition directly through manipulation or consequential choice.

**Red Flags / Anti-Patterns:** *Click-through compliance* (forced clicking of every card purely to enable Next), *pseudo-agency* (false choices that collapse to the same outcome without consequence), *drag-for-the-sake-of-dragging*.

**Valid Evidence Examples:** Inventory table counting navigational vs. cognitive actions per screen; state-transition logic showing whether different choices yield differentiated consequences; live probe of reset/undo/alternate paths.

---

## Dimension 4: Cognitive Engagement

**Operational Definition:** Analyzes the actual mental operations demanded of the learner (remembering, comprehending, comparing, predicting, diagnosing, reasoning, evaluating, creating), difficulty calibration, and balance of intrinsic, extraneous, and germane cognitive load.

**Core Diagnostic Questions:**
- What level of thinking is strictly required to succeed on each task (lowest sufficient mental path, not the author's intended path)?
- Is the difficulty appropriately calibrated to avoid both boredom (triviality) and frustration (unsupported leaps)?
- Where does cognitive effort go: building understanding (germane) or fighting clutter, vague wording, and awkward mechanics (extraneous)?

**Score Descriptors:**
- `0`: Zero genuine thinking required to pass (auto-advance, obvious giveaways, pure copying), or overwhelming extraneous load that completely blocks processing.
- `1`: Primarily low-level recognition, keyword spotting, or surface recall; distractors are implausible, making reasoning unnecessary.
- `2`: Some tasks demand comparison or reasoning, but overall depth is uneven or diluted by overly obvious cues, narrow binary choices, or unnecessary UI/copy friction.
- `3`: Consistently engages comprehension, comparison, prediction, or application with well-calibrated challenge and low extraneous load.
- `4`: Repeatedly demands higher-order reasoning (prediction before reveal, causal explanation, trade-off analysis, error diagnosis, synthesis) while keeping cognitive load focused squarely on germane learning.

**Red Flags / Anti-Patterns:** *Pre-highlight spoilers* (visual cues giving away the target before thinking), *reading comprehension masquerading as reasoning*, *forced busywork* inflating time without thinking.

**Valid Evidence Examples:** Analysis of distractor plausibility, prediction-before-reveal patterns, lowest-effort path required to unlock Next, volume of extraneous text/controls per screen.

---

## Dimension 5: Learning Continuity & Progression

**Operational Definition:** Evaluates coherence across the sequence of activities, escalation of complexity, prerequisite handling, reinforcement of prior concepts, meaningful repetition, and how each unit lays the foundation for the next.

**Core Diagnostic Questions:**
- Does each step build logically on concepts or skills established earlier, or do steps feel like isolated mini-apps?
- Are prerequisites introduced, checked, or scaffolded before being depended upon?
- Does difficulty escalate thoughtfully (e.g., familiar -> varied -> novel -> transfer), with meaningful retrieval or reuse rather than exact repetition?

**Score Descriptors:**
- `0`: Disjointed, circular, or inverted sequence; advanced tasks appear before foundational concepts with no bridge or scaffolding.
- `1`: Loose anthology of independent activities with minimal cross-step references, flat difficulty, or abrupt unbridged jumps.
- `2`: Generally logical ordering, but weak reinforcement of earlier concepts, uneven complexity curve, or missing bridges between units.
- `3`: Clear conceptual spine with intentional escalation, explicit connections to prior steps, and timely reinforcement or synthesis.
- `4`: Cohesive cumulative architecture where earlier discoveries and learner artifacts directly power later reasoning, spaced retrieval, and escalating mastery challenges.

**Red Flags / Anti-Patterns:** *Resetting to zero* every screen with no reference to earlier insight, *difficulty cliff*, *premature synthesis* without foundational practice, *redundant cloning* of identical task formats.

**Valid Evidence Examples:** Prerequisite dependency map; progression comparison of task complexity from early to late steps; checks for reused learner artifacts or recalled concepts.

---

## Dimension 6: Feedback & Assessment

**Operational Definition:** Evaluates feedback quality, error handling and misconception diagnosis, validity of checks/assessments, and resistance to guessing, blind trial-and-error, elimination gaming, or rote recall.

**Core Diagnostic Questions:**
- When a learner makes a plausible mistake, does feedback diagnose *why* their mental model misfired, or merely say "Wrong, try again"?
- Can a learner pass the assessment through random clicking, rapid retry spamming, process of elimination, or visual pattern clues?
- Does feedback preserve productive struggle (scaffolding hints progressively) instead of immediately revealing the answer?

**Score Descriptors:**
- `0`: Feedback is missing, misleading, punitive without guidance, or marks incorrect reasoning as correct; or the artifact asserts mastery through trivially bypassed checks (e.g., color-coded spoilers or 2-option guess loops with immediate retry and false mastery badge).
- `1`: Generic binary feedback ("Correct" / "Incorrect"), immediate answer reveal on first miss, or unguarded sequential elimination without diagnostic explanation or mastery-claim restraint.
- `2`: Some diagnostic feedback or meaningful debrief exists, but coverage is uneven, answers leak too easily, open-ended/reflective judgments lack stated rubric or self-check guidance, or multiple-choice gates remain partially brute-forceable.
- `3`: Timely (or intentionally delayed, in judgment simulations) calm, misconception-aware feedback or structured counterfactual debrief; assessments resist casual guessing through plausible distractors, locked/penalized error handling, or constructive inputs.
- `4`: Diagnostic, adaptive feedback targeted to specific misconceptions (or rigorous multi-path counterfactual debrief with reflection criteria for ambiguous judgment tasks); multi-modal or generative assessments reliably distinguish genuine understanding from guessing, rote recall, or luck.

**Red Flags / Anti-Patterns:** *Assessment gaming* (2-option guess loops, unlimited risk-free spamming), *generic praise/scold*, *answer leakage* via tone/length/order bias, *punitive UX* that discourages exploration.

**Valid Evidence Examples:** Exact feedback strings mapped to specific wrong options; state-machine trace of retry/lockout/hint unlocking; Brute-Force/Guessing Probe result; check for option-position or length bias.

---

## Dimension 7: Knowledge Acquisition & Retention

**Operational Definition:** Identifies the exact knowledge and skills learners are positioned to acquire, and evaluates whether the experience enables learners to genuinely comprehend, recall, explain in their own words, and retain those ideas beyond the session.

**Core Diagnostic Questions:**
- Can a reviewer state precisely what knowledge or skill a learner should possess after finishing (and verify that the experience actually teaches it)?
- Are learners ever asked to *retrieve*, *summarize*, or *restate* concepts rather than merely recognize them immediately after reading?
- Do summaries/takeaways distill durable mental models concisely rather than dumping dense text or vague slogans?

**Score Descriptors:**
- `0`: Unclear or contradictory learning target; learners leave without a coherent takeaway or with reinforced misconceptions.
- `1`: Exposure-only experience; learners passively view definitions or tap labels with minimal retrieval or consolidation opportunities.
- `2`: Core concepts are explained clearly and summarized, yet retention relies mainly on short-term recognition without active retrieval or elaboration.
- `3`: Targeted concepts are crisply distilled, practiced through active sense-making, and supported by concrete cues that aid recall and self-explanation.
- `4`: Combines strong conceptual encoding, active retrieval/self-explanation prompts, durable mental models, and evidence of delayed or cumulative retention support.

**Red Flags / Anti-Patterns:** *Illusion of competence* (fluent reading feels like learning), *recognition-only practice*, *wall-of-text summary*, *missing articulation step*.

**Valid Evidence Examples:** Inventory of targeted concepts vs. actually practiced concepts; presence or absence of self-explanation, recall-from-memory, or summary reconstruction tasks; clarity and brevity of final takeaway.

---

## Dimension 8: Knowledge Application & Transfer

**Operational Definition:** Evaluates whether the learning experience prepares learners to apply knowledge in unfamiliar situations, new problem variants, altered constraints, or authentic real-world contexts beyond the training sandbox.

**Core Diagnostic Questions:**
- Do late tasks shift surface context, domain example, or constraints (near/far transfer), or merely repeat the exact training scenario?
- Does the experience equip learners to know *when* and *why* to apply the rule, not only *how* inside one template?
- Can learners apply the skill without the scaffolding cues that were present during initial practice?

**Score Descriptors:**
- `0`: Zero application or transfer; purely abstract/isolated trivia or tasks whose rules break down outside the toy setup.
- `1`: Application stays strictly inside one scripted example with heavy scaffolding; no variation in context or constraints.
- `2`: Includes a surface-level variation or an intra-case constraint shift before debrief, without an un-scaffolded transfer problem in a fresh context after feedback/debrief.
- `3`: Deliberately removes scaffolds and shifts context, problem structure, or constraints in at least one fresh post-instruction task so learners must adapt the principle independently.
- `4`: Systematically builds from guided cases to unassisted near and far transfer across genuinely distinct contexts, requiring learners to justify why and how the principle applies (and evaluate trade-offs where the domain involves judgment).

**Red Flags / Anti-Patterns:** *Template overfitting* (learner memorizes UI pattern instead of transferable principle), *identical-surface "transfer" check*, *unrealistic toy constraints* with no bridge to real practice.

**Valid Evidence Examples:** Side-by-side comparison of training scenario surface vs. transfer task surface; presence of scaffold fading; whether learners generate an application decision or just recognize a label.

---

## Dimension 9: Educational Usefulness

**Operational Definition:** Evaluates real-world utility, clarity of purpose, alignment with genuine learner needs, and the **learning value relative to learner time and effort** (return on cognitive investment).

**Core Diagnostic Questions:**
- Is it immediately clear what valuable capability the learner gains and why it matters?
- Is every step worth the minutes and mental energy asked of the learner, or could large sections be cut without reducing learning?
- Does the artifact prioritize high-leverage concepts and common real-world errors over trivial details?

**Score Descriptors:**
- `0`: Wastes learner time; unclear purpose, trivial busywork, or teaches habits that fail in authentic situations.
- `1`: Marginal value; ratio of effort/friction/time to durable insight is poor (e.g., long setup for a single obvious takeaway).
- `2`: Useful topic and some practical insights, but bloated by redundant clicks, filler prompts, or uneven focus on high-leverage skills.
- `3`: Clear purpose, well-focused on genuinely valuable skills or common pitfalls; time and effort feel well invested.
- `4`: Exceptionally high learning ROI; tight pacing, zero filler, tackles real-world failure modes directly, and leaves learners with an immediately actionable mental model or tool.

**Red Flags / Anti-Patterns:** *Padding for length*, *low-value trivia*, *excessive friction before insight*, *unclear "so what?"*.

**Valid Evidence Examples:** Step-by-step value-vs-effort inventory; identification of redundant screens or steps; clarity of purpose statement and real-world relevance. In Mode C, treat claimed completion durations as `[Unverified Assumption]` until timed with real learners.

---

## Dimension 10: Visual Communication & Usability

**Operational Definition:** Evaluates how visuals, diagrams, animations, spatial layout, information hierarchy, navigation, and affordances **help or hinder comprehension**. Aesthetic taste alone is never scored.

**Core Diagnostic Questions:**
- Do visual representations clarify underlying relationships, structures, or causality more effectively than prose alone?
- Does hierarchy direct attention to the most pedagogically important information, free of clutter or distracting ornamentation?
- Are controls, states, and navigation (including back/retry/error states) unambiguous and low-friction so learners spend attention on learning rather than decoding the UI?

**Score Descriptors:**
- `0`: Visuals actively distort meaning (e.g., misleading scales, broken labels, illegible text), or usability failures block learners from completing core learning actions.
- `1`: Visuals are mostly decorative or cluttered, layout obscures key comparisons, or ambiguous affordances create frequent operational confusion.
- `2`: Generally usable and legible, with some helpful visuals mixed alongside decorative fillers, redundant readouts, cramped comparisons, or unclear state cues.
- `3`: Clean visual hierarchy and purposeful diagrams/animations that strengthen understanding; low-friction navigation and clear interactive affordances.
- `4`: Visuals serve as direct cognitive instruments (clear encodings, aligned spatial comparisons, purposeful motion showing transformation) with near-zero extraneous friction.

**Red Flags / Anti-Patterns:** *Aesthetic distraction* (flashy motion competing with reading), *misleading visual scaling*, *split-attention effect* (forcing learners to scroll or jump eyes far apart to compare linked items), *mystery-meat affordances*.

**Valid Evidence Examples:** Spatial layout and comparison structure; semantic role of diagrams/SVG/motion; clarity of interactive state transitions. When evaluating Mode B/C without rendered viewport screenshots, separate **Intended Visual Encoding** (note conceptual strengths/risks like visual spoilers or split-attention structure if specified) and mark **Rendered Usability & Ergonomics** as `N/A` (setting Dim 10 to `N/A` whenever no rendered UI or wireframe evidence exists).

---

## Dimension 11: Overall Learning Coherence

**Operational Definition:** Evaluates holistic *constructive alignment* across learning goals, domain content, chosen methodology, mechanics, interactions, feedback, assessment, visuals, and expected outcomes.

**Core Diagnostic Questions:**
- Do the goals, teaching activities, feedback, visual representations, and assessments all reinforce the exact same core mental model?
- Are there hidden contradictions (e.g., teaching nuance while scoring strictly binary trivia, or praising autonomy while locking learners into forced click sequences)?
- Does the whole experience cohere into a trustworthy, meaningful learning journey?

**Score Descriptors:**
- `0`: Fundamentally fragmented or self-contradictory; objectives, activities, and assessments target completely different things or undermine one another.
- `1`: Noticeable misalignment across multiple components; isolated strengths cannot overcome structural disconnects.
- `2`: Broadly pointed in the right direction, but weakened by one or more significant misalignments (e.g., good explanations paired with easily gamed assessments, or strong mechanics paired with weak transfer).
- `3`: Strong constructive alignment across goals, content, mechanics, feedback, and assessments with only minor seams.
- `4`: Tight, elegant coherence where every element amplifies the same learning objective and reinforces genuine mastery from entry through transfer.

**Red Flags / Anti-Patterns:** *Goal-assessment mismatch*, *tone-purpose clash*, *broken promise* (summary claims mastery of a skill never practiced).

**Valid Evidence Examples:** Alignment matrix linking stated objective -> teaching activity -> practice interaction -> feedback -> assessment/transfer check; synthesis of contradictions across Dimensions 1 to 10.
