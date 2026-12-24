"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  CALCULATOR_KEYS,
  CALCULATOR_OFF,
  calculatorResult,
  pressKey,
  writeDecimal,
  type Calculator,
} from "@/domain/learning/calculator";
import "./desk-calculator.css";

const KEY_NAMES: Readonly<Record<string, string>> = {
  "+": "tambah",
  "−": "kurang",
  "×": "kali",
  "÷": "bagi",
  "=": "sama dengan",
  C: "hapus",
};

interface CalculatorAtHand {
  readonly calculator: Calculator;
  readonly open: boolean;
  readonly write: (calculator: Calculator) => void;
}

/** Filled in by IlaShell, which keeps the calculator behind its icon in the top bar. */
export const CalculatorContext = createContext<CalculatorAtHand | null>(null);

/** For a field inside IlaShell that takes over what the open calculator says. */
export function useDeskCalculator() {
  const atHand = useContext(CalculatorContext);
  const open = atHand?.open ?? false;
  return {
    open,
    /** What a tap on the field writes down, after which the calculator is empty. Null when there is nothing to write. */
    take: (read: (calculator: Calculator) => string | null = calculatorResult): string | null => {
      const result = atHand && open ? read(atHand.calculator) : null;
      if (result !== null) atHand?.write(CALCULATOR_OFF);
      return result;
    },
    /** The same, but the result stays on the calculator: the next sum goes on with it. */
    takeAndKeep: (): string | null => {
      const result = atHand && open ? calculatorResult(atHand.calculator) : null;
      if (atHand && result !== null) atHand.write(pressKey(atHand.calculator, "="));
      return result;
    },
  };
}

export function CalculatorIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <rect x="4" y="2" width="18" height="22" rx="3.5" stroke="currentColor" strokeWidth="2" />
      <rect x="7.5" y="5.6" width="11" height="4.6" rx="1" fill="currentColor" />
      {[13.8, 17, 20.2].flatMap((y) =>
        [8.7, 13, 17.3].map((x) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.25" fill="currentColor" />)
      )}
    </svg>
  );
}

/** The calculator from the desk, with the way of working it out for who asks. */
export function DeskCalculator({
  calculator,
  onKey,
  howToCount,
}: {
  readonly calculator: Calculator;
  readonly onKey: (key: (typeof CALCULATOR_KEYS)[number]) => void;
  readonly howToCount: ReactNode;
}) {
  const [howOpen, setHowOpen] = useState(false);
  const { pending, shown } = calculator;
  return (
    <div className="ila-calculator" role="group" aria-label="Kalkulator">
      <div className="ila-calculator-top">
        <output className="ila-calculator-display" aria-label="Layar kalkulator">
          <span>{pending ? `${writeDecimal(pending.value)} ${pending.operator}` : ""}</span>
          <strong>{shown}</strong>
        </output>
        <button
          type="button"
          className="ila-calculator-how"
          aria-expanded={howOpen}
          onClick={() => setHowOpen(!howOpen)}
        >
          Cara menghitung
        </button>
      </div>
      {howOpen ? (
        <p className="ila-calculator-paper" role="status">
          {howToCount}
        </p>
      ) : null}
      <div className="ila-calculator-keys">
        {CALCULATOR_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={`ila-calculator-key ${/\d/.test(key) ? "" : key === "C" ? "ila-calculator-key--clear" : "ila-calculator-key--operator"}`}
            aria-label={KEY_NAMES[key]}
            onClick={() => onKey(key)}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}
