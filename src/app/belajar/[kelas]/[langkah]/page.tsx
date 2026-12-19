import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Langkah01 } from "@/components/langkah/langkah-0-1";
import { Langkah02 } from "@/components/langkah/langkah-0-2";
import { Langkah03 } from "@/components/langkah/langkah-0-3";
import { Langkah04 } from "@/components/langkah/langkah-0-4";
import { Langkah11 } from "@/components/langkah/langkah-1-1";
import { Langkah12 } from "@/components/langkah/langkah-1-2";
import { Langkah13 } from "@/components/langkah/langkah-1-3";
import { Langkah14 } from "@/components/langkah/langkah-1-4";
import { builtLangkah, langkahHref, parseLangkahSlug } from "@/domain/learning/langkah-catalog";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

const PLAYERS = { "0.1": Langkah01, "0.2": Langkah02, "0.3": Langkah03, "0.4": Langkah04, "1.1": Langkah11, "1.2": Langkah12, "1.3": Langkah13, "1.4": Langkah14 } as const;

export default async function LangkahPage({
  params,
}: {
  params: Promise<{ kelas: string; langkah: string }>;
}) {
  await connection();
  const { kelas: kelasSlug, langkah: langkahSlug } = await params;
  const slug = parseLangkahSlug(kelasSlug, langkahSlug);
  if (!slug) notFound();
  const Player = PLAYERS[`${slug.kelas}.${slug.langkah}` as keyof typeof PLAYERS];
  if (!Player) notFound();

  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found. Run npm run db:migrate and npm run db:seed.");

  const overview = await getCourseOverview(db, account.id);
  const course = overview.find((c) => c.position === slug.kelas);
  const step = course?.steps.find((s) => s.position === slug.langkah);
  if (!course || !step) notFound();
  if (step.status === "upcoming") redirect("/belajar");

  const nextStep = builtLangkah(slug.kelas, slug.langkah + 1) ? course.steps.find((s) => s.position === slug.langkah + 1) : undefined;
  return (
    <Player
      title={step.name}
      nextHref={nextStep ? langkahHref(slug.kelas, slug.langkah + 1) : "/beranda"}
      nextLabel={nextStep ? `Lanjut: ${nextStep.name}` : "Kembali ke Beranda"}
    />
  );
}
