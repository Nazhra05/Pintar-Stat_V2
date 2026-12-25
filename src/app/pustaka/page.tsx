import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { PustakaView, type PustakaCardItem } from "@/components/home/pustaka-view";
import { periodOf } from "@/domain/beranda/period";
import { makeStepKey } from "@/domain/learning/kelas-meta";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function PustakaPage() {
  await connection();
  const account = await requireAgent("/pustaka");

  const overview = await getCourseOverview(db, account.id);

  const cards: PustakaCardItem[] = overview.flatMap((kelas) =>
    kelas.steps.flatMap((step) => {
      if (step.status !== "done") return [];
      const built = builtLangkah(kelas.position, step.position);
      if (!built) return [];
      return [
        {
          kelas: kelas.position,
          langkah: step.position,
          stepKey: makeStepKey(kelas.position, step.position),
          ...built.takeaway,
        },
      ];
    }),
  );

  const current = overview
    .flatMap((k) => k.steps.map((s) => ({ kelas: k.position, ...s })))
    .find((s) => s.status === "current" && builtLangkah(s.kelas, s.position));

  return (
    <AppScreen isAdmin={account.isAdmin}>
      <PustakaView
        cards={cards}
        kelasNames={Object.fromEntries(overview.map(({ position, name }) => [position, name]))}
        monthName={periodOf(new Date()).monthName}
        nextStep={
          current
            ? {
                kelas: current.kelas,
                langkah: current.position,
                name: current.name,
                stepKey: makeStepKey(current.kelas, current.position),
              }
            : null
        }
      />
    </AppScreen>
  );
}
