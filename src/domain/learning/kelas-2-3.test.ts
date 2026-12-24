import { describe, expect, it } from "vitest";
import { shuffled } from "./practice-queue";
import {
  BALANCED_PUSKESMAS_DATA,
  OUTLIER_SLIDER_BASE,
  OUTLIER_SLIDER_INITIAL,
  OUTLIER_SLIDER_MAX,
  OUTLIER_SLIDER_MIN,
  OUTLIER_UNLOCK_THRESHOLD,
  ROAD_REPAIR_DAYS,
  SCREEN_CHOICES,
  SKEWED_STALLS_DATA,
  TOTAL_STEPS,
  clampFifthIncome,
  computeMean,
  computeMedian,
  computeSliderStats,
  createInitialChoiceState,
  evaluateChoice,
  evaluateMedianAnswer,
  getChoiceWrongHint,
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

  it("unlocks outlier state past 15 and unlatches when returned to 4", () => {
    expect(OUTLIER_UNLOCK_THRESHOLD).toBe(15);
    expect(hasUnlockedOutlierSlider(4)).toBe(false);
    expect(hasUnlockedOutlierSlider(15)).toBe(false);
    expect(hasUnlockedOutlierSlider(16)).toBe(true);
    expect(hasUnlockedOutlierSlider(40)).toBe(true);
    expect(hasUnlockedOutlierSlider(4)).toBe(false);
  });
});

describe("kelas-2-3 scenarios, spoilers, and shuffling", () => {
  it("defines 4 interactive screens total with consistent datasets", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(computeMedian(SKEWED_STALLS_DATA.values)).toBe(2);
    expect(computeMean(SKEWED_STALLS_DATA.values)).toBeCloseTo(11.6, 5);

    expect(computeMean(BALANCED_PUSKESMAS_DATA.values)).toBe(25);
    expect(computeMedian(BALANCED_PUSKESMAS_DATA.values)).toBe(25);

    expect(computeMedian(ROAD_REPAIR_DAYS)).toBe(6);
    expect(computeMean(ROAD_REPAIR_DAYS)).toBeCloseTo(13.4, 5);
  });

  it("restores 3 plausible options per choice screen without verbal echoes, strawmen, or answer spoilers", () => {
    expect(SCREEN_CHOICES.stalls.options).toHaveLength(3);
    expect(SCREEN_CHOICES.puskesmas.options).toHaveLength(3);

    expect(SCREEN_CHOICES.stalls.correctId).toBe("median");
    expect(SCREEN_CHOICES.puskesmas.correctId).toBe("yes");

    // S3 must not echo "ekstrem" between prompt and answer or include strawman "selalu menyesatkan"
    expect(SCREEN_CHOICES.puskesmas.prompt.toLowerCase()).not.toContain("ekstrem");
    for (const opt of SCREEN_CHOICES.puskesmas.options) {
      expect(opt.label.toLowerCase()).not.toContain("ekstrem");
      expect(opt.label.toLowerCase()).not.toContain("selalu menyesatkan");
    }

    // Shuffling moves correctId off index 0
    for (const cfg of [SCREEN_CHOICES.stalls, SCREEN_CHOICES.puskesmas]) {
      const reordered = shuffled(cfg.options, () => 0.1);
      expect(reordered[0].id).not.toBe(cfg.correctId);
    }
  });
});

describe("kelas-2-3 explicit_commit state machine", () => {
  it("locks on wrong attempt 1 and shows distractor-specific why immediately", () => {
    let state = createInitialChoiceState();
    state = selectChoiceOption(state, "mean");
    expect(state.selectedId).toBe("mean");

    state = evaluateChoice(state, "stalls");
    expect(state.status).toBe("wrong_locked");
    expect(state.attempts).toBe(1);
    expect(state.showWhy).toBe(true);

    const meanHint = getChoiceWrongHint("stalls", "mean");
    const totalHint = getChoiceWrongHint("stalls", "total");
    expect(meanHint).not.toBe(totalHint);
    expect(meanHint).toContain("50 juta");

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
    const unchanged = selectChoiceOption(state, "no-not-identical");
    expect(unchanged.selectedId).toBe("yes");
  });

  it("ignores evaluateChoice when nothing is selected", () => {
    const idle = createInitialChoiceState();
    expect(evaluateChoice(idle, "stalls")).toEqual(idle);
  });
});

describe("kelas-2-3 median the learner works out", () => {
  it("gives an unordered list", () => {
    expect([...ROAD_REPAIR_DAYS]).not.toEqual([...ROAD_REPAIR_DAYS].sort((a, b) => a - b));
  });

  it("accepts the median and names the list-not-in-order and mean slips", () => {
    expect(evaluateMedianAnswer("6")?.correct).toBe(true);
    expect(evaluateMedianAnswer("4")?.whyText).toContain("diurutkan");
    expect(evaluateMedianAnswer("13,4")?.whyText).toContain("rata-ratanya");
    expect(evaluateMedianAnswer("45")?.correct).toBe(false);
    expect(evaluateMedianAnswer("")).toBeNull();
  });
});
