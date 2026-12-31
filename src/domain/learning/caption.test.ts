import { describe, expect, it } from "vitest";
import { captionOf } from "./caption";

describe("a sentence told word by word", () => {
  it("takes the marks out of the words that are read", () => {
    const words = captionOf("Kamu memegang ^daftar nama. Ini disebut ^*data* *mentah.*");
    expect(words.map((word) => word.text).join(" ")).toBe("Kamu memegang daftar nama. Ini disebut data mentah.");
    expect(words.filter((word) => word.cue).map((word) => word.text)).toEqual(["daftar", "data"]);
    expect(words.filter((word) => word.key).map((word) => word.text)).toEqual(["data", "mentah."]);
  });

  it("keeps a number and its unit in one piece", () => {
    expect(captionOf("Panennya 426 kg, tetapi tercatat 246 kg.").map((word) => word.text)).toEqual([
      "Panennya", "426 kg,", "tetapi", "tercatat", "246 kg.",
    ]);
  });

  it("rests longer at a comma, and longest at the end of a sentence, also inside a quote", () => {
    const [word, comma, end, quoted] = captionOf("Hujan deras, bocor. basah.”").map(({ pause }) => pause);
    expect(word).toBeLessThan(comma);
    expect(comma).toBeLessThan(end);
    expect(quoted).toBe(end);
  });
});
