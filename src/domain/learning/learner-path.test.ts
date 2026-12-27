import { describe, expect, it } from "vitest";
import { buildCourseOverview, buildLearnerPath, isStepOpen, stepAfter } from "@/domain/learning/learner-path";

const course0 = {
  position: 0,
  name: "Kelas Nol",
  title: "Pengolah Data",
  steps: [
    { id: "a", position: 1, name: "Satu" },
    { id: "b", position: 2, name: "Dua" },
    { id: "c", position: 3, name: "Tiga" },
  ],
};
const course1 = {
  position: 1,
  name: "Kelas Satu",
  title: "Pengelola Data",
  steps: [
    { id: "d", position: 1, name: "Empat" },
    { id: "e", position: 2, name: "Lima" },
  ],
};

const day1 = new Date("2026-11-01T03:00:00Z");
const day2 = new Date("2026-11-02T03:00:00Z");

describe("buildLearnerPath", () => {
  it("zero progress: first step of the first course is current, no title", () => {
    const path = buildLearnerPath([course1, course0], []);
    expect(path.title).toBeNull();
    expect(path.lastCompletedAt).toBeNull();
    expect(path.course?.position).toBe(0);
    expect(path.course?.steps.map((s) => s.status)).toEqual(["current", "upcoming", "upcoming"]);
  });

  it("middle of the course: done, current, upcoming", () => {
    const path = buildLearnerPath([course0], [
      { stepId: "a", completedAt: day1 },
      { stepId: "b", completedAt: day2 },
    ]);
    expect(path.title).toBeNull();
    expect(path.course?.steps.map((s) => s.status)).toEqual(["done", "done", "current"]);
    expect(path.lastCompletedAt).toEqual(day2);
  });

  it("course done with no next course: title set, course null, completedCourse preserved for replay", () => {
    const path = buildLearnerPath([course0], [
      { stepId: "a", completedAt: day1 },
      { stepId: "b", completedAt: day1 },
      { stepId: "c", completedAt: day2 },
    ]);
    expect(path.title).toBe("Pengolah Data");
    expect(path.course).toBeNull();
    expect(path.completedCourse?.position).toBe(0);
    expect(path.completedCourse?.steps.map((s) => s.status)).toEqual(["done", "done", "done"]);
    expect(path.lastCompletedAt).toEqual(day2);
  });

  it("first course done: title of the first, path of the second", () => {
    const path = buildLearnerPath([course0, course1], [
      { stepId: "a", completedAt: day1 },
      { stepId: "b", completedAt: day1 },
      { stepId: "c", completedAt: day1 },
    ]);
    expect(path.title).toBe("Pengolah Data");
    expect(path.course?.name).toBe("Kelas Satu");
    expect(path.course?.steps.map((s) => s.status)).toEqual(["current", "upcoming"]);
  });

  it("two courses finished at the same moment: title of the higher one", () => {
    const path = buildLearnerPath([course1, course0], [
      { stepId: "a", completedAt: day1 },
      { stepId: "b", completedAt: day1 },
      { stepId: "c", completedAt: day1 },
      { stepId: "d", completedAt: day1 },
      { stepId: "e", completedAt: day1 },
    ]);
    expect(path.title).toBe("Pengelola Data");
    expect(path.course).toBeNull();
  });

  it("two courses done: title of the one that was finished last, not of the higher one", () => {
    const path = buildLearnerPath([course0, course1], [
      { stepId: "a", completedAt: day1 },
      { stepId: "d", completedAt: day1 },
      { stepId: "e", completedAt: day1 },
      { stepId: "b", completedAt: day1 },
      { stepId: "c", completedAt: day2 },
    ]);
    expect(path.title).toBe("Pengolah Data");
  });
});

