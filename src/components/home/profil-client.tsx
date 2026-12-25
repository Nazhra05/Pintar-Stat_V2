"use client";

import Link from "next/link";
import { useState } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { getKelasMeta, kelasHref, kelasVars } from "@/domain/learning/kelas-meta";
import type { CourseOverview, PathStepStatus } from "@/domain/learning/learner-path";
import { DetailSheet } from "./detail-sheet";
import { Icon } from "./icon";
import "./beranda.css";

function StepStateIcon({ status }: { readonly status: PathStepStatus }) {
  if (status === "done") {
    return (
      <span className="ds-step-mark ds-step-mark--done" aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  if (status === "current") {
    return <span className="ds-step-mark ds-step-mark--current" aria-hidden="true" />;
  }
  return <span className="ds-step-mark ds-step-mark--upcoming" aria-hidden="true" />;
}

export function ProfilSettings({ lastActiveLabel }: { readonly lastActiveLabel: string }) {
  const [open, setOpen] = useState(false);
  const [clearedMsg, setClearedMsg] = useState<string | null>(null);

  function handleClearLessonCache() {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith("ila-progress:")) {
          keysToRemove.push(key);
        }
      }
      for (const key of keysToRemove) {
        window.localStorage.removeItem(key);
      }
      setClearedMsg(
        keysToRemove.length > 0
          ? `${keysToRemove.length} posisi layar dihapus. Langkah yang selesai tetap tersimpan.`
          : "Tidak ada posisi layar yang tersimpan.",
      );
    } catch {
      setClearedMsg("Penyimpanan peramban tidak dapat diakses saat ini.");
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        <span>Pengaturan</span>
        <Icon name="next" />
      </button>

      <DetailSheet open={open} onClose={() => setOpen(false)} title="Pengaturan">
        <p className="ds-copy">Terakhir belajar: {lastActiveLabel}</p>
        <p className="ds-copy">
          Perangkat ini mengingat layar terakhirmu di tiap Langkah. Kalau dihapus, Langkah dimulai lagi dari layar pertama.
          Langkah yang selesai tidak hilang.
        </p>
        <button type="button" className="bd-btn bd-btn--secondary" onClick={handleClearLessonCache}>
          Hapus posisi layar
        </button>
        {clearedMsg ? (
          <p className="ds-rule-box" role="status" aria-live="polite">
            {clearedMsg}
          </p>
        ) : null}
      </DetailSheet>
    </>
  );
}

/** One Gelar per Kelas: in color once it is earned, with a bar while its Kelas is under way. */
export function ProfilGelar({ overview }: { readonly overview: CourseOverview }) {
  const [selected, setSelected] = useState<number | null>(null);
  const gelar = overview.map(({ position, name, title, steps }) => {
    const done = steps.filter(({ status }) => status === "done").length;
    const isEarned = steps.length > 0 && done === steps.length;
    const isUnderWay = !isEarned && steps.some(({ status }) => status !== "upcoming");
    return { position, name, title, steps, done, isEarned, isUnderWay };
  });
  const shown = gelar.find(({ position }) => position === selected);

  return (
    <>
      <ul className="bd-gelar">
        {gelar.map(({ position, title, steps, done, isEarned, isUnderWay }) => (
          <li key={position} style={kelasVars(position)}>
            <button
              type="button"
              className={isEarned || isUnderWay ? "" : "bd-gelar-locked"}
              onClick={() => setSelected(position)}
            >
              <ClassIllustration position={position} size={88} muted={!isEarned} />
              <span>
                {title}
                {isEarned ? <Icon name="check" /> : null}
                <span className="bd-sr">{isEarned ? ", diraih" : isUnderWay ? ", sedang ditempuh" : ", terkunci"}</span>
              </span>
              {isUnderWay ? (
                <span className="bd-bar" aria-hidden="true">
                  <span style={{ width: `${(done / steps.length) * 100}%` }} />
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>

      <DetailSheet
        open={shown !== undefined}
        onClose={() => setSelected(null)}
        title={shown?.title ?? ""}
        icon={shown ? <ClassIllustration position={shown.position} size={136} muted={!shown.isEarned} /> : null}
        footer={
          shown ? (
            <Link className="bd-btn ds-footer-cta" href={kelasHref(shown.position)}>
              Buka Kelas
            </Link>
          ) : null
        }
      >
        {shown ? (
          <>
            <p className="ds-copy">
              {shown.isEarned ? "Kamu meraihnya di" : "Kamu meraihnya setelah menyelesaikan"} Kelas <strong>{shown.name}</strong>.{" "}
              {getKelasMeta(shown.position)?.goal}
            </p>
            <ul className="ds-step-list">
              {shown.steps.map((step) => (
                <li key={step.position} className="ds-step-row">
                  <StepStateIcon status={step.status} />
                  <span>{step.name}</span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </DetailSheet>
    </>
  );
}
