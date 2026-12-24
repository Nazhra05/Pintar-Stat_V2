"use client";

import { useEffect } from "react";

/**
 * Tells the styles whether the learner moves with the keyboard (`data-keyboard` on <html>).
 * When the app moves the focus itself, the browser guesses whether to show the focus ring, so a
 * button got a ring now and then without a key being pressed. See the rule in `globals.css`.
 */
export function KeyboardFocus() {
  useEffect(() => {
    const root = document.documentElement;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") root.setAttribute("data-keyboard", "");
    };
    const onPointerDown = () => root.removeAttribute("data-keyboard");
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, []);

  return null;
}
