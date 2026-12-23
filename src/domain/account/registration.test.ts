import { describe, expect, it } from "vitest";
import { validateRegistration } from "@/domain/account/registration";

const OPD_IDS = ["opd-1", "opd-2"];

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
