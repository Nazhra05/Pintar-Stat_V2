import { connection } from "next/server";
import { AppScreen, Belajar } from "@/components/home/beranda";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function BelajarPage() {
  await connection();
  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found. Run npm run db:migrate and npm run db:seed.");

  const overview = await getCourseOverview(db, account.id);

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <Belajar overview={overview} />
    </AppScreen>
  );
}
