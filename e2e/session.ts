import type { BrowserContext } from "@playwright/test";
import { encode } from "next-auth/jwt";

// Google's own pages cannot be automated, so a session cookie is signed with AUTH_SECRET, exactly as
// Auth.js does after Google confirms the account. Everything after that is the real app.
const SESSION_COOKIE = "authjs.session-token";

export async function signInAs(context: BrowserContext, email: string, name: string) {
  const value = await encode({
    token: { email, name },
    secret: process.env.AUTH_SECRET!,
    salt: SESSION_COOKIE,
  });
  await context.addCookies([
    { name: SESSION_COOKIE, value, domain: "127.0.0.1", path: "/", httpOnly: true, sameSite: "Lax" },
  ]);
}
