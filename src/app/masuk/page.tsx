import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth/auth-screen";
import { AuthTitle } from "@/components/auth/auth-title";
import { GoogleButton } from "@/components/auth/google-button";
import { safeReturnPath } from "@/domain/account/return-path";
import { getIdentity } from "@/infrastructure/auth/session";

export const metadata: Metadata = { title: "Masuk | PINTAR-STAT" };

// Error types Auth.js sends back to this page.
function errorMessage(error: string): string {
  if (error === "AccessDenied") {
    return "Akun Google ini belum bisa dipakai karena email-nya belum terverifikasi. Coba akun lain.";
  }
  if (error === "OAuthCallbackError") {
    return "Proses masuk belum selesai. Coba lagi dan pilih akun Google-mu.";
  }
  return "Google sedang tidak bisa dihubungi. Coba lagi beberapa saat lagi.";
}

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ kembali?: string | string[]; error?: string | string[] }>;
}) {
  const { kembali, error } = await searchParams;
  const returnTo = safeReturnPath(kembali);
  if (await getIdentity()) redirect(returnTo);

  return (
    <AuthScreen>
      <AuthTitle>Masuk dan lanjutkan belajarmu</AuthTitle>
      <p className="au-lead">Pakai akun Google yang kamu daftarkan.</p>
      {typeof error === "string" ? (
        <p className="au-alert" role="alert">
          {errorMessage(error)}
        </p>
      ) : null}
      <GoogleButton returnTo={returnTo} label="Masuk dengan Google" />
      <p className="au-switch">
        Belum punya akun?{" "}
        <Link className="au-link" href="/daftar">
          Daftar sebagai agen
        </Link>
      </p>
    </AuthScreen>
  );
}
