"use client";

import Link from "next/link";
import { useHasDataku } from "@/domain/learning/dataku-store";

/** Dataku lives in the browser: on another device the learner works on an example, and must know it. */
export function DatakuNotice() {
  const hasDataku = useHasDataku();
  if (hasDataku) return null;
  return (
    <p className="ila-notice">
      Dataku belum ada di perangkat ini, jadi yang tampil adalah contoh dari Dinas Kesehatan.{" "}
      <Link href="/belajar/kelas-4/langkah-2">Pilih Dataku di Kelas 4</Link>
    </p>
  );
}
