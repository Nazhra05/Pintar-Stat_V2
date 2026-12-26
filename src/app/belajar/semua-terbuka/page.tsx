import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AllOpen } from "@/components/home/all-open";
import { ALL_OPEN_HREF, kelasHref } from "@/domain/learning/kelas-meta";
import { langkahHref } from "@/domain/learning/langkah-catalog";
import { stepAfter } from "@/domain/learning/learner-path";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export const metadata: Metadata = { title: "Semua Kelas terbuka | PINTAR-STAT" };

export default async function AllOpenPage() {
  await connection();
  const account = await requireAgent(ALL_OPEN_HREF);

  const overview = await getCourseOverview(db, account.id);
  const next = stepAfter(overview, 0, 1);
  if (!next || overview[0].steps[0].status !== "done") redirect(kelasHref(0));

  return (
    <AllOpen
      courses={overview.map(({ position, name }) => ({ position, name }))}
      nextHref={langkahHref(next.kelas, next.langkah)}
      nextLabel={`Lanjut: ${next.name}`}
    />
  );
}
