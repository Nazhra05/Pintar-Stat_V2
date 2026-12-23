import { connection } from "next/server";
import { AppScreen, Belajar } from "@/components/home/beranda";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function BelajarPage() {
  await connection();
  const account = await requireAgent("/belajar");

  const overview = await getCourseOverview(db, account.id);

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <Belajar overview={overview} />
    </AppScreen>
  );
}
