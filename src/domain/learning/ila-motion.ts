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

export interface StaggerTransitionToken {
  readonly staggerChildren: number;
  readonly delayChildren: number;
}

export interface ErrorShakeMotionToken {
  readonly keyframesX: readonly number[];
  readonly duration: number;
  readonly ease: "easeInOut";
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

  fastEase: {
    type: "tween",
    duration: 0.18,
    ease: [0.22, 1, 0.36, 1],
  } satisfies TweenTransitionToken,

  staggerChildren: {
    staggerChildren: 0.045,
    delayChildren: 0.02,
  } satisfies StaggerTransitionToken,

  errorShake: {
    keyframesX: [0, -6, 6, -4, 4, 0],
    duration: 0.28,
    ease: "easeInOut",
  } satisfies ErrorShakeMotionToken,

  reducedMotionFade: {
    type: "tween",
    duration: 0.15,
    ease: [0.25, 0.1, 0.25, 1],
  } satisfies TweenTransitionToken,
} as const;

export type MotionPresetName =
  | "springSnappy"
  | "springLayout"
  | "springCelebration"
  | "fastEase";

export function resolveMotionTransition(
  preset: MotionPresetName,
  prefersReducedMotion: boolean
): MotionTransitionToken {
  if (prefersReducedMotion) {
    return MOTION_TOKENS.reducedMotionFade;
  }
  return MOTION_TOKENS[preset];
}

export function resolveErrorFeedbackAnimation(prefersReducedMotion: boolean): {
  readonly x: number[];
  readonly opacity: number[];
  readonly duration: number;
} {
  if (prefersReducedMotion) {
    return {
      x: [0],
      opacity: [0.6, 1],
      duration: MOTION_TOKENS.reducedMotionFade.duration,
    };
  }
  return {
    x: [...MOTION_TOKENS.errorShake.keyframesX],
    opacity: [1],
    duration: MOTION_TOKENS.errorShake.duration,
  };
}
