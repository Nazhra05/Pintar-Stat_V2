import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { KelasPathClient, type KelasPathStep } from "@/components/home/kelas-path-client";
import { getKelasMeta, makeStepKey, parseKelasSlug } from "@/domain/learning/kelas-meta";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function KelasPage({
  params,
}: {
  params: Promise<{ kelas: string }>;
}) {
  await connection();
  const { kelas: kelasSlug } = await params;
  const position = parseKelasSlug(kelasSlug);
  if (position === null) notFound();

  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found. Run npm run db:migrate and npm run db:seed.");

  const overview = await getCourseOverview(db, account.id);
  const index = overview.findIndex((c) => c.position === position);
  if (index === -1) notFound();

  const course = overview[index];
  const meta = getKelasMeta(course.position);
  const prevCourse = index > 0 ? overview[index - 1] : null;
  const nextCourse = index < overview.length - 1 ? overview[index + 1] : null;

  const steps: KelasPathStep[] = course.steps.map((step) => {
    const built = builtLangkah(course.position, step.position);
    return {
      position: step.position,
      name: step.name,
      status: step.status,
      stepKey: makeStepKey(course.position, step.position),
      built: built !== null,
      rule: built?.takeaway.rule ?? null,
      learned: built?.takeaway.learned ?? null,
    };
  });

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <KelasPathClient
        kelasPosition={course.position}
        kelasName={course.name}
        kelasTitle={course.title}
        partLabel={meta?.partLabel ?? null}
        goal={meta?.goal ?? null}
        steps={steps}
        prevCourse={prevCourse ? { position: prevCourse.position, name: prevCourse.name } : null}
        nextCourse={nextCourse ? { position: nextCourse.position, name: nextCourse.name } : null}
      />
    </AppScreen>
  );
}
