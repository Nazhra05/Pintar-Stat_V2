import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { PeringkatView } from "@/components/home/peringkat-view";
import { periodOf } from "@/domain/beranda/period";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getOpdRankingThisMonth } from "@/infrastructure/db/opd-rank";

export default async function PeringkatPage() {
  await connection();
  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found. Run npm run db:migrate and npm run db:seed.");

  const now = new Date();
  const standings = await getOpdRankingThisMonth(db, now);

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <PeringkatView standings={standings} userOpdId={account.opdId} period={periodOf(now)} />
    </AppScreen>
  );
}
