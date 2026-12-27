import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegistrationForm } from "@/components/auth/registration-form";
import { requireAgent } from "@/infrastructure/auth/session";
import { listOpds } from "@/infrastructure/db/accounts";
import { db } from "@/infrastructure/db/client";

export const metadata: Metadata = { title: "Ubah pendaftaran | PINTAR-STAT" };

/** For an approved account that moves to another OPD or BPS, or that chose the public by mistake (D-63). */
export default async function UbahPage() {
  const account = await requireAgent("/daftar/ubah");
  if (account.status === "pending") redirect("/beranda");

  return (
    <RegistrationForm
      email={account.email}
      initialName={account.fullName}
      initialOpdId=""
      reason="change"
      opds={await listOpds(db)}
    />
  );
}
