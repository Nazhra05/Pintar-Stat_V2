/**
 * Zero-dependency strict TypeScript schema for bias-free, adaptive lessons.
 * Supports an open mechanic catalog, dual evaluation physics
 * (direct_instant vs explicit_commit), and varied Concept Summary Cards.
 */

/** Starter mechanics (open catalog: extend with any concept-fitted mechanic name). */
export type StarterVisualPrimitive =
  | "card_sort"
  | "swipe_triage"
  | "live_tap_to_bar"
  | "register_tally"
  | "dot_grid_simulation"
  | "interactive_map"
  | "timeline_placement"
  | "chart_axis_stretcher"
  | "rule_toggle"
  | "handover_pipeline"
  | "live_decision_board"
  | "table_cell_detection"
  | "mini_table_picker"
  | "parameter_slider";

/** Open extensible mechanic identifier. */
export type VisualPrimitiveType = StarterVisualPrimitive | (string & {});

/**
 * Adaptive evaluation physics:
 * - open_discovery: any pick accepted, calm info reveal, no penalty
 * - direct_instant: drop/tap evaluates immediately (zero Periksa friction)
 * - explicit_commit: Periksa button + lock on wrong + Coba lagi
 */
export type InteractionMode =
  | "open_discovery"
  | "direct_instant"
  | "explicit_commit";

/** Explicit FSM states for explicit_commit screens. */
export type CommitScreenState =
  | "IDLE"
  | "SELECTING"
  | "EVALUATING"
  | "WRONG_LOCKED"
  | "RIGHT_DONE"
  | "NEXT_STEP";

export const COMMIT_SCREEN_TRANSITIONS: Readonly<
  Record<CommitScreenState, readonly CommitScreenState[]>
> = {
  IDLE: ["SELECTING"],
  SELECTING: ["SELECTING", "EVALUATING"],
  EVALUATING: ["WRONG_LOCKED", "RIGHT_DONE"],
  WRONG_LOCKED: ["SELECTING"],
  RIGHT_DONE: ["NEXT_STEP"],
  NEXT_STEP: [],
} as const;

/** Instant evaluation feedback state for direct_instant items. */
export interface DirectInstantItemResult {
  readonly itemId: string;
  readonly outcome: "snapped" | "glide_back";
  readonly itemMisses: number;
  readonly showWhy: boolean;
  readonly whyText?: string;
}

export interface DockFeedbackView {
  /** Calm tones only: no red/rose error surfaces, no check/cross symbols. */
  readonly kind: "wrong" | "right" | "info";
  readonly label: string;
  /** True when attempts >= 2 on wrong, or always on right. */
  readonly showWhy: boolean;
  /** Consequence in the data (never reveals the right answer when wrong). */
  readonly whyText?: string;
}

export interface LessonScreen {
  readonly id: string;
  readonly role: "discover" | "interact" | "transfer";
  readonly mechanic: VisualPrimitiveType;
  readonly interactionMode: InteractionMode;
  /** Naive-learner verified prompt: states whose perspective is judged if data is flawed. */
  readonly prompt: string;
  readonly subprompt?: string;
  /** Must remain true prior to submission to prevent visual/textual spoilers. */
  readonly noSpoilers: true;
}

/** Compact editorial Concept Summary Card (max-width 560px, 3-5s scan). */
export interface ConceptSummaryCard {
  /** Exact official concept name from docs/kurikulum/. */
  readonly conceptTitle: string;
  /** Bespoke visual composition ID (do not clone left -> arrow -> right across lessons). */
  readonly visualCompositionId: string;
  /** One short plain-language habit sentence. */
  readonly ruleText: string;
  /** One concise sentence tying the learner's own action to the concept. */
  readonly conceptNote: string;
}

export interface MicroLesson {
  readonly id: string;
  readonly title: string;
  readonly officialConceptTitle: string;
  /** Verified anchor path in docs/kurikulum/. */
  readonly sourceAnchor: string;
  readonly atomicObjective: string;
  readonly estimatedMinutes: 2 | 3 | 4 | 5;
  readonly screens: readonly LessonScreen[];
  readonly summaryCard: ConceptSummaryCard;
}

export function canTransitionCommitScreen(
  from: CommitScreenState,
  to: CommitScreenState
): boolean {
  return COMMIT_SCREEN_TRANSITIONS[from].includes(to);
}

export function shouldShowWhyForCommit(
  state: CommitScreenState,
  attempts: number
): boolean {
  if (state === "RIGHT_DONE") return true;
  if (state === "WRONG_LOCKED") return attempts >= 2;
  return false;
}

export function shouldShowWhyForDirectInstant(
  outcome: "snapped" | "glide_back",
  itemMisses: number
): boolean {
  if (outcome === "snapped") return true;
  return itemMisses >= 2;
}
