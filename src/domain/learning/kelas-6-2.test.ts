import { describe, expect, it } from "vitest";
import {
  ANATOMY_LAYERS,
  INTERPRETATION_PARTS,
  LESSON_SUMMARY,
  METADATA_KINDS,
  S3_CASE,
  SORT_QUESTIONS,
  TOTAL_STEPS,
  countPlacedInSlot,
  evaluateCommitChoice,
  evaluateSortAttempt,
  findMisleadingParts,
  getNextUnplacedQuestionId,
  hasInspectedAllLayers,
  isSortComplete,
  type MetadataKind,
} from "./kelas-6-2";

describe("kelas-6-2 domain data", () => {
  it("defines 4 interactive steps and the 3 official metadata types", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(METADATA_KINDS.map((k) => k.id)).toEqual(["kegiatan", "variabel", "indikator"]);
    expect(ANATOMY_LAYERS).toHaveLength(3);
    expect(ANATOMY_LAYERS.map((l) => l.kind)).toEqual(["kegiatan", "variabel", "indikator"]);
  });

  it("provides 6 balanced OPD sort questions (2 per slot) in interleaved order", () => {
    expect(SORT_QUESTIONS).toHaveLength(6);

    const counts: Record<MetadataKind, number> = {
      kegiatan: 0,
      variabel: 0,
      indikator: 0,
    };
    for (const q of SORT_QUESTIONS) {
      counts[q.correctKind] += 1;
    }
    expect(counts).toEqual({ kegiatan: 2, variabel: 2, indikator: 2 });

    // No two consecutive items target the same slot
    for (let i = 1; i < SORT_QUESTIONS.length; i += 1) {
      expect(SORT_QUESTIONS[i].correctKind).not.toBe(SORT_QUESTIONS[i - 1].correctKind);
    }

    // Wrong explanations must not spoil the answer label
    for (const q of SORT_QUESTIONS) {
      const targetLabel = METADATA_KINDS.find((k) => k.id === q.correctKind)!.label.toLowerCase();
      expect(q.whyWrong.toLowerCase()).not.toContain(targetLabel);
    }
  });

  it("keeps the S3 correct option deterministic and non-index-0", () => {
    const s3Index = S3_CASE.options.findIndex((o) => o.id === S3_CASE.correctKind);
    expect(S3_CASE.correctKind).toBe("indikator");
    expect(s3Index).toBeGreaterThan(0);

    // Every wrong option has a non-spoiling explanation
    const targetLabel = METADATA_KINDS.find((k) => k.id === S3_CASE.correctKind)!.label.toLowerCase();
    for (const option of S3_CASE.options) {
      if (option.id === S3_CASE.correctKind) continue;
      const why = S3_CASE.whyWrongByOption[option.id];
      expect(why).toBeTruthy();
      expect(why!.toLowerCase()).not.toContain(targetLabel);
    }
  });

  it("exposes exact summary card copy without forbidden middle dots or badges", () => {
    expect(LESSON_SUMMARY.conceptTitle).toBe("Tiga Jenis Metadata Statistik");
    expect(LESSON_SUMMARY.ruleText).toBe(
      "Metadata kegiatan menjelaskan penyelenggaraan, metadata variabel menjelaskan kolom data, dan metadata indikator menjelaskan cara membaca serta rumus angka ringkasan."
    );
    expect(LESSON_SUMMARY.conceptNote).not.toContain("·");
    expect(LESSON_SUMMARY.ruleText).not.toContain("·");
  });
});

