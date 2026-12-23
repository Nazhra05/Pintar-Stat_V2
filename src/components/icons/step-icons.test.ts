import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_STEP_KEYS, getKelasTheme } from "@/domain/learning/kelas-meta";
import { stepIllustrationSrc } from "./step-icons";

const file = (src: string) => path.join(process.cwd(), "public", src);

describe("Langkah illustrations", () => {
  it("has one picture of its own for each of the 34 Langkah, in the color of its Kelas", () => {
    const pictures = new Set<string>();
    for (const key of ALL_STEP_KEYS) {
      const picture = file(stepIllustrationSrc(key));
      expect(existsSync(picture), key).toBe(true);
      const svg = readFileSync(picture, "utf8");
      expect(svg.toUpperCase(), key).toContain(getKelasTheme(Number(key[0])).accent.toUpperCase());
      pictures.add(svg);
    }
    expect(pictures.size).toBe(34);
  });
});
