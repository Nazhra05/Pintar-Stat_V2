"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * The reserved result area (`.lk-result-slot`, the live region) for a screen that can be taller
 * than the viewport: when `signal` changes to a new result, it scrolls into view above the dock.
 */
export function ResultSlot({ signal, children }: { signal: string | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (signal !== null) ref.current?.scrollIntoView({ block: "nearest" });
  }, [signal]);
  return (
    <div ref={ref} className="lk-result-slot lk-result-slot--scroll" role="status">
      {children}
    </div>
  );
}
