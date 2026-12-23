import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { ProfilView } from "@/components/home/profil-view";
import { getIdentity, requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview, getLearnerProgress } from "@/infrastructure/db/learner-progress";
import { getOpdRankThisMonth } from "@/infrastructure/db/opd-rank";

export default async function ProfilPage() {
  await connection();
  const account = await requireAgent("/profil");
  const identity = await getIdentity();

  const now = new Date();
  const [path, overview, rank] = await Promise.all([
    getLearnerProgress(db, account.id),
    getCourseOverview(db, account.id),
    account.status === "approved" ? getOpdRankThisMonth(db, account.opdId, now) : null,
  ]);

  return (
    <AppScreen fullName={account.fullName} opdName={account.opdName}>
      <ProfilView
        fullName={account.fullName}
        opdName={account.opdName}
        path={path}
        overview={overview}
        rank={rank}
        email={account.email}
        isAdmin={identity?.isAdmin ?? false}
      />
    </AppScreen>
  );
}
