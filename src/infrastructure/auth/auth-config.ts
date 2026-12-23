import type { Profile } from "next-auth";
import Google from "next-auth/providers/google";

export const authConfig = {
  // The VPS runs behind a reverse proxy; Google only redirects to the callback URLs registered there.
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      // Office computers are shared, so always let the agent choose the account.
      authorization: { params: { prompt: "select_account", scope: "openid email profile" } },
    }),
  ],
  pages: { signIn: "/masuk", error: "/masuk" },
  callbacks: {
    // Accounts are matched by email, so an unverified one must never get in.
    signIn: ({ profile }: { profile?: Profile }) => profile?.email_verified === true,
  },
};
