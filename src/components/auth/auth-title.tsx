"use client";

import { useEffect, useRef } from "react";

// The title shown before this one in the same document; null on a full page load.
let shownTitle: string | null = null;

/** Page title that takes the focus when a link or form brings up another auth screen. */
export function AuthTitle({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (shownTitle !== null && shownTitle !== children) ref.current?.focus({ preventScroll: true });
    shownTitle = children;
  }, [children]);

  return (
    <h1 ref={ref} className="au-title" tabIndex={-1}>
      {children}
    </h1>
  );
}
