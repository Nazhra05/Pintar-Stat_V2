"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/infrastructure/auth/session";
import { decideRegistration } from "@/infrastructure/db/accounts";
import { db } from "@/infrastructure/db/client";

export async function decide(_previous: string | null, formData: FormData) {
  await requireAdmin();
  const decision = formData.get("decision");
  if (decision !== "approved" && decision !== "rejected") throw new Error("Invalid decision");

  const seen = { fullName: String(formData.get("fullName")), opdId: String(formData.get("opdId")) };
  const agent = await decideRegistration(db, String(formData.get("userId")), seen, decision);
  revalidatePath("/admin");
  if (!agent) return "Belum ada yang diputuskan: pendaftaran ini sudah diputuskan sebelumnya, atau datanya baru diubah. Daftar di bawah sudah yang terbaru.";
  return decision === "approved"
    ? `${agent.fullName} disetujui.`
    : `${agent.fullName} ditolak dan bisa mengirim ulang data yang benar.`;
}
