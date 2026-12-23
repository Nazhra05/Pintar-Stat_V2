"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { safeReturnPath } from "@/domain/account/return-path";
import { signIn, signOut } from "@/infrastructure/auth/auth";

export async function signInWithGoogle(returnTo: string) {
  try {
    await signIn("google", { redirectTo: safeReturnPath(returnTo) });
  } catch (error) {
    if (error instanceof AuthError) redirect("/masuk?error=Configuration");
    throw error;
  }
}

export async function signOutToLogin() {
  await signOut({ redirectTo: "/masuk" });
}
