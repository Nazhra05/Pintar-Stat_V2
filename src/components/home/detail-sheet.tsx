"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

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
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // Focus moves into the dialog and returns to what opened it. This depends on `open` only:
  // callers pass a new `onClose` on every render.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    return () => opener?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !panel.current) return;
      // Tab stays inside: from either end it wraps to the other.
      const stops = panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex='0']");
      const edge = event.shiftKey ? stops[0] : stops[stops.length - 1];
      const active = document.activeElement;
      // A click on plain text puts the focus on the panel itself, not on one of the stops.
      if (active === edge || active === panel.current || !panel.current.contains(active)) {
        event.preventDefault();
        stops[event.shiftKey ? stops.length - 1 : 0].focus();
      }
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
        ref={panel}
        className="ds-panel"
        role="dialog"
        tabIndex={-1}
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
            ref={closeButton}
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

        <div className="ds-body" tabIndex={0}>
          {icon ? <div className="ds-icon-stage">{icon}</div> : null}
          {children}
        </div>

        {footer ? <div className="ds-footer">{footer}</div> : null}
      </div>
    </div>
  );
}
