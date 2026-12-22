import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { ProfilView } from "@/components/home/profil-view";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getCourseOverview, getLearnerProgress } from "@/infrastructure/db/learner-progress";
import { getOpdRankThisMonth } from "@/infrastructure/db/opd-rank";

export default async function ProfilPage() {
  await connection();
  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found. Run npm run db:migrate and npm run db:seed.");

  const now = new Date();
  const [path, overview, rank] = await Promise.all([
    getLearnerProgress(db, account.id),
    getCourseOverview(db, account.id),
    getOpdRankThisMonth(db, account.opdId, now),
  ]);

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <ProfilView
        fullName={account.fullName}
        opdName={account.opdName}
        path={path}
        overview={overview}
        rank={rank}
      />
    </AppScreen>
  );
}
