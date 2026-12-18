import { connection } from "next/server";
import { AppScreen, Beranda } from "@/components/home/beranda";
import { periodOf } from "@/domain/beranda/period";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getLearnerProgress } from "@/infrastructure/db/learner-progress";
import { getOpdRankThisMonth } from "@/infrastructure/db/opd-rank";

export default async function BerandaPage() {
  await connection();
  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found. Run npm run db:migrate and npm run db:seed.");

  const now = new Date();
  const [path, rank] = await Promise.all([
    getLearnerProgress(db, account.id),
    getOpdRankThisMonth(db, account.opdId, now),
  ]);

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <Beranda
        fullName={account.fullName}
        opdName={account.opdName}
        path={path}
        rank={rank}
        period={periodOf(now)}
        now={now}
      />
    </AppScreen>
  );
}
