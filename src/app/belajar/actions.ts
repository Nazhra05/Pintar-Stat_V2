"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db } from "@/infrastructure/db/client";
import { NEW_GELAR_COOKIE } from "@/domain/learning/kelas-meta";
import { checkDatakuPatch, type DatakuState } from "@/domain/learning/dataku-store";
import { builtLangkah, langkahHref } from "@/domain/learning/langkah-catalog";
import { requireAgent } from "@/infrastructure/auth/session";
import { updateDataku } from "@/infrastructure/db/dataku";
import { completeCourseStep, getCourseOverview } from "@/infrastructure/db/learner-progress";

// completeCourseStep refuses a Langkah that is not open, so a direct POST cannot skip ahead.
export async function completeLangkah(kelas: number, langkah: number) {
  // Only a Langkah that exists in the app can be finished; an open but unbuilt one cannot.
  if (!Number.isInteger(kelas) || !Number.isInteger(langkah) || !builtLangkah(kelas, langkah)) {
    throw new Error("Invalid Langkah");
  }
  const account = await requireAgent(langkahHref(kelas, langkah));

  const steps = (await getCourseOverview(db, account.id)).find((course) => course.position === kelas)?.steps ?? [];
  const earnsGelar = steps.every(({ position, status }) => (position === langkah ? status === "current" : status === "done"));

  await completeCourseStep(db, account.id, kelas, langkah);
  if (earnsGelar) {
    // However the agent leaves the Langkah, the next page leads to the celebration (new-gelar.tsx)
    (await cookies()).set(NEW_GELAR_COOKIE, String(kelas), { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 7 });
  }
  revalidatePath("/beranda");
  revalidatePath("/belajar");
  revalidatePath("/pustaka");
  revalidatePath("/peringkat");
  revalidatePath("/profil");
}

/** Saves parts of the Dataku of the signed-in account, never of another one. */
export async function saveDataku(input: Partial<DatakuState>) {
  const patch = checkDatakuPatch(input);
  if (!patch) throw new Error("Invalid Dataku");
  const account = await requireAgent("/belajar");
  await updateDataku(db, account.id, patch);
  // Also makes the browser forget pages it visited earlier, which show the old Dataku
  revalidatePath("/pustaka");
}
