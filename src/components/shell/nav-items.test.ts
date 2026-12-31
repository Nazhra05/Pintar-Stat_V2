import { describe, expect, it } from "vitest";
import { SERVER_OPDS } from "@/infrastructure/db/seed-data";
import { briefOpdName, shortOpdName } from "./nav-items";

describe("nav item helpers", () => {
  it("strips the shared regency suffix from OPD names", () => {
    expect(shortOpdName("Dinas Kesehatan Kabupaten Solok Selatan")).toBe("Dinas Kesehatan");
    expect(shortOpdName("Diskominfo")).toBe("Diskominfo");
  });

  it("ends a long OPD name after its first field, and never makes two OPD of the server look the same", () => {
    expect(briefOpdName("Dinas Komunikasi dan Informatika Kabupaten Solok Selatan")).toBe("Dinas Komunikasi dan Informatika");
    expect(briefOpdName("Dinas Pertanian, Ketahanan Pangan dan Perikanan Kabupaten Solok Selatan")).toBe("Dinas Pertanian");
    expect(briefOpdName("Dinas Penanaman Modal dan Pelayanan Terpadu Satu Pintu Kabupaten Solok Selatan")).toBe("Dinas Penanaman Modal");
    expect(new Set(SERVER_OPDS.map(({ name }) => briefOpdName(name))).size).toBe(SERVER_OPDS.length);
  });
});
