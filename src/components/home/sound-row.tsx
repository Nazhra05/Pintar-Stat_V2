"use client";

import { useMuted } from "@/components/langkah/ila/sound";

/** The same switch as in the instruction of a Langkah, where it is hard to find in a hurry. */
export function SoundRow() {
  const [muted, toggle] = useMuted();
  return (
    <button type="button" role="switch" aria-checked={!muted} onClick={toggle}>
      <span>Suara saat belajar</span>
      <strong>{muted ? "Mati" : "Nyala"}</strong>
    </button>
  );
}
