import { describe, expect, it } from "vitest";
import { initialsOf, shortOpdName } from "./nav-items";

describe("nav item helpers", () => {
  it("formats learner initials and strips the shared regency suffix from OPD names", () => {
    expect(initialsOf("Rina Melati Sari")).toBe("RM");
    expect(initialsOf("  budi  ")).toBe("B");
    expect(shortOpdName("Dinas Kesehatan Kabupaten Solok Selatan")).toBe("Dinas Kesehatan");
    expect(shortOpdName("Diskominfo")).toBe("Diskominfo");
  });
});
