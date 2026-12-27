"use client";

import Link from "next/link";
import { useDataku } from "./dataku-provider";

/** Who has chosen no Dataku yet works on an example, and must know it. */
export function DatakuNotice() {
  const { hasDataku } = useDataku();
  if (hasDataku) return null;
  return (
    <p className="ila-notice">
      Dataku belum ada, jadi yang tampil adalah contoh dari Dinas Kesehatan.{" "}
      <Link href="/belajar/kelas-4/langkah-2">Pilih Dataku di Kelas 4</Link>
    </p>
  );
}
