import { connection } from "next/server";
import { AppScreen, Pustaka } from "@/components/home/beranda";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function PustakaPage() {
  await connection();
  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found. Run npm run db:migrate and npm run db:seed.");

  const overview = await getCourseOverview(db, account.id);

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <Pustaka overview={overview} />
    </AppScreen>
  );
}
