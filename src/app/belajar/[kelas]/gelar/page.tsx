import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { GelarMoment } from "@/components/home/gelar-moment";
import { originLine } from "@/components/shell/nav-items";
import { gelarHref, getKelasMeta, kelasHref } from "@/domain/learning/kelas-meta";
import { langkahHref } from "@/domain/learning/langkah-catalog";
import { stepAfter } from "@/domain/learning/learner-path";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export const metadata: Metadata = { title: "Gelar baru | PINTAR-STAT" };

export default async function GelarPage({ params }: { params: Promise<{ kelas: string }> }) {
  await connection();
  const position = Number(/^kelas-(\d+)$/.exec((await params).kelas)?.[1] ?? -1);
  const meta = getKelasMeta(position);
  if (!meta) notFound();
  const account = await requireAgent(gelarHref(position));

  const overview = await getCourseOverview(db, account.id);
  const course = overview.find((kelas) => kelas.position === position);
  if (!course?.steps.length || course.steps.some(({ status }) => status !== "done")) redirect(kelasHref(position));
  const next = stepAfter(overview, position, course.steps.length);

  return (
    <GelarMoment
      position={position}
      gelar={course.title}
      line={meta.gelarLine}
      origin={originLine(account.opdKind, account.opdName)}
      stepKeys={meta.stepKeys}
      nextHref={next ? langkahHref(next.kelas, next.langkah) : "/beranda"}
      nextLabel={next ? `Lanjut: ${next.name}` : "Kembali ke Beranda"}
    />
  );
}
