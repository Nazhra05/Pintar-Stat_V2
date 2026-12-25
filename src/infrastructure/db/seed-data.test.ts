import { describe, expect, it } from "vitest";
import { findOwnSector } from "@/domain/learning/dataku-choice";
import { SERVER_OPDS } from "@/infrastructure/db/seed-data";

describe("OPD on the server", () => {
  it("each has its own dataset in 4.2", () => {
    const sectors = SERVER_OPDS.map((opd) => findOwnSector(opd.name));
    expect(sectors).not.toContain(null);
    expect(new Set(sectors).size).toBe(SERVER_OPDS.length);
  });
});
