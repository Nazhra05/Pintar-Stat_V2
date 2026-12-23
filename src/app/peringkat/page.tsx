import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { PendingNotice } from "@/components/home/pending-notice";
import { PeringkatView } from "@/components/home/peringkat-view";
import { periodOf } from "@/domain/beranda/period";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getOpdRankingThisMonth } from "@/infrastructure/db/opd-rank";

export default async function PeringkatPage() {
  await connection();
  const account = await requireAgent("/peringkat");

  if (account.status === "pending") {
    return (
      <AppScreen fullName={account.fullName} opdName={account.opdName}>
        <div className="bd-stack-lg">
          <h1 className="bd-h1">Peringkat OPD</h1>
          <PendingNotice>
            Peringkat terbuka dan progresmu ikut dihitung setelah disetujui.
          </PendingNotice>
        </div>
      </AppScreen>
    );
  }

  const now = new Date();
  const standings = await getOpdRankingThisMonth(db, now);

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <PeringkatView standings={standings} userOpdId={account.opdId} period={periodOf(now)} />
    </AppScreen>
  );
}
