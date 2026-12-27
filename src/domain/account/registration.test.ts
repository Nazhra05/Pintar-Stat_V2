import { describe, expect, it } from "vitest";
import { mayRegister, statusAtRegistration, validateRegistration } from "@/domain/account/registration";

const OPD_IDS = ["opd-1", "opd-2"];

describe("statusAtRegistration", () => {
  it("lets only the public and an admin in without a check", () => {
    expect(statusAtRegistration("opd", false)).toBe("pending");
    expect(statusAtRegistration("bps", false)).toBe("pending");
    expect(statusAtRegistration("umum", false)).toBe("approved");
    expect(statusAtRegistration("opd", true)).toBe("approved");
  });
});

describe("mayRegister", () => {
  it("opens the form to who is new, rejected or of the public, and to nobody else", () => {
    expect(mayRegister(null)).toBe(true);
    for (const opdKind of ["opd", "bps"] as const) {
      expect(mayRegister({ status: "rejected", opdKind })).toBe(true);
      expect(mayRegister({ status: "pending", opdKind })).toBe(false);
      expect(mayRegister({ status: "approved", opdKind })).toBe(false);
    }
    expect(mayRegister({ status: "approved", opdKind: "umum" })).toBe(true);
  });
});

describe("validateRegistration", () => {
  it("accepts a valid entry and tidies the spaces in the name", () => {
    expect(validateRegistration({ fullName: "  Siti   Aminah ", opdId: "opd-2" }, OPD_IDS)).toEqual({
      fullName: "Siti Aminah",
      errors: {},
    });
  });

  it.each(["", "   ", "A", "12345", "x".repeat(101)])("rejects the name %j", (fullName) => {
    expect(validateRegistration({ fullName, opdId: "opd-1" }, OPD_IDS).errors.fullName).toBeTruthy();
  });

  it("accepts a one-word name with punctuation", () => {
    expect(validateRegistration({ fullName: "Nur'aini", opdId: "opd-1" }, OPD_IDS).errors).toEqual({});
  });

  it.each(["", "opd-unknown"])("rejects the OPD %j", (opdId) => {
    expect(validateRegistration({ fullName: "Siti", opdId }, OPD_IDS).errors.opdId).toBeTruthy();
  });
});
