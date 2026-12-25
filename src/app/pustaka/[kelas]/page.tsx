import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { AppScreen } from "@/components/home/beranda";
import { PustakaKelas } from "@/components/home/pustaka-kelas";
import { LANGKAH_CARDS } from "@/components/langkah/cards";
import { kelasHref, makeStepKey, parseKelasSlug } from "@/domain/learning/kelas-meta";
import { requireAgent } from "@/infrastructure/auth/session";
import { db } from "@/infrastructure/db/client";
import { getCourseOverview } from "@/infrastructure/db/learner-progress";

export default async function PustakaKelasPage({
  params,
  searchParams,
}: {
  params: Promise<{ kelas: string }>;
  searchParams: Promise<{ kartu?: string }>;
}) {
  await connection();
  const [{ kelas: slug }, { kartu }] = await Promise.all([params, searchParams]);
  const position = parseKelasSlug(slug);
  if (position === null) notFound();
  const account = await requireAgent(`/pustaka/kelas-${position}`);

  const kelas = (await getCourseOverview(db, account.id)).find((one) => one.position === position);
  if (!kelas) notFound();
  if (!kelas.steps.some(({ status }) => status === "done")) redirect(kelasHref(position));

  return (
    <AppScreen isAdmin={account.isAdmin}>
      <PustakaKelas
        position={position}
        name={kelas.name}
        opened={Math.max(0, kelas.steps.findIndex((step) => String(step.position) === kartu))}
        steps={kelas.steps.map(({ position: langkah, name, status }) => {
          const stepKey = makeStepKey(position, langkah);
          return { langkah, name, status, stepKey, card: status === "done" && stepKey ? LANGKAH_CARDS[stepKey] : null };
        })}
      />
    </AppScreen>
  );
}
