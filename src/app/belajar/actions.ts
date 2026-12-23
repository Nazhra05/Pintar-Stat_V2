"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/infrastructure/db/client";
import { builtLangkah, langkahHref } from "@/domain/learning/langkah-catalog";
import { requireAgent } from "@/infrastructure/auth/session";
import { completeCourseStep } from "@/infrastructure/db/learner-progress";

// completeCourseStep refuses a Langkah that is not open, so a direct POST cannot skip ahead.
export async function completeLangkah(kelas: number, langkah: number) {
  // Only a Langkah that exists in the app can be finished; an open but unbuilt one cannot.
  if (!Number.isInteger(kelas) || !Number.isInteger(langkah) || !builtLangkah(kelas, langkah)) {
    throw new Error("Invalid Langkah");
  }
  const account = await requireAgent(langkahHref(kelas, langkah));

  await completeCourseStep(db, account.id, kelas, langkah);
  revalidatePath("/beranda");
  revalidatePath("/belajar");
  revalidatePath("/pustaka");
  revalidatePath("/peringkat");
  revalidatePath("/profil");
}
