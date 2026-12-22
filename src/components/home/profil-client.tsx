"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { useDataku } from "@/domain/learning/dataku-store";
import { getKelasTheme, kelasHref, type StepKey } from "@/domain/learning/kelas-meta";
import type { PathStepStatus } from "@/domain/learning/learner-path";
import { DetailSheet } from "./detail-sheet";
import "./beranda.css";

export interface ProfilBadgeItem {
  readonly position: number;
  readonly name: string;
  readonly title: string;
  readonly goal: string | null;
  readonly iconKey: StepKey | null;
  readonly done: number;
  readonly total: number;
  readonly allDone: boolean;
  readonly isLocked: boolean;
  readonly steps: readonly {
    readonly position: number;
    readonly name: string;
    readonly status: PathStepStatus;
  }[];
}

function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="2" />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckMiniIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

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

export function ProfilSettingsTrigger({
  fullOpdName,
  lastActiveLabel,
}: {
  readonly fullOpdName: string;
  readonly lastActiveLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [dataku] = useDataku();
  const [clearedMsg, setClearedMsg] = useState<string | null>(null);

  const filledStandarCount = Object.values(dataku.standarData).filter(
    (v) => v.trim().length > 0,
  ).length;
  const hasDataku = dataku.daftarDataFilled || filledStandarCount > 0;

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
          ? `${keysToRemove.length} posisi layar lokal dibersihkan. Progres di server tetap aman.`
          : "Tidak ada posisi layar lokal yang tersimpan.",
      );
    } catch {
      setClearedMsg("Penyimpanan peramban tidak dapat diakses saat ini.");
    }
  }

  return (
    <>
      <button
        type="button"
        className="bd-settings-btn"
        onClick={() => setOpen(true)}
        aria-label="Pengaturan"
        title="Pengaturan & Dataku"
      >
        <GearIcon />
      </button>

      <DetailSheet
        open={open}
        onClose={() => setOpen(false)}
        eyebrow="Profil & Perangkat"
        title="Pengaturan & Dataku"
      >
        <div className="ds-section">
          <h3 className="ds-section-label">Identitas</h3>
          <p className="ds-copy">{fullOpdName}</p>
          <p className="ds-note">Terakhir belajar: {lastActiveLabel}</p>
        </div>

        <div className="ds-section">
          <h3 className="ds-section-label">Dataku Aktif</h3>
          {hasDataku ? (
            <>
              <p className="ds-copy">{dataku.name}</p>
              <p className="ds-note">
                Jadwal: {dataku.schedule || "Belum diisi"} · Standar Data: {filledStandarCount}/5
              </p>
              <div className="ds-inline-links">
                <Link className="bd-quiet-link" href={kelasHref(4)} onClick={() => setOpen(false)}>
                  Kelas 4 →
                </Link>
                <Link className="bd-quiet-link" href={kelasHref(5)} onClick={() => setOpen(false)}>
                  Kelas 5 →
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="ds-note">
                Belum ada dataset OPD yang dipilih. Pilih di Kelas 4 agar tersimpan di Pustaka.
              </p>
              <Link className="bd-quiet-link" href={kelasHref(4)} onClick={() => setOpen(false)}>
                Buka Kelas 4 →
              </Link>
            </>
          )}
        </div>

        <div className="ds-section">
          <h3 className="ds-section-label">Cache Peramban</h3>
          <p className="ds-note">
            Hapus posisi layar belajar sementara di perangkat ini tanpa menghapus Langkah yang selesai.
          </p>
          <button
            type="button"
            className="bd-btn bd-btn--secondary"
            onClick={handleClearLessonCache}
          >
            Bersihkan cache layar belajar
          </button>
          {clearedMsg ? (
            <p className="ds-rule-box" role="status" aria-live="polite">
              {clearedMsg}
            </p>
          ) : null}
        </div>
      </DetailSheet>
    </>
  );
}

export function ProfilMasteryShelf({
  badges,
}: {
  readonly badges: readonly ProfilBadgeItem[];
}) {
  const [selected, setSelected] = useState<ProfilBadgeItem | null>(null);

  return (
    <>
      <div className="bd-trophy-grid">
        {badges.map((badge) => {
          const t = getKelasTheme(badge.position);
          const style = {
            "--kelas-accent": t.accent,
            "--kelas-deep": t.deep,
            "--kelas-soft": t.soft,
            "--kelas-border": t.border,
          } as CSSProperties;

          return (
            <button
              key={badge.position}
              type="button"
              style={style}
              className={`bd-trophy-card ${badge.isLocked ? "bd-trophy-card--locked" : ""}`}
              onClick={() => setSelected(badge)}
            >
              <span className="bd-trophy-art" aria-hidden="true">
                <ClassIllustration
                  position={badge.position}
                  size={104}
                  muted={badge.isLocked}
                />
                {badge.allDone ? (
                  <span className="bd-trophy-coin">
                    <CheckMiniIcon />
                  </span>
                ) : null}
              </span>

              <span className="bd-trophy-body">
                <span className="bd-trophy-title">{badge.title}</span>
                <span className="bd-trophy-class">{badge.name}</span>
                <span className="bd-pip-row">
                  <span className="bd-pip-track" aria-hidden="true">
                    {badge.steps.map((step) => (
                      <span
                        key={step.position}
                        className={`bd-pip ${step.status === "done" ? "bd-pip--done" : step.status === "current" ? "bd-pip--current" : ""}`}
                      />
                    ))}
                  </span>
                  <span className="bd-pip-count">
                    {badge.done}/{badge.total}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <DetailSheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        eyebrow={selected ? selected.name : undefined}
        title={selected?.title ?? ""}
        icon={
          selected ? (
            <ClassIllustration
              position={selected.position}
              size={136}
              muted={selected.isLocked}
            />
          ) : null
        }
        footer={
          selected ? (
            <Link
              className="bd-btn ds-footer-cta"
              href={kelasHref(selected.position)}
              onClick={() => setSelected(null)}
            >
              Buka Kelas
            </Link>
          ) : null
        }
      >
        {selected ? (
          <>
            <div className="ds-meta-row">
              <span className={`bd-status-text ${selected.allDone ? "bd-status-text--done" : ""}`}>
                {selected.allDone ? "Diraih" : selected.isLocked ? "Terkunci" : "Sedang ditempuh"}
              </span>
              <span className="bd-plain-count">
                {selected.done}/{selected.total} selesai
              </span>
            </div>

            {selected.goal ? <p className="ds-copy">{selected.goal}</p> : null}

            <ul className="ds-step-list">
              {selected.steps.map((step) => (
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
