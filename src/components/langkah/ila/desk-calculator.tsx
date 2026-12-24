"use client";

import { useState, type ReactNode } from "react";
import { CALCULATOR_KEYS, writeDecimal, type Calculator } from "@/domain/learning/calculator";
import "./desk-calculator.css";

const KEY_NAMES: Readonly<Record<string, string>> = {
  "+": "tambah",
  "−": "kurang",
  "×": "kali",
  "÷": "bagi",
  "=": "sama dengan",
  C: "hapus",
};

/** The calculator from the desk, with a small paper (a formula, a conversion) for who asks. */
export function DeskCalculator({
  calculator,
  onKey,
  paperName,
  paper,
}: {
  readonly calculator: Calculator;
  readonly onKey: (key: (typeof CALCULATOR_KEYS)[number]) => void;
  /** The name of the question mark that opens the paper. */
  readonly paperName: string;
  readonly paper: ReactNode;
}) {
  const [paperOpen, setPaperOpen] = useState(false);
  const { pending, shown } = calculator;
  return (
    <div className="ila-calculator-tools">
      <div className="ila-calculator" role="group" aria-label="Kalkulator">
        <output className="ila-calculator-display" aria-label="Layar kalkulator">
          <span>{pending ? `${writeDecimal(pending.value)} ${pending.operator}` : ""}</span>
          <strong>{shown}</strong>
        </output>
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
      <div className="ila-calculator-help">
        <button
          type="button"
          className="ila-calculator-ask"
          aria-label={paperName}
          aria-expanded={paperOpen}
          onClick={() => setPaperOpen(!paperOpen)}
        >
          ?
        </button>
        {paperOpen ? (
          <p className="ila-calculator-paper" role="status">
            {paper}
          </p>
        ) : null}
      </div>
    </div>
  );
}
