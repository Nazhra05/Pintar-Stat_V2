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
import { Langkah21 } from "@/components/langkah/langkah-2-1";
import { Langkah22 } from "@/components/langkah/langkah-2-2";
import { Langkah23 } from "@/components/langkah/langkah-2-3";
import { Langkah24 } from "@/components/langkah/langkah-2-4";
import { Langkah31 } from "@/components/langkah/langkah-3-1";
import { Langkah32 } from "@/components/langkah/langkah-3-2";
import { Langkah33 } from "@/components/langkah/langkah-3-3";
import { Langkah41 } from "@/components/langkah/langkah-4-1";
import { Langkah42 } from "@/components/langkah/langkah-4-2";
import { Langkah43 } from "@/components/langkah/langkah-4-3";
import { Langkah44 } from "@/components/langkah/langkah-4-4";
import { Langkah51 } from "@/components/langkah/langkah-5-1";
import { Langkah52 } from "@/components/langkah/langkah-5-2";
import { Langkah53 } from "@/components/langkah/langkah-5-3";
import { Langkah54 } from "@/components/langkah/langkah-5-4";
import { Langkah61 } from "@/components/langkah/langkah-6-1";
import { Langkah62 } from "@/components/langkah/langkah-6-2";
import { Langkah63 } from "@/components/langkah/langkah-6-3";
import { Langkah71 } from "@/components/langkah/langkah-7-1";
import { Langkah72 } from "@/components/langkah/langkah-7-2";
import { Langkah73 } from "@/components/langkah/langkah-7-3";
import { Langkah74 } from "@/components/langkah/langkah-7-4";
import { Langkah81 } from "@/components/langkah/langkah-8-1";
import { Langkah82 } from "@/components/langkah/langkah-8-2";
import { Langkah83 } from "@/components/langkah/langkah-8-3";
import { Langkah84 } from "@/components/langkah/langkah-8-4";
import { builtLangkah, langkahHref, parseLangkahSlug } from "@/domain/learning/langkah-catalog";
import { db } from "@/infrastructure/db/client";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

const PLAYERS = {
  "0.1": Langkah01,
  "0.2": Langkah02,
  "0.3": Langkah03,
  "0.4": Langkah04,
  "1.1": Langkah11,
  "1.2": Langkah12,
  "1.3": Langkah13,
  "1.4": Langkah14,
  "2.1": Langkah21,
  "2.2": Langkah22,
  "2.3": Langkah23,
  "2.4": Langkah24,
  "3.1": Langkah31,
  "3.2": Langkah32,
  "3.3": Langkah33,
  "4.1": Langkah41,
  "4.2": Langkah42,
  "4.3": Langkah43,
  "4.4": Langkah44,
  "5.1": Langkah51,
  "5.2": Langkah52,
  "5.3": Langkah53,
  "5.4": Langkah54,
  "6.1": Langkah61,
  "6.2": Langkah62,
  "6.3": Langkah63,
  "7.1": Langkah71,
  "7.2": Langkah72,
  "7.3": Langkah73,
  "7.4": Langkah74,
  "8.1": Langkah81,
  "8.2": Langkah82,
  "8.3": Langkah83,
  "8.4": Langkah84,
} as const;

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

  const nextInCourse = builtLangkah(slug.kelas, slug.langkah + 1)
    ? course.steps.find((s) => s.position === slug.langkah + 1)
    : undefined;
  const nextCourse = !nextInCourse
    ? overview.find((c) => c.position === slug.kelas + 1)
    : undefined;
  const firstInNextCourse =
    nextCourse && builtLangkah(slug.kelas + 1, 1)
      ? nextCourse.steps.find((s) => s.position === 1)
      : undefined;

  const nextHref = nextInCourse
    ? langkahHref(slug.kelas, slug.langkah + 1)
    : firstInNextCourse
      ? langkahHref(slug.kelas + 1, 1)
      : "/beranda";
  const nextLabel = nextInCourse
    ? `Lanjut: ${nextInCourse.name}`
    : firstInNextCourse
      ? `Lanjut: ${firstInNextCourse.name}`
      : "Kembali ke Beranda";

  return <Player title={step.name} nextHref={nextHref} nextLabel={nextLabel} />;
}
