import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth/auth-screen";
import { AuthTitle } from "@/components/auth/auth-title";
import { GoogleButton } from "@/components/auth/google-button";
import { RegistrationForm } from "@/components/auth/registration-form";
import { mayRegister } from "@/domain/account/registration";
import { getIdentity } from "@/infrastructure/auth/session";
import { getAccountByEmail, listOpds } from "@/infrastructure/db/accounts";
import { db } from "@/infrastructure/db/client";

export const metadata: Metadata = { title: "Daftar | PINTAR-STAT" };

export default async function DaftarPage() {
  const identity = await getIdentity();

  if (!identity) {
    return (
      <AuthScreen mirrored>
        <AuthTitle>Daftar di PINTAR-STAT</AuthTitle>
        <p className="au-lead">
          Untuk agen statistik OPD, BPS, dan umum. Mulai dengan akun Google, lalu lengkapi datamu.
          Setelah itu kamu langsung bisa belajar.
        </p>
        <GoogleButton returnTo="/daftar" label="Lanjutkan dengan Google" />
        <p className="au-switch">
          Sudah terdaftar?{" "}
          <Link className="au-link" href="/masuk">
            Masuk
          </Link>
        </p>
      </AuthScreen>
    );
  }

  const account = await getAccountByEmail(db, identity.email);
  if (!mayRegister(account)) redirect("/beranda");
  const reason = !account ? "new" : account.status === "rejected" ? "rejected" : "public";

  return (
    <RegistrationForm
      email={identity.email}
      initialName={account?.fullName ?? identity.name}
      initialOpdId={reason === "rejected" ? account!.opdId : ""}
      reason={reason}
      opds={await listOpds(db)}
    />
  );
}
