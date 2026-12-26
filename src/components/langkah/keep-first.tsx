"use client";

import { useState, type ReactNode } from "react";

/**
 * Shows what it got first, whatever comes later. Saving a Langkah refreshes its page, and the page then no longer
 * knows that this Langkah was just finished, so the way on to a new Gelar would be gone. Give it a `key`.
 */
export function KeepFirst({ children }: { readonly children: ReactNode }) {
  const [first] = useState(children);
  return first;
}
