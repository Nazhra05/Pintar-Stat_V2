import { describe, expect, it } from "vitest";
import { CALCULATOR_OFF, parseDecimal, pressKey, type CalculatorKey } from "./calculator";

const press = (keys: string) =>
  [...keys].reduce((state, key) => pressKey(state, key as CalculatorKey), CALCULATOR_OFF).shown;

describe("calculator", () => {
  it("adds a row of numbers and divides the total", () => {
    expect(press("225+426+274+239=")).toBe("1164");
    expect(press("225+426+274+239=÷4=")).toBe("291");
    expect(press("12×3−6÷2=")).toBe("15"); // from left to right
  });

  it("shows the sum so far at every operator, and a new number after it", () => {
    expect(press("225+426+")).toBe("651");
    expect(press("225+426+2")).toBe("2");
    expect(press("7=5")).toBe("5");
  });

  it("lets a wrong operator be replaced", () => {
    expect(press("8+×2=")).toBe("16");
  });

  it("writes decimals with a comma and reads them back", () => {
    expect(press("7÷2=")).toBe("3,5");
    expect(press("7÷2=×2=")).toBe("7");
    expect(parseDecimal("3,5")).toBe(3.5);
    expect(parseDecimal("")).toBeNaN();
  });

  it("stops at a division by zero and at eight digits, and C starts again", () => {
    expect(press("7÷0=")).toBe("E");
    expect(press("7÷0=+")).toBe("E");
    expect(press("7÷0=C5")).toBe("5");
    expect(press("1234567899")).toBe("12345678");
    expect(press("99999999×9=")).toBe("E");
    expect(press("007")).toBe("7");
  });
});
