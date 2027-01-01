import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { KeepFirst } from "@/components/langkah/keep-first";
import { DatakuProvider } from "@/components/langkah/ila/dataku-provider";
import { LangkahPlayer } from "@/components/langkah/langkah-player";
import { ALL_OPEN_HREF, gelarHref, kelasHref } from "@/domain/learning/kelas-meta";
import { builtLangkah, langkahHref, parseLangkahSlug } from "@/domain/learning/langkah-catalog";
import { stepAfter } from "@/domain/learning/learner-path";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getDataku } from "@/infrastructure/db/dataku";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function LangkahPage({
  params,
}: {
  params: Promise<{ kelas: string; langkah: string }>;
}) {
  await connection();
  const { kelas: kelasSlug, langkah: langkahSlug } = await params;
  const slug = parseLangkahSlug(kelasSlug, langkahSlug);
  if (!slug || !builtLangkah(slug.kelas, slug.langkah)) notFound();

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
        <LangkahPlayer
          id={`${slug.kelas}.${slug.langkah}`}
          title={step.name}
          opdName={account.opdKind === "opd" ? account.opdName : null}
          nextHref={nextHref}
          nextLabel={nextLabel}
        />
      </DatakuProvider>
    </KeepFirst>
  );
}
