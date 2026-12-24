"use client";

import { useDeskCalculator } from "@/components/langkah/ila/desk-calculator";
import type { Calculator } from "@/domain/learning/calculator";
import "./amount-input.css";

/** A field for a number. While the calculator is open a tap writes down what it says; typing always works. */
export function AmountInput({
  id,
  name,
  className = "",
  value,
  locked,
  framed = false,
  read,
  onChange,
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
  /** Only when the calculator is read in another way */
  readonly read?: (calculator: Calculator) => string | null;
  readonly onChange: (value: string) => void;
}) {
  const { open, take } = useDeskCalculator();
  return (
    <input
      id={id}
      aria-label={name}
      className={`ila-amount ${framed ? "ila-amount--here" : ""} ${className}`}
      type="text"
      // The open calculator is the keyboard; the one of the phone would cover it
      inputMode={open ? "none" : "decimal"}
      autoComplete="off"
      maxLength={8}
      value={value}
      disabled={locked}
      onClick={() => {
        const result = take(read);
        if (result !== null) onChange(result);
      }}
      onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ""))}
    />
  );
}
