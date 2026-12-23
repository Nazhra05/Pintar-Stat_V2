import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { KelasPathClient, type KelasPathStep } from "@/components/home/kelas-path-client";
import { kelasHref, makeStepKey, parseKelasSlug } from "@/domain/learning/kelas-meta";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

const PAGE_ENTER = {
  "kelas-next-stay": "kelas-page",
  "kelas-next-swap": "kelas-page",
  "kelas-prev-stay": "kelas-page",
  "kelas-prev-swap": "kelas-page",
  default: "none",
};

export default async function KelasPage({
  params,
}: {
  params: Promise<{ kelas: string }>;
}) {
  await connection();
  const { kelas: kelasSlug } = await params;
  const position = parseKelasSlug(kelasSlug);
  if (position === null) notFound();

  const account = await requireAgent(kelasHref(position));

  const overview = await getCourseOverview(db, account.id);
  const index = overview.findIndex((c) => c.position === position);
  if (index === -1) notFound();

  const course = overview[index];
  const prevCourse = index > 0 ? overview[index - 1] : null;
  const nextCourse = index < overview.length - 1 ? overview[index + 1] : null;

  const steps: KelasPathStep[] = course.steps.map((step) => ({
    position: step.position,
    name: step.name,
    status: step.status,
    stepKey: makeStepKey(course.position, step.position),
    skill: builtLangkah(course.position, step.position)?.skill ?? null,
  }));

  // React starts a view transition only when some boundary takes part, and the identity card does
  // not once it has left the screen. This one, outermost in the page, always does. It holds still.
  return (
    <ViewTransition enter={PAGE_ENTER} default="none">
      <AppScreen isAdmin={account.isAdmin}>
        <KelasPathClient
          kelasPosition={course.position}
          kelasName={course.name}
          gelar={course.title}
          steps={steps}
          prevCourse={prevCourse ? { position: prevCourse.position, name: prevCourse.name } : null}
          nextCourse={nextCourse ? { position: nextCourse.position, name: nextCourse.name } : null}
        />
      </AppScreen>
    </ViewTransition>
  );
}
