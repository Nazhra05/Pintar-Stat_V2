import { describe, expect, it } from "vitest";
import {
  FINAL_PACKAGE_QUESTION,
  PRIORITY_DATA_QUESTION,
  RETURN_FLOW_QUESTION,
  RETURN_NOTES,
  SUMMARY_CONCEPT_TITLE,
  SUMMARY_RULE_TEXT,
  TOTAL_STEPS,
  areAllNotesResolved,
  countResolvedNotes,
  evaluateCommitChoice,
  evaluateReturnNoteChoice,
  nextCommitWrongState,
  nextNoteMissState,
  packageStatusLabel,
} from "./kelas-8-1";

describe("kelas-8-1 domain", () => {
  it("defines a 4-screen arc with 3 Walidata return notes", () => {
    expect(TOTAL_STEPS).toBe(4);
    expect(RETURN_NOTES).toHaveLength(3);
    for (const note of RETURN_NOTES) {
      expect(note.options).toHaveLength(2);
      expect(note.options.filter((opt) => opt.id === note.correctOptionId)).toHaveLength(1);
    }
    // Ensure compliant options are not all positioned at index 0.
    const correctIndices = RETURN_NOTES.map((note) =>
      note.options.findIndex((opt) => opt.id === note.correctOptionId)
    );
    expect(correctIndices.some((idx) => idx !== 0)).toBe(true);
  });

  it("evaluates S1 return-note choices directly without spoiling on first miss", () => {
    const pdfNote = RETURN_NOTES[0];
    const wrongOpt = pdfNote.options.find((opt) => opt.id !== pdfNote.correctOptionId);
    const rightOpt = pdfNote.options.find((opt) => opt.id === pdfNote.correctOptionId);
    expect(wrongOpt).toBeDefined();
    expect(rightOpt).toBeDefined();

    const wrongResult = evaluateReturnNoteChoice(pdfNote.id, wrongOpt!.id);
    expect(wrongResult.isCorrect).toBe(false);

    const rightResult = evaluateReturnNoteChoice(pdfNote.id, rightOpt!.id);
    expect(rightResult.isCorrect).toBe(true);

    expect(evaluateReturnNoteChoice("tidak-ada", "x").isCorrect).toBe(false);

    // Delayed Kenapa? unlocks only on 2nd miss for the same note.
    expect(nextNoteMissState(0)).toEqual({ misses: 1, showWhy: false });
    expect(nextNoteMissState(1)).toEqual({ misses: 2, showWhy: true });
    expect(nextNoteMissState(2)).toEqual({ misses: 3, showWhy: true });
  });

  it("tracks resolved note progress and handover status labels", () => {
    expect(countResolvedNotes({})).toBe(0);
    expect(areAllNotesResolved({})).toBe(false);
    expect(packageStatusLabel(0, 3)).toBe("Perlu perbaikan (0/3)");

    const partial = { [RETURN_NOTES[0].id]: true, [RETURN_NOTES[1].id]: true };
    expect(countResolvedNotes(partial)).toBe(2);
    expect(areAllNotesResolved(partial)).toBe(false);
    expect(packageStatusLabel(2, 3)).toBe("Perlu perbaikan (2/3)");

    const allDone = {
      [RETURN_NOTES[0].id]: true,
      [RETURN_NOTES[1].id]: true,
      [RETURN_NOTES[2].id]: true,
    };
    expect(countResolvedNotes(allDone)).toBe(3);
    expect(areAllNotesResolved(allDone)).toBe(true);
    expect(packageStatusLabel(3, 3)).toBe("Siap kirim ulang (3/3)");
    expect(packageStatusLabel(3, 3, true)).toBe("Siap diserahkan ke Walidata");
  });

  it("uses deterministic non-index-0 correct answers for explicit_commit questions", () => {
    const questions = [RETURN_FLOW_QUESTION, PRIORITY_DATA_QUESTION, FINAL_PACKAGE_QUESTION];
    for (const q of questions) {
      expect(q.options.length).toBeGreaterThanOrEqual(4);
      const correctIdx = q.options.findIndex((opt) => opt.id === q.correctOptionId);
      expect(correctIdx).toBeGreaterThan(0);

      expect(evaluateCommitChoice(q, null)).toBe(false);
      expect(evaluateCommitChoice(q, q.correctOptionId)).toBe(true);
      const decoy = q.options.find((opt) => opt.id !== q.correctOptionId);
      expect(evaluateCommitChoice(q, decoy!.id)).toBe(false);
    }
  });

  it("locks explicit_commit choices on wrong and reveals Kenapa? only from attempt #2", () => {
    expect(nextCommitWrongState(0)).toEqual({ attempts: 1, locked: true, showWhy: false });
    expect(nextCommitWrongState(1)).toEqual({ attempts: 2, locked: true, showWhy: true });
    expect(nextCommitWrongState(3)).toEqual({ attempts: 4, locked: true, showWhy: true });
  });

  it("keeps official module wording on summary constants without middots or checkmarks", () => {
    expect(SUMMARY_CONCEPT_TITLE).toBe("Pemeriksaan Walidata");
    expect(SUMMARY_RULE_TEXT).toBe(
      "Data yang dikirim Produsen Data wajib disertai Standar Data dan metadata; Walidata memeriksa kesesuaian prinsip SDI dan mengembalikannya bila perlu diperbaiki."
    );
    expect(SUMMARY_RULE_TEXT).not.toContain("·");
    expect(SUMMARY_RULE_TEXT).not.toContain("✓");
    expect(SUMMARY_RULE_TEXT).not.toContain("✕");
  });
});
