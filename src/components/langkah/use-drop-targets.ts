"use client";

import { useRef, useState } from "react";
import { dropTarget } from "./drop-target";

/**
 * Drag any object onto any set of named targets (DESIGN.md "Signifiers"). The target is the one
 * the dragged element covers most, so a drop just outside it still counts. Content-free: the
 * caller decides what the objects and targets are and what a drop means.
 */
export function useDropTargets<K extends string>() {
  const targets = useRef<Partial<Record<K, Element | null>>>({});
  const [over, setOver] = useState<K | null>(null);

  function targetUnder(el: Element | null): K | null {
    if (!el) return null;
    const rects = {} as Record<K, DOMRect | undefined>;
    for (const key of Object.keys(targets.current) as K[]) rects[key] = targets.current[key]?.getBoundingClientRect();
    return dropTarget(el.getBoundingClientRect(), rects);
  }

  return {
    /** Ref callback for a target element. */
    target: (key: K) => (el: Element | null) => {
      targets.current[key] = el;
    },
    /** The target the object is over right now, for its "lit" state. */
    over,
    /** Call while dragging. */
    track: (el: Element | null) => {
      const now = targetUnder(el);
      setOver((prev) => (prev === now ? prev : now));
    },
    /** Call when the drag ends; returns the target it was dropped on, or null. */
    release: (el: Element | null): K | null => {
      setOver(null);
      return targetUnder(el);
    },
  };
}

/** onPointerDown for a `.lk-object`: it shrinks toward the point the learner holds. */
export function markGrabPoint(e: { currentTarget: HTMLElement; clientX: number; clientY: number }) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--grab-x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--grab-y", `${e.clientY - r.top}px`);
}
