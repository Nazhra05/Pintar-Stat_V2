"use client";

/** The answer controls of an `explicit_commit` question. The dock of `IlaShell` holds Periksa and the feedback. */

export type AnswerStatus = "idle" | "wrong" | "right";

export function IlaChoiceList({
  label,
  options,
  selectedId,
  status,
  onSelect,
}: {
  readonly label: string;
  readonly options: readonly { readonly id: string; readonly label: string }[];
  readonly selectedId: string | null;
  readonly status: AnswerStatus;
  readonly onSelect: (id: string) => void;
}) {
  return (
    <div className="ila-choice-list" role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const isSelected = option.id === selectedId;
        const tone = status === "idle" ? "selected" : status;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={status !== "idle"}
            className={`ila-choice-card ${isSelected ? `ila-choice-card--${tone}` : ""}`}
            onClick={() => onSelect(option.id)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** A number the learner works out. Read `value` with `parseIdNumber` (comma for decimals). */
export function IlaNumberAnswer({
  id,
  label,
  unit,
  value,
  status,
  onChange,
}: {
  readonly id: string;
  readonly label: string;
  readonly unit: string;
  readonly value: string;
  readonly status: AnswerStatus;
  readonly onChange: (value: string) => void;
}) {
  return (
    <div className="ila-number">
      <label className="ila-number-label" htmlFor={id}>
        {label}
      </label>
      <div className="ila-number-row">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className={`ila-number-input ${status === "idle" ? "" : `ila-number-input--${status}`}`}
          value={value}
          disabled={status !== "idle"}
          onChange={(event) => onChange(event.target.value)}
        />
        <span className="ila-number-unit">{unit}</span>
      </div>
    </div>
  );
}
