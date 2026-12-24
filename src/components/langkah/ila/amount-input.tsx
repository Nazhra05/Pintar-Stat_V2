"use client";

import { calculatorResult, type Calculator } from "@/domain/learning/calculator";
import "./amount-input.css";

/** A field beside the desk calculator: a tap writes down what the calculator says and clears it; typing works as well. */
export function AmountInput({
  id,
  name,
  className = "",
  value,
  locked,
  framed = false,
  calculator,
  onChange,
  onTaken,
}: {
  readonly id?: string;
  /** For a field without a label of its own */
  readonly name?: string;
  /** Only for another size */
  readonly className?: string;
  readonly value: string;
  readonly locked: boolean;
  /** The place the result card is about */
  readonly framed?: boolean;
  readonly calculator: Calculator;
  readonly onChange: (value: string) => void;
  readonly onTaken: () => void;
}) {
  return (
    <input
      id={id}
      aria-label={name}
      className={`ila-amount ${framed ? "ila-amount--here" : ""} ${className}`}
      type="text"
      // The calculator is the keyboard here; the one of the phone would cover it
      inputMode="none"
      autoComplete="off"
      maxLength={8}
      value={value}
      disabled={locked}
      onClick={() => {
        const result = calculatorResult(calculator);
        if (result === null) return;
        onChange(result);
        onTaken();
      }}
      onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ""))}
    />
  );
}