describe("buildCourseOverview and isStepOpen", () => {
  it("knows when a Kelas was finished: with its last Langkah, whatever the order, and not before", () => {
    const [d, e] = [{ stepId: "d", completedAt: day2 }, { stepId: "e", completedAt: day1 }];
    const finishedAt = (done: typeof d[]) => buildCourseOverview([course0, course1], done).map((c) => c.finishedAt);
    expect(finishedAt([])).toEqual([null, null]);
    expect(finishedAt([d])).toEqual([null, null]);
    expect(finishedAt([d, e])).toEqual([null, day2]);
  });

  it("marks every step across courses as done, current or upcoming", () => {
    const overview = buildCourseOverview([course1, course0], [{ stepId: "a", completedAt: day1 }]);
    expect(overview.map((c) => c.position)).toEqual([0, 1]);
    expect(overview[0].steps.map((s) => s.status)).toEqual(["done", "current", "upcoming"]);
    expect(overview[1].steps.map((s) => s.status)).toEqual(["current", "upcoming"]);
  });

  it("opens done and current steps only", () => {
    const completions = [{ stepId: "a", completedAt: day1 }];
    const courses = [course0, course1];
    expect(isStepOpen(courses, completions, 0, 1)).toBe(true);
    expect(isStepOpen(courses, completions, 0, 2)).toBe(true);
    expect(isStepOpen(courses, completions, 0, 3)).toBe(false);
    expect(isStepOpen(courses, completions, 1, 2)).toBe(false);
    expect(isStepOpen(courses, completions, 9, 1)).toBe(false);
  });
});

describe("the first Langkah opens every Kelas (FR-02, D-56)", () => {
  const kelas = (position: number, ids: string[]) => ({
    position,
    name: `Kelas ${position}`,
    title: `Gelar ${position}`,
    steps: ids.map((id, i) => ({ id, position: i + 1, name: id })),
  });
  const path = [
    kelas(0, ["0.1", "0.2"]),
    kelas(1, ["1.1", "1.2"]),
    kelas(2, ["2.1"]),
    kelas(4, ["4.1", "4.2"]),
  ];
  const completed = (ids: string[]) => ids.map((stepId) => ({ stepId, completedAt: day1 }));
  const open = (doneIds: string[]) =>
    path.flatMap((c) =>
      c.steps.filter((s) => isStepOpen(path, completed(doneIds), c.position, s.position)).map((s) => s.id),
    );

  it("opens only the first Langkah of Kelas 0 to a new agent", () => {
    expect(open([])).toEqual(["0.1"]);
  });

  it("opens the first Langkah of every Kelas once 0.1 is done", () => {
    expect(open(["0.1"])).toEqual(["0.1", "0.2", "1.1", "2.1", "4.1"]);
  });

  it("keeps the order inside a Kelas", () => {
    expect(open(["0.1", "4.1"])).toEqual(["0.1", "0.2", "1.1", "2.1", "4.1", "4.2"]);
  });

  it("still suggests Kelas 0 first after a finished Kelas 4, with the title that was earned", () => {
    const learner = buildLearnerPath(path, completed(["0.1", "4.1", "4.2"]));
    expect(learner.course?.position).toBe(0);
    expect(learner.title).toBe("Gelar 4");
  });

  const after = (doneIds: string[], kelasPosition: number, step: number) => {
    const next = stepAfter(buildCourseOverview(path, completed(doneIds)), kelasPosition, step);
    return next && `${next.kelas}.${next.langkah}`;
  };

  it("leads to the next Langkah of the same Kelas", () => {
    expect(after(["0.1"], 1, 1)).toBe("1.2");
  });

  it("leads from the last Langkah to the next Kelas that is not finished", () => {
    expect(after(["0.1", "1.1", "2.1"], 1, 2)).toBe("4.1");
    expect(after(["0.1", "4.1"], 1, 2)).toBe("2.1");
  });

  it("goes back to an earlier Kelas when nothing is left after this one", () => {
    expect(after(["0.1", "4.1"], 4, 2)).toBe("0.2");
  });

  it("leads nowhere when everything else is finished", () => {
    expect(after(["0.1", "0.2", "1.1", "1.2", "2.1", "4.1"], 4, 2)).toBeNull();
  });
});
