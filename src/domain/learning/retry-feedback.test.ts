import { describe, expect, it } from "vitest";
import { retryStage } from "@/domain/learning/retry-feedback";

describe("retryStage", () => {
  it("never reveals the answer before the third wrong attempt", () => {
    expect(retryStage(0)).toBe("none");
    expect(retryStage(1)).toBe("message");
    expect(retryStage(2)).toBe("hint");
    expect(retryStage(3)).toBe("answer");
    expect(retryStage(7)).toBe("answer");
  });
});
