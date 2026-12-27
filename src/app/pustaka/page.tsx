import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { PustakaView } from "@/components/home/pustaka-view";
import { LANGKAH_CARDS } from "@/components/langkah/cards";
import { periodOf } from "@/domain/beranda/period";
import { makeStepKey } from "@/domain/learning/kelas-meta";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getDataku } from "@/infrastructure/db/dataku";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function PustakaPage() {
  await connection();
  const account = await requireAgent("/pustaka");

  const overview = await getCourseOverview(db, account.id);
  const cards = overview.flatMap(({ position: kelas, steps }) =>
    steps.flatMap(({ position: langkah, name, status }) => {
      const stepKey = makeStepKey(kelas, langkah);
      const built = builtLangkah(kelas, langkah);
      if (!stepKey || !built) return [];
      return [{ kelas, langkah, stepKey, name, status, rule: LANGKAH_CARDS[stepKey].rule, learned: built.learned }];
    }),
  );

  return (
    <AppScreen isAdmin={account.isAdmin}>
      <PustakaView
        cards={cards}
        dataku={await getDataku(db, account.id)}
        kelasNames={Object.fromEntries(overview.map(({ position, name }) => [position, name]))}
        monthName={periodOf(new Date()).monthName}
        partiesArt={LANGKAH_CARDS["4.1"].art}
      />
    </AppScreen>
  );
}
