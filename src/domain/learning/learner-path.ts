import { getKelasMeta, type JalurId } from "@/domain/learning/kelas-meta";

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
  const title = finished.length > 0 ? finished[finished.length - 1].title : null;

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
  steps: { position: number; name: string; status: PathStepStatus }[];
}[];

// Kelas 0 comes first; once it is done the other two Jalur open side by side, each in order
// (FR-02, D-43). In each open Jalur only the first step that is not done is current.
export function buildCourseOverview(
  courses: CourseInput[],
  completions: CompletionInput[],
): CourseOverview {
  const doneIds = new Set(completions.map((c) => c.stepId));
  const firstJalurDone = courses
    .filter((c) => getKelasMeta(c.position)?.jalur.id === "kenal-data")
    .every((c) => c.steps.every((s) => doneIds.has(s.id)));
  const jalurWithCurrent = new Set<JalurId | undefined>();
  return [...courses]
    .sort((a, b) => a.position - b.position)
    .map((course) => {
      const jalur = getKelasMeta(course.position)?.jalur.id;
      return {
        position: course.position,
        name: course.name,
        title: course.title,
        steps: [...course.steps]
          .sort((a, b) => a.position - b.position)
          .map((s) => {
            let status: PathStepStatus = "upcoming";
            if (doneIds.has(s.id)) status = "done";
            else if ((firstJalurDone || jalur === "kenal-data") && !jalurWithCurrent.has(jalur)) {
              status = "current";
              jalurWithCurrent.add(jalur);
            }
            return { position: s.position, name: s.name, status };
          }),
      };
    });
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
