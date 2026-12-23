import type { Metadata } from "next";
import Image from "next/image";
import { RegistrationQueue } from "@/components/auth/registration-queue";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { RoleSwitch } from "@/components/shell/role-switch";
import { requireAdmin } from "@/infrastructure/auth/session";
import { getAccountByEmail, listPendingRegistrations } from "@/infrastructure/db/accounts";
import { db } from "@/infrastructure/db/client";
import "@/components/auth/auth.css";

export const metadata: Metadata = { title: "Persetujuan pendaftaran | PINTAR-STAT" };

export default async function AdminPage() {
  const admin = await requireAdmin();
  const [account, registrations] = await Promise.all([
    getAccountByEmail(db, admin.email),
    listPendingRegistrations(db),
  ]);

  return (
    <div className="screen">
      <div className="ad-page">
        <header className="ad-top">
          <Image
            className="topbar-brand-logo"
            src="/brand/pintar-stat-logo.png"
            alt="PINTAR-STAT"
            width={398}
            height={120}
            unoptimized
          />
          <div className="ad-top-actions">
            <RoleSwitch current="admin" agentHref={account ? "/beranda" : "/daftar"} />
            <SignOutButton />
          </div>
        </header>
        <main>
          <h1 className="ad-title">Persetujuan pendaftaran</h1>
          <RegistrationQueue registrations={registrations} />
        </main>
      </div>
    </div>
  );
}
