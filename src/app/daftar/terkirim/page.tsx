import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountRecord } from "@/components/auth/account-record";
import { AuthScreen } from "@/components/auth/auth-screen";
import { langkahHref } from "@/domain/learning/langkah-catalog";
import { requireAgent } from "@/infrastructure/auth/session";

export const metadata: Metadata = { title: "Pendaftaran terkirim | PINTAR-STAT" };

export default async function TerkirimPage() {
  const account = await requireAgent("/daftar/terkirim");
  if (account.status !== "pending") redirect("/beranda");

  return (
    <AuthScreen>
      <div className="au-split">
        <div className="au-form">
          <h1 className="au-title">Pendaftaranmu terkirim</h1>
          <p className="au-lead">
            Admin akan memeriksa datamu. Sambil menunggu, kamu sudah bisa belajar dan progresmu tetap
            tersimpan.
          </p>
          <div className="au-actions">
            <Link className="ps-btn au-btn" href={langkahHref(0, 1)}>
              Mulai Langkah pertama
            </Link>
            <Link className="au-link" href="/beranda">
              Nanti saja, buka Beranda
            </Link>
          </div>
        </div>
        <AccountRecord
          fullName={account.fullName}
          email={account.email}
          opdName={account.opdName}
          status="Menunggu diperiksa admin"
        />
      </div>
    </AuthScreen>
  );
}
