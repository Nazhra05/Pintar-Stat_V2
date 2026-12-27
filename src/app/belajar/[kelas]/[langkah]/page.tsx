import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { KeepFirst } from "@/components/langkah/keep-first";
import { DatakuProvider } from "@/components/langkah/ila/dataku-provider";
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
import { Langkah51 } from "@/components/langkah/langkah-5-1";
import { Langkah52 } from "@/components/langkah/langkah-5-2";
import { Langkah53 } from "@/components/langkah/langkah-5-3";
import { Langkah61 } from "@/components/langkah/langkah-6-1";
import { Langkah62 } from "@/components/langkah/langkah-6-2";
import { Langkah71 } from "@/components/langkah/langkah-7-1";
import { Langkah72 } from "@/components/langkah/langkah-7-2";
import { Langkah73 } from "@/components/langkah/langkah-7-3";
import { Langkah74 } from "@/components/langkah/langkah-7-4";
import { Langkah75 } from "@/components/langkah/langkah-7-5";
import { Langkah81 } from "@/components/langkah/langkah-8-1";
import { Langkah82 } from "@/components/langkah/langkah-8-2";
import { Langkah83 } from "@/components/langkah/langkah-8-3";
import { ALL_OPEN_HREF, gelarHref, kelasHref } from "@/domain/learning/kelas-meta";
import { langkahHref, parseLangkahSlug } from "@/domain/learning/langkah-catalog";
import { stepAfter } from "@/domain/learning/learner-path";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getDataku } from "@/infrastructure/db/dataku";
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
  "5.1": Langkah51,
  "5.2": Langkah52,
  "5.3": Langkah53,
  "6.1": Langkah61,
  "6.2": Langkah62,
  "7.1": Langkah71,
  "7.2": Langkah72,
  "7.3": Langkah73,
  "7.4": Langkah74,
  "7.5": Langkah75,
  "8.1": Langkah81,
  "8.2": Langkah82,
  "8.3": Langkah83,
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

  const account = await requireAgent(langkahHref(slug.kelas, slug.langkah));

  const overview = await getCourseOverview(db, account.id);
  const course = overview.find((c) => c.position === slug.kelas);
  const step = course?.steps.find((s) => s.position === slug.langkah);
  if (!course || !step) notFound();
  if (step.status === "upcoming") redirect(kelasHref(slug.kelas));

  // The first Langkah opens all the others: its first finish leads to the page that shows it
  const opensAll = slug.kelas === 0 && slug.langkah === 1 && step.status === "current";
  // The last open Langkah of a Kelas earns its Gelar, which is celebrated once
  const earnsGelar = step.status === "current" && course.steps.every((s) => s === step || s.status === "done");
  const moment = opensAll ? ALL_OPEN_HREF : earnsGelar ? gelarHref(slug.kelas) : null;
  const next = stepAfter(overview, slug.kelas, slug.langkah);
  const nextHref = moment ?? (next ? langkahHref(next.kelas, next.langkah) : "/beranda");
  const nextLabel = moment ? "Lanjut" : next ? `Lanjut: ${next.name}` : "Kembali ke Beranda";

  return (
    <KeepFirst key={`${slug.kelas}.${slug.langkah}`}>
      <DatakuProvider stored={await getDataku(db, account.id)}>
        <Player title={step.name} opdName={account.opdKind === "opd" ? account.opdName : null} nextHref={nextHref} nextLabel={nextLabel} />
      </DatakuProvider>
    </KeepFirst>
  );
}
