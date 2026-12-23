/**
 * Zero-dependency physics-based motion tokens calibrated to a 120-350ms
 * interactive learning budget. Compatible with Motion (motion/react) and
 * Web Animations API wrappers without coupling to a specific package.
 *
 * Performance rule: animate only GPU-composited properties
 * (transform, opacity, clip-path).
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
  /** Direct manipulation settle: buttons, toggles, active rings (~140-200ms). */
  springSnappy: {
    type: "spring",
    stiffness: 420,
    damping: 32,
    mass: 0.8,
  } satisfies SpringTransitionToken,

  /** Shared-element morphs, sorting bars, inline explanation panels (~220-300ms). */
  springLayout: {
    type: "spring",
    stiffness: 320,
    damping: 30,
    mass: 1,
  } satisfies SpringTransitionToken,

  /** Concept Summary Card reveal (~280-350ms). */
  springCelebration: {
    type: "spring",
    stiffness: 280,
    damping: 20,
    mass: 0.9,
  } satisfies SpringTransitionToken,

  /** Crisp non-spring utility ease for opacity/staging dims (180ms). */
  fastEase: {
    type: "tween",
    duration: 0.18,
    ease: [0.22, 1, 0.36, 1],
  } satisfies TweenTransitionToken,

  /** Follow-through stagger for sibling choice cards or chart columns (45ms). */
  staggerChildren: {
    staggerChildren: 0.045,
    delayChildren: 0.02,
  } satisfies StaggerTransitionToken,

  /** Gentle diagnostic head-shake on wrong commit (280ms, non-alarming). */
  errorShake: {
    keyframesX: [0, -6, 6, -4, 4, 0],
    duration: 0.28,
    ease: "easeInOut",
  } satisfies ErrorShakeMotionToken,

  /** Mandatory reduced-motion fallback: crisp 150ms opacity fade, zero travel. */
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

/**
 * Returns the requested spring/tween preset or degrades safely to a 150ms fade
 * when the learner has enabled prefers-reduced-motion.
 */
export function resolveMotionTransition(
  preset: MotionPresetName,
  prefersReducedMotion: boolean
): MotionTransitionToken {
  if (prefersReducedMotion) {
    return MOTION_TOKENS.reducedMotionFade;
  }
  return MOTION_TOKENS[preset];
}

/**
 * Returns horizontal shake keyframes when motion is allowed, or a stationary
 * opacity-only fallback when prefers-reduced-motion is active.
 */
export function resolveErrorFeedbackAnimation(prefersReducedMotion: boolean): {
  readonly x: readonly number[];
  readonly opacity: readonly number[];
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
    x: MOTION_TOKENS.errorShake.keyframesX,
    opacity: [1],
    duration: MOTION_TOKENS.errorShake.duration,
  };
}
