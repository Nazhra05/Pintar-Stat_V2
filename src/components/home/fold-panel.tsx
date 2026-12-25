"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "./icon";

/** A white panel that opens below its title, as the Jalur panels on Belajar do. */
export function FoldPanel({
  title,
  about,
  art,
  style,
  startsOpen = false,
  children,
}: {
  readonly title: string;
  /** One line on what is inside. */
  readonly about?: string;
  readonly art: ReactNode;
  readonly style: CSSProperties;
  readonly startsOpen?: boolean;
  readonly children: ReactNode;
}) {
  const [open, setOpen] = useState(startsOpen);
  const id = useId();
  return (
    <section className={`bd-panel bd-fold ${open ? "bd-fold--open" : ""}`} style={style}>
      <h2>
        <button type="button" className="bd-fold-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {art}
          <span>
            {title}
            {about ? <span className="bd-fold-about">{about}</span> : null}
          </span>
          <Icon name="chevron" className="bd-fold-chevron" />
        </button>
      </h2>
      <div className="bd-fold-body" id={id}>
        <div>{children}</div>
      </div>
    </section>
  );
}
