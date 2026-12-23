import { describe, expect, it } from "vitest";
import { authConfig } from "@/infrastructure/auth/auth-config";

type SignInParams = Parameters<typeof authConfig.callbacks.signIn>[0];
const signInWith = (profile: SignInParams["profile"]) => authConfig.callbacks.signIn({ profile });

describe("Google sign-in", () => {
  it("lets in a Google account whose email is verified", () => {
    expect(signInWith({ email: "agen@example.go.id", email_verified: true })).toBe(true);
  });

  it("refuses an unverified email and a missing profile", () => {
    expect(signInWith({ email: "agen@example.go.id", email_verified: false })).toBe(false);
    expect(signInWith({ email: "agen@example.go.id" })).toBe(false);
    expect(signInWith(undefined)).toBe(false);
  });
});
