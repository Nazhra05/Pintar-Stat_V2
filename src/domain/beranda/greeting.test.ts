import { describe, expect, it } from "vitest";
import { greetingOf, greetingStateOf } from "@/domain/beranda/greeting";
import type { LearnerPath } from "@/domain/learning/learner-path";

const NOW = new Date("2026-12-18T05:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const step = (position: number, status: "done" | "current" | "upcoming") => ({
  position,
  name: `Langkah ${position}`,
  status,
});

const basePath: LearnerPath = {
  title: null,
  course: { position: 0, name: "Kelas 0", title: "Melek Data", steps: [step(1, "current")] },
  completedCourse: null,
  lastCompletedAt: null,
};

describe("greetingStateOf", () => {
  it("is new when nothing was completed", () => {
    expect(greetingStateOf(basePath, NOW)).toBe("new");
  });

  it("is in progress when the last completion was less than 7 days ago", () => {
    const path = { ...basePath, lastCompletedAt: new Date(NOW.getTime() - 6 * DAY) };
    expect(greetingStateOf(path, NOW)).toBe("progress");
  });

  it("is back after a while at exactly 7 days", () => {
    const path = { ...basePath, lastCompletedAt: new Date(NOW.getTime() - 7 * DAY) };
    expect(greetingStateOf(path, NOW)).toBe("return");
  });

  it("is finished when no Kelas is left and one is completed, even after a long break", () => {
    const path: LearnerPath = {
      title: "Melek Data",
      course: null,
      completedCourse: { position: 0, name: "Kelas 0", title: "Melek Data", steps: [step(1, "done")] },
      lastCompletedAt: new Date(NOW.getTime() - 30 * DAY),
    };
    expect(greetingStateOf(path, NOW)).toBe("finished");
  });
});

describe("greetingOf", () => {
  it("greets a new learner by first name", () => {
    expect(greetingOf("new", "Rina Putri", null).heading).toContain("Rina");
  });

  it("names the title when a Kelas is finished", () => {
    const text = greetingOf("finished", "Rina Putri", "Melek Data");
    expect(text.heading + text.body).toContain("Melek Data");
  });

  it("welcomes the learner back", () => {
    expect(greetingOf("return", "Rina Putri", null).heading).toMatch(/kembali/i);
  });
});
