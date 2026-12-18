import { describe, expect, it } from "vitest";
import { dropTarget } from "./drop-target";

const box = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

describe("dropTarget", () => {
  const targets = { mentah: box(0, 200, 180, 150), olah: box(200, 200, 180, 150) };

  it("picks the target the dragged card covers most", () => {
    expect(dropTarget(box(150, 260, 140, 60), targets)).toBe("olah");
    expect(dropTarget(box(40, 260, 140, 60), targets)).toBe("mentah");
  });

  it("counts a card that only touches the edge of a target", () => {
    expect(dropTarget(box(220, 190, 40, 20), targets)).toBe("olah");
  });

  it("returns null when the card covers no target", () => {
    expect(dropTarget(box(0, 0, 140, 60), targets)).toBeNull();
  });
});
