/** A plain desk calculator: it works from left to right, like the ones on an office desk. */

export type Operator = "+" | "−" | "×" | "÷";
export type CalculatorKey = `${number}` | Operator | "=" | "C";

export const CALCULATOR_KEYS: readonly CalculatorKey[] = [
  "7", "8", "9", "÷",
  "4", "5", "6", "×",
  "1", "2", "3", "−",
  "C", "0", "=", "+",
];

export interface Calculator {
  readonly shown: string;
  /** What waits for the next number. */
  readonly pending: { readonly value: number; readonly operator: Operator } | null;
  /** The next digit starts a new number. */
  readonly fresh: boolean;
}

export const CALCULATOR_OFF: Calculator = { shown: "0", pending: null, fresh: true };
const MAX_DIGITS = 8;
const ERROR = "E";

/** Reads a number as it is written in Indonesia, with a decimal comma. */
export function parseDecimal(text: string): number {
  return text.trim() === "" ? NaN : Number(text.replace(",", "."));
}

export function writeDecimal(value: number): string {
  return String(Math.round(value * 100) / 100).replace(".", ",");
}

const OPERATIONS: Readonly<Record<Operator, (a: number, b: number) => number>> = {
  "+": (a, b) => a + b,
  "−": (a, b) => a - b,
  "×": (a, b) => a * b,
  "÷": (a, b) => a / b,
};

function isOperator(key: CalculatorKey): key is Operator {
  return key in OPERATIONS;
}

export function pressKey(state: Calculator, key: CalculatorKey): Calculator {
  if (key === "C") return CALCULATOR_OFF;
  if (key !== "=" && !isOperator(key)) {
    if (state.fresh || state.shown === "0") return { ...state, shown: key, fresh: false };
    return state.shown.length < MAX_DIGITS ? { ...state, shown: state.shown + key } : state;
  }
  if (state.shown === ERROR) return state;

  const { pending } = state;
  const typed = parseDecimal(state.shown);
  // Another operator right after an operator replaces it; there is no second number yet
  const value = pending && !(state.fresh && key !== "=") ? OPERATIONS[pending.operator](pending.value, typed) : typed;
  const shown = writeDecimal(value);
  if (!Number.isFinite(value) || shown.length > MAX_DIGITS) return { shown: ERROR, pending: null, fresh: true };
  return { shown, pending: isOperator(key) ? { value, operator: key } : null, fresh: true };
}

/** What a tap on a field writes down, also when "=" was not pressed yet. Null while there is nothing to write. */
export function calculatorResult(calculator: Calculator): string | null {
  const { shown, pending, fresh } = calculator;
  if (shown === "0" && fresh && !pending) return null;
  const result = pending && fresh ? shown : pressKey(calculator, "=").shown;
  if (result === "E") return null;
  // Nobody orders less than nothing: more was brought than is needed
  return result.startsWith("-") ? "0" : result;
}

/* ---------- Numbers as the learner types them ---------- */

/**
 * NaN when it is not a number. A dot before exactly three digits separates thousands, as in
 * "6.000"; every other dot is a decimal point. A number that starts with 0 has no thousands, so
 * "0.900" is 0,9.
 */
export function readNumber(text: string): number {
  const typed = text.trim();
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(typed)) {
    return Number(typed.replaceAll(".", "").replace(",", "."));
  }
  return /^\d+([.,]\d+)?$/.test(typed) ? Number(typed.replace(",", ".")) : NaN;
}

const INDONESIAN = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 4 });

export function writeNumber(value: number): string {
  return INDONESIAN.format(value);
}
