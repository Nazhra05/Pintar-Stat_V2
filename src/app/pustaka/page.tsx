import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { PustakaView, type PustakaCardItem } from "@/components/home/pustaka-view";
import { makeStepKey } from "@/domain/learning/kelas-meta";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function PustakaPage() {
  await connection();
  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found. Run npm run db:migrate and npm run db:seed.");

  const overview = await getCourseOverview(db, account.id);
  const totalSteps = overview.reduce((sum, c) => sum + c.steps.length, 0);

  const cards: PustakaCardItem[] = overview.flatMap((kelas) =>
    kelas.steps.flatMap((step) => {
      if (step.status !== "done") return [];
      const built = builtLangkah(kelas.position, step.position);
      if (!built) return [];
      return [
        {
          kelas: kelas.position,
          kelasName: kelas.name,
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
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <PustakaView
        cards={cards}
        totalSteps={totalSteps}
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
