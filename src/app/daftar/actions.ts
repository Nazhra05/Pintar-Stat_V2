"use server";

import { redirect } from "next/navigation";
import { statusAtRegistration, validateRegistration, type RegistrationInput } from "@/domain/account/registration";
import { loginHref } from "@/domain/account/return-path";
import { getIdentity } from "@/infrastructure/auth/session";
import { listOpds, registerAgent } from "@/infrastructure/db/accounts";
import { db } from "@/infrastructure/db/client";

/** Returns an error message, or redirects once the registration is saved. */
export async function submitRegistration(_previous: string | null, input: RegistrationInput) {
  // The email always comes from the Google session, never from the form.
  const identity = await getIdentity();
  if (!identity) redirect(loginHref("/daftar"));

  let status: ReturnType<typeof statusAtRegistration>;
  try {
    const opds = await listOpds(db);
    const { fullName, errors } = validateRegistration(input, opds.map((opd) => opd.id));
    const origin = opds.find((opd) => opd.id === input.opdId);
    if (!origin || Object.keys(errors).length > 0) return "Periksa lagi nama dan instansimu, lalu kirim ulang.";
    // The kind comes from the database, so nobody can approve themselves into an OPD.
    status = statusAtRegistration(origin.kind, identity.isAdmin);
    await registerAgent(db, { email: identity.email, fullName, opdId: origin.id }, status);
  } catch (error) {
    console.error("Registration failed:", error);
    return "Pendaftaranmu belum tersimpan karena gangguan di server. Isianmu masih ada, coba kirim lagi.";
  }
  redirect(status === "approved" ? "/beranda" : "/daftar/terkirim");
}
