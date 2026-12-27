import type { Metadata } from "next";
import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { KoleksiView } from "@/components/home/koleksi-view";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export const metadata: Metadata = { title: "Koleksi | PINTAR-STAT" };

export default async function KoleksiPage() {
  await connection();
  const account = await requireAgent("/profil/koleksi");

  return (
    <AppScreen isAdmin={account.isAdmin}>
      <KoleksiView overview={await getCourseOverview(db, account.id)} />
    </AppScreen>
  );
}
