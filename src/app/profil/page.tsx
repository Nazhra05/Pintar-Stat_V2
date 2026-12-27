import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { ProfilView } from "@/components/home/profil-view";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview, getLearnerProgress } from "@/infrastructure/db/learner-progress";
import { getOpdRank } from "@/infrastructure/db/opd-rank";

export default async function ProfilPage() {
  await connection();
  const account = await requireAgent("/profil");

  const [path, overview, rank] = await Promise.all([
    getLearnerProgress(db, account.id),
    getCourseOverview(db, account.id),
    account.status === "approved" && account.opdKind === "opd" ? getOpdRank(db, account.opdId) : null,
  ]);

  return (
    <AppScreen isAdmin={account.isAdmin}>
      <ProfilView
        fullName={account.fullName}
        opdName={account.opdName}
        opdKind={account.opdKind}
        approved={account.status === "approved"}
        path={path}
        overview={overview}
        rank={rank}
        email={account.email}
      />
    </AppScreen>
  );
}
