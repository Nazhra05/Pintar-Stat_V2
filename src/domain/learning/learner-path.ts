export type PathStepStatus = "done" | "current" | "upcoming";

export type CourseInput = {
  position: number;
  name: string;
  title: string;
  steps: { id: string; position: number; name: string }[];
};

export type CompletionInput = { stepId: string; completedAt: Date };

export type LearnerPath = {
  title: string | null;
  course: {
    position: number;
    name: string;
    title?: string;
    steps: { position: number; name: string; status: PathStepStatus }[];
  } | null;
  completedCourse?: {
    position: number;
    name: string;
    title: string;
    steps: { position: number; name: string; status: PathStepStatus }[];
  } | null;
  lastCompletedAt: Date | null;
};

export function buildLearnerPath(
  courses: CourseInput[],
  completions: CompletionInput[],
): LearnerPath {
  const doneIds = new Set(completions.map((c) => c.stepId));
  const ordered = [...courses].sort((a, b) => a.position - b.position);
  const isDone = (c: CourseInput) => c.steps.every((s) => doneIds.has(s.id));

  const finished = ordered.filter(isDone);
  // The Kelas are free to choose, so the title is the one earned last; of two at the same moment, the higher
  const doneAt = new Map(completions.map((c) => [c.stepId, c.completedAt.getTime()]));
  const finishedAt = (c: CourseInput) => Math.max(...c.steps.map((s) => doneAt.get(s.id) ?? 0));
  const title =
    finished.length > 0 ? finished.reduce((last, c) => (finishedAt(c) >= finishedAt(last) ? c : last)).title : null;

  const next = ordered.find((c) => !isDone(c));
  let course: LearnerPath["course"] = null;
  if (next) {
    const steps = [...next.steps].sort((a, b) => a.position - b.position);
    const currentId = steps.find((s) => !doneIds.has(s.id))?.id;
    course = {
      position: next.position,
      name: next.name,
      title: next.title,
      steps: steps.map((s) => ({
        position: s.position,
        name: s.name,
        status: doneIds.has(s.id) ? "done" : s.id === currentId ? "current" : "upcoming",
      })),
    };
  }

  const lastFinished = finished.length > 0 ? finished[finished.length - 1] : null;
  const completedCourse =
    !course && lastFinished
      ? {
          position: lastFinished.position,
          name: lastFinished.name,
          title: lastFinished.title,
          steps: [...lastFinished.steps]
            .sort((a, b) => a.position - b.position)
            .map((s) => ({
              position: s.position,
              name: s.name,
              status: "done" as const,
            })),
        }
      : null;

  const lastCompletedAt = completions.reduce<Date | null>(
    (latest, c) => (latest === null || c.completedAt > latest ? c.completedAt : latest),
    null,
  );

  return { title, course, completedCourse, lastCompletedAt };
}

export type CourseOverview = {
  position: number;
  name: string;
  title: string;
  /** When its last Langkah was done, which is when its Gelar was earned; null before. */
  finishedAt: Date | null;
  steps: { position: number; name: string; status: PathStepStatus }[];
}[];

// The very first Langkah opens the first Langkah of every Kelas (FR-02, D-56). Inside a Kelas the
// order stays: only the first step that is not done is current.
export function buildCourseOverview(
  courses: CourseInput[],
  completions: CompletionInput[],
): CourseOverview {
  const doneAt = new Map(completions.map((c) => [c.stepId, c.completedAt]));
  const doneIds = new Set(doneAt.keys());
  const ordered = [...courses]
    .sort((a, b) => a.position - b.position)
    .map((course) => ({ ...course, steps: [...course.steps].sort((a, b) => a.position - b.position) }));
  const opener = ordered[0]?.steps[0];
  const allOpen = opener !== undefined && doneIds.has(opener.id);
  return ordered.map((course, index) => {
    const current = allOpen || index === 0 ? course.steps.find((s) => !doneIds.has(s.id)) : undefined;
    const times = course.steps.flatMap((s) => doneAt.get(s.id)?.getTime() ?? []);
    return {
      position: course.position,
      name: course.name,
      title: course.title,
      finishedAt: times.length > 0 && times.length === course.steps.length ? new Date(Math.max(...times)) : null,
      steps: course.steps.map((s) => ({
        position: s.position,
        name: s.name,
        status: doneIds.has(s.id) ? "done" : s === current ? "current" : "upcoming",
      })),
    };
  });
}

/** Where the end of a Langkah leads: on in the same Kelas, then to the next Kelas that is not finished. */
export function stepAfter(
  overview: CourseOverview,
  kelas: number,
  langkah: number,
): { kelas: number; langkah: number; name: string } | null {
  const inKelas = overview.find((c) => c.position === kelas)?.steps.find((s) => s.position === langkah + 1);
  if (inKelas) return { kelas, langkah: inKelas.position, name: inKelas.name };
  const others = [...overview.filter((c) => c.position > kelas), ...overview.filter((c) => c.position < kelas)];
  for (const course of others) {
    const step = course.steps.find((s) => s.status === "current");
    if (step) return { kelas: course.position, langkah: step.position, name: step.name };
  }
  return null;
}

export function isStepOpen(
  courses: CourseInput[],
  completions: CompletionInput[],
  coursePosition: number,
  stepPosition: number,
): boolean {
  const step = buildCourseOverview(courses, completions)
    .find((c) => c.position === coursePosition)
    ?.steps.find((s) => s.position === stepPosition);
  return step !== undefined && step.status !== "upcoming";
}
