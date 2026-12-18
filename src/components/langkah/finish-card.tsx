"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import type { Takeaway } from "@/domain/learning/langkah-catalog";

export interface FinishCardProps {
  kelas: number;
  langkah: number;
  takeaway: Takeaway;
  /** Where "Lanjut" goes after saving: the next built Langkah, or Beranda. */
  nextHref: string;
  nextLabel: string;
}

// Simpan: the takeaway card goes to Pustaka once the Langkah is saved as done.
export function FinishCard({ kelas, langkah, takeaway, nextHref, nextLabel }: FinishCardProps) {
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const savedRef = useRef<HTMLParagraphElement>(null);

  // The finish button is replaced by links once saved; keep keyboard focus on the result.
  useEffect(() => {
    if (saved) savedRef.current?.focus();
  }, [saved]);

  function finish() {
    setFailed(false);
    startTransition(async () => {
      try {
        await completeLangkah(kelas, langkah);
        setSaved(true);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div className="lk-finish">
      <article className="lk-takeaway" aria-labelledby="lk-takeaway-title">
        <h2 id="lk-takeaway-title" className="lk-takeaway-title">
          {takeaway.title}
        </h2>
        <p className="lk-takeaway-rule">{takeaway.rule}</p>
        <p className="lk-takeaway-learned">Kamu baru belajar: {takeaway.learned}</p>
      </article>

      {saved ? (
        <div className="lk-finish-done" role="status">
          <p ref={savedRef} className="lk-finish-saved" tabIndex={-1}>
            Tersimpan di Pustaka.
          </p>
          <div className="lk-finish-links">
            <Link className="ps-btn" href={nextHref}>
              {nextLabel}
            </Link>
            <Link className="ps-btn ps-btn--secondary" href="/pustaka">
              Buka Pustaka
            </Link>
          </div>
        </div>
      ) : (
        <div className="lk-finish-actions">
          <button type="button" className="ps-btn lk-action" onClick={finish} disabled={pending}>
            {pending ? "Menyimpan…" : `Selesai Langkah ${kelas}.${langkah}`}
          </button>
          {failed ? (
            <p className="lk-feedback lk-feedback--wrong" role="alert">
              Belum tersimpan. Periksa koneksi, lalu tekan tombolnya lagi.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
