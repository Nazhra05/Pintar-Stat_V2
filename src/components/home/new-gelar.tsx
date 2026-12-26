"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { NEW_GELAR_COOKIE, gelarHref } from "@/domain/learning/kelas-meta";

/** The Kelas whose new Gelar waits to be celebrated, if any. Asking takes it away, so it is celebrated once. */
export function takeNewGelar(): number | null {
  const kelas = new RegExp(`(?:^|; )${NEW_GELAR_COOKIE}=(\\d+)`).exec(document.cookie)?.[1];
  if (kelas === undefined) return null;
  document.cookie = `${NEW_GELAR_COOKIE}=; path=/; max-age=0`;
  return Number(kelas);
}

/** For who left the last Langkah of a Kelas without "Lanjut": leads to the celebration all the same. */
export function NewGelar() {
  const router = useRouter();
  useEffect(() => {
    const kelas = takeNewGelar();
    if (kelas !== null) router.replace(gelarHref(kelas));
  }, [router]);
  return null;
}
