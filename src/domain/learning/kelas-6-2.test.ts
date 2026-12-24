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

  it("shows where the chosen kind leads on a wrong sort, without naming the right one", () => {
    for (const q of SORT_QUESTIONS) {
      for (const kind of METADATA_KINDS.filter((k) => k.id !== q.correctKind)) {
        const miss = evaluateSortAttempt(q.id, kind.id, 0);
        expect(miss).toMatchObject({ isCorrect: false, misses: 1, showWhy: false });
        expect(miss.label.length).toBeGreaterThan("Belum tepat. ".length);
        expect(miss.label.toLowerCase()).not.toContain(q.correctKind);
      }
      expect(evaluateSortAttempt(q.id, q.correctKind, 1)).toMatchObject({
        label: "Tepat!",
        showWhy: true,
        whyText: q.whyRight,
      });
    }
  });

  it("asks the questions without the words that name a kind, with one confusable pair", () => {
    const entryNames = /rumus|interpretasi|tipe data|validasi|kalimat pertanyaan|tujuan pelaksanaan|metadata|indikator|variabel/i;
    for (const q of SORT_QUESTIONS) expect(q.text).not.toMatch(entryNames);
    expect(S3_CASE.prompt).not.toMatch(entryNames);
    expect(SORT_QUESTIONS.find((q) => q.id === "q-jumlah")!.correctKind).toBe("variabel");
    expect(SORT_QUESTIONS.find((q) => q.id === "q-bagi")!.correctKind).toBe("indikator");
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

  it("shows the consequence of a wrong choice at once, and the reason only when right", () => {
    for (const selected of ["variabel", "kegiatan"] as const) {
      expect(evaluateCommitChoice(S3_CASE, selected, 0)).toMatchObject({
        isCorrect: false,
        attempts: 1,
        label: `Belum tepat. ${S3_CASE.whyWrongByOption[selected]}`,
        showWhy: false,
        primaryAction: "retry",
      });
    }
    expect(evaluateCommitChoice(S3_CASE, "indikator", 1)).toMatchObject({
      isCorrect: true,
      attempts: 2,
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
