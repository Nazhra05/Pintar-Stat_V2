import { describe, expect, it } from "vitest";
import { DEFAULT_DATAKU } from "./dataku-store";
import { judgeChoice, recordSelfCheck, type ChoiceQuestion } from "./kelas-7-choice";
import { S2_QUESTION as q71, SELF_CHECK as check71 } from "./kelas-7-1";
import {
  S2_QUESTION as q72a,
  S3_QUESTION as q72b,
  SELF_CHECK as check72,
} from "./kelas-7-2";
import {
  S2_QUESTION as q73a,
  S4_QUESTION as q73b,
  SELF_CHECK as check73,
} from "./kelas-7-3";
import {
  S2_QUESTION as q74a,
  S4_QUESTION as q74b,
  SELF_CHECK as check74,
} from "./kelas-7-4";

const QUESTIONS: readonly ChoiceQuestion[] = [q71, q72a, q72b, q73a, q73b, q74a, q74b];
const CHECKS = [check71, check72, check73, check74];

describe("kelas 7 choice questions", () => {
  it("gives each wrong option its own consequence and the full reason only when right", () => {
    for (const question of QUESTIONS) {
      const right = judgeChoice(question, question.correctId);
      expect(right).toEqual({ isCorrect: true, whyText: question.rightWhy });
      for (const option of question.options.filter((o) => o.id !== question.correctId)) {
        const wrong = judgeChoice(question, option.id);
        expect(wrong.isCorrect).toBe(false);
        expect(wrong.whyText).toBe(option.whyWrong);
        expect(wrong.whyText).not.toBe("");
      }
    }
  });

  it("does not keep the right option at one place or make it always the longest", () => {
    const places = QUESTIONS.map((q) => q.options.findIndex((o) => o.id === q.correctId));
    expect(new Set(places).size).toBeGreaterThanOrEqual(3);
    expect(places).toContain(0);
    const longest = QUESTIONS.filter((q) => {
      const right = q.options.find((o) => o.id === q.correctId)!.label.length;
      return q.options.every((o) => o.id === q.correctId || o.label.length < right);
    });
    expect(longest.length).toBeLessThanOrEqual(2);
  });
});

describe("question about the learner's own file", () => {
  it("marks each check only when the learner says the file passes", () => {
    expect(CHECKS.map((check) => check.flag)).toEqual([
      "akurasiChecked",
      "kelengkapanChecked",
      "kerahasiaanChecked",
      "formatTerbukaChecked",
    ]);
    for (const check of CHECKS) {
      const passing = check.options.filter((o) => o.passes);
      expect(passing).toHaveLength(1);
      const yes = recordSelfCheck(DEFAULT_DATAKU, check, passing[0]!.id);
      expect(yes.qualityCheck).toEqual({ ...DEFAULT_DATAKU.qualityCheck, [check.flag]: true });
      for (const option of check.options.filter((o) => !o.passes)) {
        expect(recordSelfCheck(yes, check, option.id).qualityCheck[check.flag]).toBe(false);
      }
    }
  });
});
