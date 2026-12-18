"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import type { Takeaway } from "@/domain/learning/langkah-catalog";
import type { LangkahAction } from "./langkah-frame";

/**
 * Simpan: saving the Langkah as done. `action` is the primary button for the dock: it saves,
 * and once saved it becomes the link to the next Langkah (DESIGN.md section 1).
 */
export function useFinishLangkah(kelas: number, langkah: number, nextHref: string, nextLabel: string) {
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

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

  const action: LangkahAction = saved
    ? { label: nextLabel, href: nextHref }
    : { label: pending ? "Menyimpan…" : `Selesai Langkah ${kelas}.${langkah}`, onClick: finish, disabled: pending };
  return { saved, failed, action };
}

function TakeawayCard({ takeaway }: { takeaway: Takeaway }) {
  return (
    <article className="lk-takeaway" aria-labelledby="lk-takeaway-title">
      <h2 id="lk-takeaway-title" className="lk-takeaway-title">
        {takeaway.title}
      </h2>
      <p className="lk-takeaway-rule">{takeaway.rule}</p>
      <p className="lk-takeaway-learned">Kamu baru belajar: {takeaway.learned}</p>
    </article>
  );
}

const FAILED_TEXT = "Belum tersimpan. Periksa koneksi, lalu tekan tombolnya lagi.";

/** Keyboard focus goes to "Tersimpan di Pustaka." once saved, because the save button is gone. */
function useSavedFocus(saved: boolean) {
  const savedRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (saved) savedRef.current?.focus();
  }, [saved]);
  return savedRef;
}

/** Simpan on the 0.1 pattern: the takeaway and the save result; the button is the dock's action. */
export function FinishSummary({ takeaway, saved, failed }: { takeaway: Takeaway; saved: boolean; failed: boolean }) {
  const savedRef = useSavedFocus(saved);
  return (
    <div className="lk-finish">
      <TakeawayCard takeaway={takeaway} />
      {saved ? (
        <div className="lk-finish-done" role="status">
          <p ref={savedRef} className="lk-finish-saved" tabIndex={-1}>
            Tersimpan di Pustaka.
          </p>
          <Link className="ps-btn ps-btn--secondary" href="/pustaka">
            Buka Pustaka
          </Link>
        </div>
      ) : failed ? (
        <p className="lk-feedback lk-feedback--wrong" role="alert">
          {FAILED_TEXT}
        </p>
      ) : null}
    </div>
  );
}

export interface FinishCardProps {
  kelas: number;
  langkah: number;
  takeaway: Takeaway;
  /** Where "Lanjut" goes after saving: the next built Langkah, or Beranda. */
  nextHref: string;
  nextLabel: string;
}

/** Simpan for 0.2 and 0.3, kept until they are rebuilt on the 0.1 pattern: the button sits in the stage. */
export function FinishCard({ kelas, langkah, takeaway, nextHref, nextLabel }: FinishCardProps) {
  const { saved, failed, action } = useFinishLangkah(kelas, langkah, nextHref, nextLabel);
  const savedRef = useSavedFocus(saved);

  return (
    <div className="lk-finish">
      <TakeawayCard takeaway={takeaway} />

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
          <button type="button" className="ps-btn lk-action" onClick={action.onClick} disabled={action.disabled}>
            {action.label}
          </button>
          {failed ? (
            <p className="lk-feedback lk-feedback--wrong" role="alert">
              {FAILED_TEXT}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
