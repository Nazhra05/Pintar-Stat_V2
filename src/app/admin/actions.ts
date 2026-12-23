"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/infrastructure/auth/session";
import { decideRegistration } from "@/infrastructure/db/accounts";
import { db } from "@/infrastructure/db/client";

export async function decide(_previous: string | null, formData: FormData) {
  await requireAdmin();
  const decision = formData.get("decision");
  if (decision !== "approved" && decision !== "rejected") throw new Error("Invalid decision");

  const agent = await decideRegistration(db, String(formData.get("userId")), decision);
  revalidatePath("/admin");
  if (!agent) return "Pendaftaran ini sudah diputuskan sebelumnya.";
  return decision === "approved"
    ? `${agent.fullName} disetujui dan masuk hitungan peringkat OPD.`
    : `${agent.fullName} ditolak dan bisa mengirim ulang data yang benar.`;
}
