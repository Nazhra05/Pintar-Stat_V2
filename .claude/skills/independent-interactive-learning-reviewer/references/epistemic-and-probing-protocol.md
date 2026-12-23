# Epistemic Discipline and Probing Protocol

Use this protocol during Steps 1, 3, and 5 to ensure every finding is grounded in verifiable evidence, never hallucinated, and calibrated honestly to the level of access available.

## 1. Mandatory Epistemic Tagging

Attach exactly one epistemic tag to every substantive finding, claim, and score justification:

| Tag | Definition | Rule |
|---|---|---|
| `[Observed]` | Direct fact seen inside the live application, source code, content text, visual capture, or provided specification. | Cite a concrete anchor (screen/state/step, file path and line range, exact quoted text, or spec section). |
| `[Interpretation]` | Pedagogical, cognitive, or usability analysis inferred from direct observations. | Must explicitly reference the `[Observed]` fact(s) it builds upon. |
| `[Unverified Assumption]` | Statement about learner prior knowledge, real-world usage conditions, visual rendering not inspected, runtime behavior not executed, or long-term retention without empirical data. | Never present as fact; state how it could be verified later. |

### Tagging Examples (Domain-Agnostic)
- Good: `[Observed]` Step 2 presents 3 answer options and disables only the wrongly chosen option while keeping Next locked until the remaining option is clicked (state logic line 84-97). `[Interpretation]` A learner can pass through sequential elimination within 3 clicks without understanding why the right option holds.
- Good: `[Unverified Assumption]` Target novices are already comfortable reading tabular percentages without introductory framing.
- Bad: "Learners love this interactive flow and master the rule quickly." (Fabricated outcome with no observation or tag.)

## 2. Adaptive Evaluation Mode Matrix

Select the highest mode genuinely available for the review. Never pretend to operate in Mode A when you only have Mode B or Mode C access.

| Mode | Artifact / Access Type | Required Evidence Method | Mandatory Disclosed Limitations |
|---|---|---|---|
| **Mode A: Live Interactive Access** | Running app, interactive URL, live prototype, or browser tool enabling real inputs and visual inspection. | Execute the full **5-Probe Active Probing Suite** below across desktop and narrow/mobile viewports where applicable. | Real-learner long-term retention, transfer outside session, and domain-expert sign-off remain `[Unverified Assumption]` unless external learner data is provided. |
| **Mode B: Codebase / Prototype Inspection Only** | Source code, content data files, state machines, and stylesheets without live browser execution. | Audit state transitions, gating predicates, option randomization/order, retry/lockout rules, hint unlock conditions, exact copy, arithmetic consistency, data persistence, and feedback branches. | Live visual rendering, motion timing/comfort, touch/keyboard ergonomics, perceived pacing, and actual learner confusion are **not directly observed**. Score visual/ergonomic sub-aspects cautiously or use `N/A` when unprovable from code alone. |
| **Mode C: Storyboard / Spec / Visual Mockup Only** | Written specifications, flowcharts, wireframes, static screenshots, or conceptual descriptions. | Audit structural constructive alignment, intended mechanics, planned feedback/assessment robustness, cognitive sequencing, and internal consistency. | Runtime execution, real feedback responsiveness, exact UX friction, and learning outcomes cannot be verified. Evaluate **Designed Learning Potential** only; mark **Evidenced/Proven Learning Outcome** as `N/A` on every dimension except `0` where the spec deterministically mandates a fatally flawed/bypassable check or false mastery claim (never `1-3` from a static spec alone). |

## 3. Active Probing Suite (Mode A Live; Conceptual Trace in Mode B)

When performing **Mode A**, execute all 5 probes directly against the live artifact. When performing **Mode B**, perform the equivalent **static logic trace** through code/state paths and mark live runtime feel as unverified.

1. **Happy Path Trace:** Complete the experience cleanly from entry to final summary/completion. Record every required action, concept introduced, interaction type (navigational vs. cognitive), and exit condition.
2. **Misconception & Error Probe:** Deliberately submit plausible wrong answers, common domain errors, or incomplete inputs (never only absurd inputs). Record exactly what happens: generic message, diagnostic explanation, hint unlocking, visual consequence, or answer leakage.
3. **Brute-Force / Guessing Probe:** Attempt to finish the experience with minimal reading and zero reasoning:
   - Random clicking across options and hotspots.
   - Sequential elimination across multiple tries.
   - Exploiting UI cues (highlighted buttons, longer option length, fixed answer positions, forgiving drag snapping).
   - Skipping optional readings or interactive explorations.
   Report clearly whether a learner can achieve "completion" without understanding.
4. **Alternative Path & Edge-Case Probe:** Test non-linear behaviors where supported:
   - Navigating backward and forward (does state persist or reset unexpectedly?).
   - Resetting or replaying.
   - Submitting empty, extreme, or boundary values.
   - Triggering controls rapidly or out of expected sequence.
5. **Transfer Mental Check:** After completing the sequence, formulate one novel problem that strips away the original surface context or scaffolding. Assess honestly whether what was *actually practiced and tested* prepares a learner to solve that novel problem independently.

## 4. Separating Designed Learning Potential vs. Evidenced/Proven Learning Outcome

Do not blend "what the design *could* teach" with "what the artifact *proves* was learned." Report both separately:

- **Designed Learning Potential:** Estimates how well the structure, accuracy, scaffolding, cognitive demand, visuals, and alignment *could* enable learning for an engaged target learner. High potential is achievable in Modes A, B, and C.
- **Evidenced/Proven Learning Outcome:** Measures what is actually verified by:
  - Internal assessment rigor (e.g., open-ended/generative checks, game-resistant transfer probes, delayed retrieval items) observed in Modes A/B, AND
  - External empirical data (e.g., pre/post tests, delayed retention tests, authentic work transfer, think-aloud usability studies) when supplied.

### Outcome Confidence Calibration Table

| Available Outcome Evidence | Typical Confidence Level | Guidance for Outcome Score |
|---|---|---|
| Static storyboard/spec only (Mode C), no runtime or learner data | Low | Mark `N/A` for Proven Outcome across all dimensions, except `0` where the spec deterministically mandates a flawed/bypassable check or contradicts its own mastery claim (never `1-3`). |
| Code or live walkthrough (Mode B/A) with gameable/recognition-only checks, no learner data | Low to Moderate | Score Proven Outcome strictly lower than Potential to reflect bypassability and missing retention/transfer evidence. |
| Code or live walkthrough (Mode B/A) with strong, game-resistant application/transfer checks, no learner data | Moderate | Note that assessment *design* is rigorous, while real-learner mastery remains `[Unverified Assumption]` (cap at `3`, rarely `4` without empirical learner evidence). |
| Live artifact + credible empirical learner data (pre/post, delayed retention, transfer) | High | Score Proven Outcome directly from observed learner performance data. |

## 5. Handling Partial or Missing Context

If the artifact under review omits documentation of its target audience, curriculum standards, or institutional context:
- Do **not** invent missing context or pull assumptions from unrelated artifacts.
- Infer only the minimal implicit learning goals visible inside the reviewed material, explicitly label them `[Interpretation]`, and list any unclear assumptions (e.g., assumed reading level, baseline numeracy, real-world setting) under `[Unverified Assumption]`.
- Keep all criticism strictly grounded in internal consistency, universal learning-science principles, and directly observable content.
