import type { IlaHint } from "./ila-shell";

export function HintText({ hint }: { readonly hint: IlaHint }) {
  return (
    <div className="ila-hint">
      <BulbIcon />
      <div>
        <p>{hint.explain}</p>
        <p className="ila-hint-ask">{hint.ask}</p>
      </div>
    </div>
  );
}

export function BulbIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 16.5c0-2-2.7-3.4-2.7-7a6.2 6.2 0 0 1 12.4 0c0 3.6-2.7 5-2.7 7Z"
        fill="var(--color-yellow)"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M9.5 20.5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
