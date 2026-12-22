import { describe, expect, it } from "vitest";
import {
  BALANCED_PUSKESMAS_DATA,
  OUTLIER_SLIDER_BASE,
  OUTLIER_SLIDER_INITIAL,
  OUTLIER_SLIDER_MAX,
  OUTLIER_SLIDER_MIN,
  OUTLIER_UNLOCK_THRESHOLD,
  ROAD_REPAIR_DATA,
  SCREEN_CHOICES,
  SKEWED_STALLS_DATA,
  TOTAL_STEPS,
  clampFifthIncome,
  computeMean,
  computeMedian,
  computeSliderStats,
  createInitialChoiceState,
  evaluateChoice,
  hasUnlockedOutlierSlider,
  resetChoiceForRetry,
  selectChoiceOption,
} from "./kelas-2-3";

describe("kelas-2-3 statistics helpers", () => {
  it("computes arithmetic mean accurately", () => {
    expect(computeMean([2, 3, 3, 4, 4])).toBeCloseTo(3.2, 5);
    expect(computeMean([2, 3, 3, 4, 40])).toBeCloseTo(10.4, 5);
    expect(computeMean([22, 24, 25, 26, 28])).toBe(25);
    expect(computeMean([4, 5, 5, 6, 45])).toBe(13);
    expect(computeMean([])).toBe(0);
  });

  it("computes median without mutating input", () => {
    const unsorted = [45, 5, 4, 6, 5];
    expect(computeMedian(unsorted)).toBe(5);
    expect(unsorted).toEqual([45, 5, 4, 6, 5]);
    expect(computeMedian([2, 3, 3, 4, 40])).toBe(3);
    expect(computeMedian([10, 20, 30, 40])).toBe(25);
    expect(computeMedian([])).toBe(0);
  });

  it("clamps fifth household income to slider bounds", () => {
    expect(clampFifthIncome(1)).toBe(OUTLIER_SLIDER_MIN);
    expect(clampFifthIncome(40)).toBe(OUTLIER_SLIDER_MAX);
    expect(clampFifthIncome(99)).toBe(OUTLIER_SLIDER_MAX);
    expect(clampFifthIncome(18.6)).toBe(19);
    expect(clampFifthIncome(Number.NaN)).toBe(OUTLIER_SLIDER_INITIAL);
  });

  it("keeps median steady at 3 while mean chases the 5th dot", () => {
    const initial = computeSliderStats(OUTLIER_SLIDER_INITIAL);
    expect(initial.values).toEqual([...OUTLIER_SLIDER_BASE, 4]);
    expect(initial.median).toBe(3);
    expect(initial.mean).toBeCloseTo(3.2, 5);

    const dragged = computeSliderStats(30);
    expect(dragged.median).toBe(3);
    expect(dragged.mean).toBeCloseTo(8.4, 5);
    expect(dragged.gap).toBeCloseTo(5.4, 5);
  });

  it("unlocks the slider only once dragged past 15", () => {
    expect(OUTLIER_UNLOCK_THRESHOLD).toBe(15);
    expect(hasUnlockedOutlierSlider(4)).toBe(false);
    expect(hasUnlockedOutlierSlider(15)).toBe(false);
    expect(hasUnlockedOutlierSlider(16)).toBe(true);
    expect(hasUnlockedOutlierSlider(40)).toBe(true);
  });
});

describe("kelas-2-3 scenarios and numbers", () => {
  it("defines 5 screens total with consistent datasets", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(computeMedian(SKEWED_STALLS_DATA.values)).toBe(2);
    expect(computeMean(SKEWED_STALLS_DATA.values)).toBeCloseTo(11.6, 5);

    expect(computeMean(BALANCED_PUSKESMAS_DATA.values)).toBe(25);
    expect(computeMedian(BALANCED_PUSKESMAS_DATA.values)).toBe(25);

    expect(computeMedian(ROAD_REPAIR_DATA.values)).toBe(5);
    expect(computeMean(ROAD_REPAIR_DATA.values)).toBe(13);
  });

  it("defines the expected correct answer key per explicit_commit screen", () => {
    expect(SCREEN_CHOICES.stalls.correctId).toBe("median");
    expect(SCREEN_CHOICES.puskesmas.correctId).toBe("yes");
    expect(SCREEN_CHOICES.road.correctId).toBe("median");
  });
});

describe("kelas-2-3 explicit_commit state machine", () => {
  it("locks on wrong attempt 1 without showing why, unlocks why on attempt 2+", () => {
    let state = createInitialChoiceState();
    state = selectChoiceOption(state, "mean");
    expect(state.selectedId).toBe("mean");

    state = evaluateChoice(state, "stalls");
    expect(state.status).toBe("wrong_locked");
    expect(state.attempts).toBe(1);
    expect(state.showWhy).toBe(false);

    // Selection is ignored while locked.
    const ignored = selectChoiceOption(state, "median");
    expect(ignored.selectedId).toBe("mean");

    state = resetChoiceForRetry(state);
    expect(state.status).toBe("idle");
    expect(state.selectedId).toBeNull();
    expect(state.attempts).toBe(1);

    state = selectChoiceOption(state, "total");
    state = evaluateChoice(state, "stalls");
    expect(state.status).toBe("wrong_locked");
    expect(state.attempts).toBe(2);
    expect(state.showWhy).toBe(true);
  });

  it("marks correct answers as right with explanation unlocked", () => {
    let state = createInitialChoiceState();
    state = selectChoiceOption(state, "yes");
    state = evaluateChoice(state, "puskesmas");
    expect(state.status).toBe("right");
    expect(state.showWhy).toBe(true);

    // Selecting again after right answer does not change state.
    const unchanged = selectChoiceOption(state, "no");
    expect(unchanged.selectedId).toBe("yes");
  });

  it("ignores evaluateChoice when nothing is selected", () => {
    const idle = createInitialChoiceState();
    expect(evaluateChoice(idle, "road")).toEqual(idle);
  });
});
