import { describe, expect, it } from "vitest";
import {
  HANDOVER_STOPS,
  MATCHER_DUTIES,
  MATCHER_ROLES,
  RETURN_LOOP_QUESTION,
  TOTAL_STEPS,
  TRANSFER_QUESTION,
  createInitialMatcherState,
  createInitialQuizState,
  evaluateDutyMatch,
  evaluateQuizAnswer,
  isHandoverComplete,
  isMatcherComplete,
  markStopVisited,
  retryQuizQuestion,
  selectQuizOption,
} from "./kelas-4-1";

describe("kelas-4-1 domain model", () => {
  it("defines 4 interactive steps and complete handover data", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(HANDOVER_STOPS.map((stop) => stop.id)).toEqual([
      "produsen",
      "walidata",
      "pembina",
      "portal",
    ]);
    for (const stop of HANDOVER_STOPS) {
      expect(stop.title.length).toBeGreaterThan(0);
      expect(stop.actor.length).toBeGreaterThan(0);
      expect(stop.action.length).toBeGreaterThan(0);
    }
  });

  it("tracks handover stops until all 4 are explored", () => {
    let visited: readonly string[] = [];
    expect(isHandoverComplete(visited)).toBe(false);

    visited = markStopVisited(visited, "produsen");
    visited = markStopVisited(visited, "produsen");
    expect(visited).toHaveLength(1);
    expect(isHandoverComplete(visited)).toBe(false);

    visited = markStopVisited(visited, "walidata");
    visited = markStopVisited(visited, "pembina");
    expect(isHandoverComplete(visited)).toBe(false);

    visited = markStopVisited(visited, "portal");
    expect(isHandoverComplete(visited)).toBe(true);
  });

  it("defines 3 roles and 6 duties grounded in SDI rules", () => {
    expect(MATCHER_ROLES.map((role) => role.id)).toEqual([
      "produsen",
      "walidata",
      "pembina",
    ]);
    expect(MATCHER_DUTIES).toHaveLength(6);

    const byRole = MATCHER_ROLES.map(
      (role) => MATCHER_DUTIES.filter((duty) => duty.roleId === role.id).length
    );
    expect(byRole).toEqual([2, 2, 2]);
  });

  it("matches duties immediately and reveals Kenapa? after the 2nd miss on a duty", () => {
    let state = createInitialMatcherState();
    const duty = MATCHER_DUTIES.find((item) => item.roleId === "pembina");
    expect(duty).toBeDefined();
    if (!duty) return;

    const firstMiss = evaluateDutyMatch(state, duty.id, "walidata");
    expect(firstMiss.outcome).toBe("missed");
    expect(firstMiss.showWhy).toBe(false);
    expect(firstMiss.state.missCounts[duty.id]).toBe(1);
    expect(firstMiss.state.matched[duty.id]).toBeUndefined();
    expect(firstMiss.state.selectedDutyId).toBeNull();

    const secondMiss = evaluateDutyMatch(firstMiss.state, duty.id, "produsen");
    expect(secondMiss.outcome).toBe("missed");
    expect(secondMiss.showWhy).toBe(true);
    expect(secondMiss.state.missCounts[duty.id]).toBe(2);
    expect(secondMiss.state.matched[duty.id]).toBeUndefined();

    const hit = evaluateDutyMatch(secondMiss.state, duty.id, duty.roleId);
    expect(hit.outcome).toBe("matched");
    expect(hit.state.matched[duty.id]).toBe(duty.roleId);
    expect(isMatcherComplete(hit.state.matched)).toBe(false);

    state = hit.state;
    for (const item of MATCHER_DUTIES) {
      if (state.matched[item.id]) continue;
      state = evaluateDutyMatch(state, item.id, item.roleId).state;
    }
    expect(isMatcherComplete(state.matched)).toBe(true);
  });

  it("locks on wrong answer in explicit commit quiz, unlocks on retry, and reveals Kenapa? at attempt #2", () => {
    let state = createInitialQuizState();
    expect(RETURN_LOOP_QUESTION.correctOptionId).toBe("kembalikan-opd");
    expect(RETURN_LOOP_QUESTION.options).toHaveLength(3);

    state = selectQuizOption(state, "terbit-sementara");
    expect(state.selectedOptionId).toBe("terbit-sementara");

    const firstCheck = evaluateQuizAnswer(state, RETURN_LOOP_QUESTION);
    expect(firstCheck.status).toBe("wrong");
    expect(firstCheck.attempts).toBe(1);
    expect(firstCheck.showWhy).toBe(false);

    const retried = retryQuizQuestion(firstCheck);
    expect(retried.status).toBe("idle");
    expect(retried.selectedOptionId).toBeNull();
    expect(retried.attempts).toBe(1);

    const secondSelect = selectQuizOption(retried, "walidata-tebak");
    const secondCheck = evaluateQuizAnswer(secondSelect, RETURN_LOOP_QUESTION);
    expect(secondCheck.status).toBe("wrong");
    expect(secondCheck.attempts).toBe(2);
    expect(secondCheck.showWhy).toBe(true);

    const finalTry = selectQuizOption(retryQuizQuestion(secondCheck), "kembalikan-opd");
    const solved = evaluateQuizAnswer(finalTry, RETURN_LOOP_QUESTION);
    expect(solved.status).toBe("right");
    expect(solved.attempts).toBe(3);
    expect(solved.showWhy).toBe(true);
  });

  it("ignores option changes while locked on wrong or right verdict", () => {
    const initial = selectQuizOption(createInitialQuizState(), "ganti-diam");
    const wrong = evaluateQuizAnswer(initial, TRANSFER_QUESTION);
    expect(wrong.status).toBe("wrong");

    const ignored = selectQuizOption(wrong, "masukan-pembina");
    expect(ignored.selectedOptionId).toBe("ganti-diam");

    const solved = evaluateQuizAnswer(
      selectQuizOption(retryQuizQuestion(wrong), TRANSFER_QUESTION.correctOptionId),
      TRANSFER_QUESTION
    );
    expect(solved.status).toBe("right");
    expect(solved.selectedOptionId).toBe("masukan-pembina");

    const ignoredAfterRight = selectQuizOption(solved, "tunggu-portal");
    expect(ignoredAfterRight.selectedOptionId).toBe("masukan-pembina");
  });

  it("validates transfer question correct answer", () => {
    expect(TRANSFER_QUESTION.correctOptionId).toBe("masukan-pembina");
    const rightOption = TRANSFER_QUESTION.options.find(
      (opt) => opt.id === TRANSFER_QUESTION.correctOptionId
    );
    expect(rightOption?.label).toContain("Pembina Data");
  });
});
