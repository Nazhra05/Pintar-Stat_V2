import { connection } from "next/server";
import { AppScreen, Beranda } from "@/components/home/beranda";
import { PendingNotice } from "@/components/home/pending-notice";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function BerandaPage() {
  await connection();
  const account = await requireAgent("/beranda");

  const overview = await getCourseOverview(db, account.id);

  return (
    <AppScreen isAdmin={account.isAdmin}>
      {account.status === "pending" ? (
        <PendingNotice>
          {account.opdKind === "opd"
            ? "Kamu sudah bisa belajar dan progresmu tersimpan. Progres itu masuk Peringkat setelah akunmu disetujui."
            : "Kamu sudah bisa belajar dan progresmu tersimpan."}
        </PendingNotice>
      ) : null}
      <Beranda overview={overview} />
    </AppScreen>
  );
}
