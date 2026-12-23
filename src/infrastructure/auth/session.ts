import { redirect } from "next/navigation";
import { cache } from "react";
import { isAdminEmail } from "@/domain/account/admin";
import { loginHref } from "@/domain/account/return-path";
import { auth } from "@/infrastructure/auth/auth";
import { getAccountByEmail } from "@/infrastructure/db/accounts";
import { db } from "@/infrastructure/db/client";

/** The signed-in Google identity, or null. It may not have an agent account yet. */
export const getIdentity = cache(async () => {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email) return null;
  return {
    email,
    name: session?.user?.name ?? "",
    isAdmin: isAdminEmail(email, process.env.ADMIN_EMAIL),
  };
});

/**
 * Guard for every agent page and Server Action. The status is read from the database on each
 * request, so an admin's decision applies at once. Pending agents may learn (FR-06).
 */
export async function requireAgent(returnTo: string) {
  const identity = await getIdentity();
  if (!identity) redirect(loginHref(returnTo));

  const account = await getAccountByEmail(db, identity.email);
  if (!account) redirect(identity.isAdmin ? "/admin" : "/daftar");
  if (account.status === "rejected") redirect("/daftar");
  return { ...account, isAdmin: identity.isAdmin };
}

/** Guard for the admin page and its Server Actions. */
export async function requireAdmin() {
  const identity = await getIdentity();
  if (!identity) redirect(loginHref("/admin"));
  if (!identity.isAdmin) redirect("/beranda");
  return identity;
}
