"use client";

import { useEffect, useId, type ReactNode } from "react";

export interface DetailSheetProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly eyebrow?: string;
  readonly icon?: ReactNode;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

export function DetailSheet({
  open,
  onClose,
  title,
  eyebrow,
  icon,
  children,
  footer,
}: DetailSheetProps) {
  const headingId = useId();

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="ds-root" role="presentation">
      <div className="ds-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        className="ds-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
      >
        <div className="ds-handle" aria-hidden="true" />

        <div className="ds-header">
          <div className="ds-header-text">
            {eyebrow ? <span className="ds-eyebrow">{eyebrow}</span> : null}
            <h2 className="ds-title" id={headingId}>
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="ds-close"
            onClick={onClose}
            aria-label="Tutup"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="ds-body">
          {icon ? <div className="ds-icon-stage">{icon}</div> : null}
          {children}
        </div>

        {footer ? <div className="ds-footer">{footer}</div> : null}
      </div>
    </div>
  );
}
