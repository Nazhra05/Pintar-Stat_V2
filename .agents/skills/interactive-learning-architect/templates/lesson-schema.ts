/**
 * Zero-dependency strict TypeScript schema for adaptive interactive lessons.
 * Matches the locked-on-wrong dock flow, delayed "Kenapa?" explanation,
 * no-spoiler framing, and compact Concept Summary Card.
 */

/** Concept-fitted visual manipulable primitives. */
export type VisualPrimitiveType =
  | "card_sort"
  | "register_tally"
  | "dot_grid_simulation"
  | "live_decision_board"
  | "table_cell_detection"
  | "mini_table_picker"
  | "parameter_slider";

/** Explicit Finite State Machine states for a Commit-mode learning screen. */
export type ProblemCardState =
  | "IDLE"
  | "SELECTING"
  | "EVALUATING"
  | "WRONG_LOCKED"
  | "RIGHT_DONE"
  | "NEXT_STEP";

export const PROBLEM_CARD_TRANSITIONS: Readonly<
  Record<ProblemCardState, readonly ProblemCardState[]>
> = {
  IDLE: ["SELECTING"],
  SELECTING: ["SELECTING", "EVALUATING"],
  EVALUATING: ["WRONG_LOCKED", "RIGHT_DONE"],
  WRONG_LOCKED: ["SELECTING"],
  RIGHT_DONE: ["NEXT_STEP"],
  NEXT_STEP: [],
} as const;

export interface DockFeedbackView {
  /** Calm tones only: no red/rose error surfaces, no check/cross symbols. */
  readonly kind: "wrong" | "right" | "info";
  readonly label: string;
  /** True only when attempts >= 2 on wrong, or always on right. */
  readonly showWhy: boolean;
  /** Consequence in the data (never reveals the right answer when wrong). */
  readonly whyText?: string;
}

export interface ScreenRuntimeSnapshot<TInput = unknown> {
  readonly screenId: string;
  readonly state: ProblemCardState;
  readonly attempts: number;
  readonly whyOpen: boolean;
  readonly learnerInput: TInput;
}

export interface LessonScreen {
  readonly id: string;
  readonly role: "discover" | "interact" | "transfer";
  readonly mechanic: VisualPrimitiveType;
  readonly interactionMode: "open_discovery" | "commit";
  readonly prompt: string;
  readonly subprompt?: string;
  /** Must remain true prior to submission to avoid highlighting answers early. */
  readonly noSpoilers: true;
}

/** Compact editorial Concept Summary Card (max-width 560px, 3-5s scan). */
export interface ConceptSummaryCard {
  /** Exact official concept name from the curriculum module. */
  readonly conceptTitle: string;
  /** ID of the custom editorial ink-line inline SVG visual. */
  readonly visualModelId: string;
  /** One short plain-language habit sentence. */
  readonly ruleText: string;
  /** One concise sentence tying the learner's own action to the concept. */
  readonly conceptNote: string;
}

export interface MicroLesson {
  readonly id: string;
  readonly title: string;
  readonly officialConceptTitle: string;
  readonly atomicObjective: string;
  readonly estimatedMinutes: 2 | 3 | 4 | 5;
  readonly screens: readonly LessonScreen[];
  readonly summaryCard: ConceptSummaryCard;
}

export function canTransitionProblemCard(
  from: ProblemCardState,
  to: ProblemCardState
): boolean {
  return PROBLEM_CARD_TRANSITIONS[from].includes(to);
}

export function shouldShowWhyButton(
  state: ProblemCardState,
  attempts: number
): boolean {
  if (state === "RIGHT_DONE") return true;
  if (state === "WRONG_LOCKED") return attempts >= 2;
  return false;
}
