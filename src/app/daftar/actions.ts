"use server";

import { redirect } from "next/navigation";
import { validateRegistration, type RegistrationInput } from "@/domain/account/registration";
import { loginHref } from "@/domain/account/return-path";
import { getIdentity } from "@/infrastructure/auth/session";
import { listOpds, registerAgent } from "@/infrastructure/db/accounts";
import { db } from "@/infrastructure/db/client";

/** Returns an error message, or redirects once the registration is saved. */
export async function submitRegistration(_previous: string | null, input: RegistrationInput) {
  // The email always comes from the Google session, never from the form.
  const identity = await getIdentity();
  if (!identity) redirect(loginHref("/daftar"));

  try {
    const opds = await listOpds(db);
    const { fullName, errors } = validateRegistration(input, opds.map((opd) => opd.id));
    if (Object.keys(errors).length > 0) return "Periksa lagi nama dan OPD-mu, lalu kirim ulang.";
    await registerAgent(
      db,
      { email: identity.email, fullName, opdId: input.opdId },
      // Nobody else could approve the admin.
      identity.isAdmin ? "approved" : "pending",
    );
  } catch (error) {
    console.error("Registration failed:", error);
    return "Pendaftaranmu belum tersimpan karena gangguan di server. Isianmu masih ada, coba kirim lagi.";
  }
  redirect(identity.isAdmin ? "/beranda" : "/daftar/terkirim");
}
