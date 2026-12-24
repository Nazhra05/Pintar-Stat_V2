import { describe, expect, it } from "vitest";
import { CALCULATOR_OFF, calculatorResult, parseDecimal, pressKey, readNumber, type CalculatorKey } from "./calculator";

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

describe("reading a typed number", () => {
  it.each([
    ["0,9", 0.9],
    ["0.9", 0.9],
    ["0.900", 0.9],
    ["2.5", 2.5],
    ["2,500", 2.5],
    ["6.000", 6000],
    ["2.800", 2800],
    ["1.234.567,5", 1234567.5],
    ["2800", 2800],
    [" 600 ", 600],
    ["0", 0],
  ])("reads %s as %d", (text, value) => expect(readNumber(text)).toBe(value));

  it.each(["", ",", "1,2,3", "2.80.0", "1.2.3", "12,"])("does not guess at '%s'", (text) =>
    expect(readNumber(text)).toBeNaN()
  );
});

describe("writing down what the calculator says", () => {
  const press = (keys: string) =>
    [...keys].reduce((state, key) => pressKey(state, key as CalculatorKey), CALCULATOR_OFF);

  it.each([
    ["900÷1000=", "0,9"],
    ["100×4+120+80", "600"],
    ["0", "0"],
    ["500−600", "0"], // more than enough: nothing has to be sent
    ["200+", "200"], // no second number yet
  ])("%s gives %s", (keys, result) => expect(calculatorResult(press(keys))).toBe(result));

  it("writes nothing when it is off or in error", () => {
    expect(calculatorResult(CALCULATOR_OFF)).toBeNull();
    expect(calculatorResult(press("5÷0="))).toBeNull();
  });
});
