"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/infrastructure/db/client";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { getDevAccount } from "@/infrastructure/db/dev-account";
import { completeCourseStep } from "@/infrastructure/db/learner-progress";

// No sign-in yet (FR-06): the seeded dev account is the learner (D-23, D-33).
// completeCourseStep refuses a Langkah that is not open, so a direct POST cannot skip ahead.
export async function completeLangkah(kelas: number, langkah: number) {
  // Only a Langkah that exists in the app can be finished; an open but unbuilt one cannot.
  if (!Number.isInteger(kelas) || !Number.isInteger(langkah) || !builtLangkah(kelas, langkah)) {
    throw new Error("Invalid Langkah");
  }
  const account = await getDevAccount();
  if (!account) throw new Error("Dev account not found");

  await completeCourseStep(db, account.id, kelas, langkah);
  revalidatePath("/beranda");
  revalidatePath("/belajar");
  revalidatePath("/pustaka");
  revalidatePath("/peringkat");
  revalidatePath("/profil");
}
