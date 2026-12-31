/**
 * Physics-based motion tokens calibrated to a 120-350ms interactive learning
 * budget. Animates only GPU-composited properties (transform, opacity, clip-path).
 */

export interface SpringTransitionToken {
  readonly type: "spring";
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
}

export interface TweenTransitionToken {
  readonly type: "tween";
  readonly duration: number;
  readonly ease: readonly [number, number, number, number];
}

export type MotionTransitionToken = SpringTransitionToken | TweenTransitionToken;

export const MOTION_TOKENS = {
  springSnappy: {
    type: "spring",
    stiffness: 420,
    damping: 32,
    mass: 0.8,
  } satisfies SpringTransitionToken,

  springLayout: {
    type: "spring",
    stiffness: 320,
    damping: 30,
    mass: 1,
  } satisfies SpringTransitionToken,

  springCelebration: {
    type: "spring",
    stiffness: 280,
    damping: 20,
    mass: 0.9,
  } satisfies SpringTransitionToken,

  reducedMotionFade: {
    type: "tween",
    duration: 0.15,
    ease: [0.25, 0.1, 0.25, 1],
  } satisfies TweenTransitionToken,
} as const;

export type MotionPresetName =
  | "springSnappy"
  | "springLayout"
  | "springCelebration";

export function resolveMotionTransition(
  preset: MotionPresetName,
  prefersReducedMotion: boolean
): MotionTransitionToken {
  if (prefersReducedMotion) {
    return MOTION_TOKENS.reducedMotionFade;
  }
  return MOTION_TOKENS[preset];
}