describe("kelas-6-2 pure evaluators", () => {
  it("unlocks layer inspection only after all 3 unique layers are opened", () => {
    expect(hasInspectedAllLayers([])).toBe(false);
    expect(hasInspectedAllLayers(["kegiatan", "kegiatan"])).toBe(false);
    expect(hasInspectedAllLayers(["kegiatan", "variabel"])).toBe(false);
    expect(hasInspectedAllLayers(["kegiatan", "variabel", "indikator"])).toBe(true);
  });

  it("evaluates direct_instant sort attempts with Kenapa unlocked on 2nd miss", () => {
    const q = SORT_QUESTIONS[0];
    const wrongSlot: MetadataKind = q.correctKind === "kegiatan" ? "variabel" : "kegiatan";

    const firstMiss = evaluateSortAttempt(q.id, wrongSlot, 0);
    expect(firstMiss.isCorrect).toBe(false);
    expect(firstMiss.misses).toBe(1);
    expect(firstMiss.label).toBe("Belum tepat.");
    expect(firstMiss.showWhy).toBe(false);

    const secondMiss = evaluateSortAttempt(q.id, wrongSlot, firstMiss.misses);
    expect(secondMiss.isCorrect).toBe(false);
    expect(secondMiss.misses).toBe(2);
    expect(secondMiss.label).toBe("Belum tepat.");
    expect(secondMiss.showWhy).toBe(true);
    expect(secondMiss.whyText).toBe(q.whyWrong);

    const hit = evaluateSortAttempt(q.id, q.correctKind, secondMiss.misses);
    expect(hit.isCorrect).toBe(true);
    expect(hit.label).toBe("Tepat!");
    expect(hit.showWhy).toBe(true);
    expect(hit.whyText).toBe(q.whyRight);
  });

  it("tracks slot counts, completion, and next unplaced question deterministically", () => {
    const partial: Partial<Record<string, MetadataKind>> = {
      [SORT_QUESTIONS[0].id]: SORT_QUESTIONS[0].correctKind,
      [SORT_QUESTIONS[1].id]: SORT_QUESTIONS[1].correctKind,
    };
    expect(countPlacedInSlot(partial, SORT_QUESTIONS[0].correctKind)).toBe(1);
    expect(isSortComplete(partial)).toBe(false);
    expect(getNextUnplacedQuestionId(partial)).toBe(SORT_QUESTIONS[2].id);

    const allPlaced: Record<string, MetadataKind> = {};
    for (const q of SORT_QUESTIONS) {
      allPlaced[q.id] = q.correctKind;
    }
    expect(countPlacedInSlot(allPlaced, "kegiatan")).toBe(2);
    expect(countPlacedInSlot(allPlaced, "variabel")).toBe(2);
    expect(countPlacedInSlot(allPlaced, "indikator")).toBe(2);
    expect(isSortComplete(allPlaced)).toBe(true);
    expect(getNextUnplacedQuestionId(allPlaced)).toBeNull();
  });

  it("evaluates explicit_commit attempts locking on wrong and unlocking Kenapa on attempt 2+", () => {
    const wrong1 = evaluateCommitChoice(S3_CASE, "variabel", 0);
    expect(wrong1).toMatchObject({
      isCorrect: false,
      attempts: 1,
      label: "Belum tepat.",
      showWhy: false,
      primaryAction: "retry",
    });

    const wrong2 = evaluateCommitChoice(S3_CASE, "kegiatan", wrong1.attempts);
    expect(wrong2).toMatchObject({
      isCorrect: false,
      attempts: 2,
      label: "Belum tepat.",
      showWhy: true,
      whyText: S3_CASE.whyWrongByOption.kegiatan,
      primaryAction: "retry",
    });

    const right = evaluateCommitChoice(S3_CASE, "indikator", wrong2.attempts);
    expect(right).toMatchObject({
      isCorrect: true,
      attempts: 3,
      label: "Tepat!",
      showWhy: true,
      whyText: S3_CASE.whyRight,
      primaryAction: "continue",
    });
  });

  it("rejects unknown question ids gracefully", () => {
    expect(() => evaluateSortAttempt("unknown-id", "kegiatan", 0)).toThrow(
      /Unknown sort question/
    );
  });
});

describe("findMisleadingParts (S4 interpretation)", () => {
  const right = { arti: "per-anak", perubahan: "bagian", batasan: "wilayah" };

  it("accepts only the sentence that reads the number correctly in every part", () => {
    expect(findMisleadingParts(right)).toEqual([]);
    for (const part of INTERPRETATION_PARTS) {
      expect(part.options.filter((option) => option.whyWrong === undefined)).toHaveLength(1);
    }
  });

  it("names every misleading part, so the right ones can stay", () => {
    const wrong = findMisleadingParts({ ...right, arti: "per-penduduk", batasan: "merata" });
    expect(wrong.map((part) => part.id)).toEqual(["arti", "batasan"]);
  });
});
