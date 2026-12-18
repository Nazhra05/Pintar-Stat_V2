import { and, eq } from "drizzle-orm";
import type { Database } from "@/infrastructure/db/client";
import {
  buildCourseOverview,
  buildLearnerPath,
  isStepOpen,
  type CourseInput,
} from "@/domain/learning/learner-path";
import { courses, courseSteps, stepCompletions } from "@/infrastructure/db/schema";

async function loadProgressInputs(db: Database, userId: string) {
  const rows = await db
    .select({
      coursePosition: courses.position,
      courseName: courses.name,
      courseTitle: courses.title,
      stepId: courseSteps.id,
      stepPosition: courseSteps.position,
      stepName: courseSteps.name,
    })
    .from(courseSteps)
    .innerJoin(courses, eq(courseSteps.courseId, courses.id));

  const byCourse = new Map<number, CourseInput>();
  for (const r of rows) {
    const course = byCourse.get(r.coursePosition) ?? {
      position: r.coursePosition,
      name: r.courseName,
      title: r.courseTitle,
      steps: [],
    };
    course.steps.push({ id: r.stepId, position: r.stepPosition, name: r.stepName });
    byCourse.set(r.coursePosition, course);
  }

  const completions = await db
    .select({ stepId: stepCompletions.stepId, completedAt: stepCompletions.completedAt })
    .from(stepCompletions)
    .where(eq(stepCompletions.userId, userId));

  return { courses: [...byCourse.values()], completions };
}

export async function getLearnerProgress(db: Database, userId: string) {
  const { courses: list, completions } = await loadProgressInputs(db, userId);
  return buildLearnerPath(list, completions);
}

export async function getCourseOverview(db: Database, userId: string) {
  const { courses: list, completions } = await loadProgressInputs(db, userId);
  return buildCourseOverview(list, completions);
}

export async function canOpenCourseStep(
  db: Database,
  userId: string,
  coursePosition: number,
  stepPosition: number,
) {
  const { courses: list, completions } = await loadProgressInputs(db, userId);
  return isStepOpen(list, completions, coursePosition, stepPosition);
}

export async function completeCourseStep(
  db: Database,
  userId: string,
  coursePosition: number,
  stepPosition: number,
) {
  if (!(await canOpenCourseStep(db, userId, coursePosition, stepPosition))) {
    throw new Error(`Course step not open: Kelas ${coursePosition}, Langkah ${stepPosition}`);
  }

  const [step] = await db
    .select({ id: courseSteps.id })
    .from(courseSteps)
    .innerJoin(courses, eq(courseSteps.courseId, courses.id))
    .where(and(eq(courses.position, coursePosition), eq(courseSteps.position, stepPosition)))
    .limit(1);

  await db
    .insert(stepCompletions)
    .values({ userId, stepId: step.id, completedAt: new Date() })
    .onConflictDoNothing({ target: [stepCompletions.userId, stepCompletions.stepId] });
}
