import Link from "next/link";

export interface FocusHeaderProps {
  backHref: string;
  backLabel: string;
  label: string;
  currentStep: number;
  totalSteps: number;
}

// Mode C: distraction-free focus bar for a Langkah.
export function FocusHeader({ backHref, backLabel, label, currentStep, totalSteps }: FocusHeaderProps) {
  return (
    <header className="ps-focus-bar" aria-label="Bilah fokus belajar">
      <div className="ps-focus-inner">
        <Link className="ps-focus-back" href={backHref}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{backLabel}</span>
        </Link>

        <div className="ps-focus-center">
          <span className="ps-focus-step-label">{label}</span>
          <div
            className="ps-focus-track"
            role="progressbar"
            aria-label="Kemajuan Langkah"
            aria-valuetext={`Layar ${currentStep} dari ${totalSteps}`}
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={currentStep}
          >
            {Array.from({ length: totalSteps }, (_, index) => {
              const n = index + 1;
              const state = n < currentStep ? " ps-focus-seg--done" : n === currentStep ? " ps-focus-seg--current" : "";
              return <span key={n} className={`ps-focus-seg${state}`} />;
            })}
          </div>
        </div>

        <div className="ps-focus-right" />
      </div>
    </header>
  );
}
