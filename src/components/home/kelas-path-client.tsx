"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { StepIcon } from "@/components/icons/step-icons";
import { getKelasTheme, kelasHref, type StepKey } from "@/domain/learning/kelas-meta";
import { langkahHref } from "@/domain/learning/langkah-catalog";
import type { PathStepStatus } from "@/domain/learning/learner-path";
import { DetailSheet } from "./detail-sheet";
import "./beranda.css";

export interface KelasPathStep {
  readonly position: number;
  readonly name: string;
  readonly status: PathStepStatus;
  readonly stepKey: StepKey | null;
  readonly built: boolean;
  readonly rule: string | null;
  readonly learned: string | null;
}

export interface KelasPathClientProps {
  readonly kelasPosition: number;
  readonly kelasName: string;
  readonly kelasTitle: string;
  readonly partLabel: string | null;
  readonly goal: string | null;
  readonly steps: readonly KelasPathStep[];
  readonly prevCourse: { readonly position: number; readonly name: string } | null;
  readonly nextCourse: { readonly position: number; readonly name: string } | null;
}

function InfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.1" />
      <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function CheckBadgeIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockBadgeIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2.5" stroke="currentColor" strokeWidth="2.5" />
      <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function KelasPathClient({
  kelasPosition,
  kelasName,
  kelasTitle,
  partLabel,
  goal,
  steps,
  prevCourse,
  nextCourse,
}: KelasPathClientProps) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [activeSheetStep, setActiveSheetStep] = useState<KelasPathStep | null>(null);

  const theme = getKelasTheme(kelasPosition);
  const themeStyle = {
    "--kelas-accent": theme.accent,
    "--kelas-deep": theme.deep,
    "--kelas-soft": theme.soft,
    "--kelas-border": theme.border,
  } as CSSProperties;

  const done = steps.filter((s) => s.status === "done").length;
  const total = steps.length;
  const allDone = total > 0 && done === total;

  return (
    <div className="bd-path-wrap" style={themeStyle}>
      {/* Top utility navigation */}
      <div className="bd-path-util-row">
        <Link className="bd-path-back" href="/belajar" aria-label="Kembali ke katalog Belajar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Katalog Belajar</span>
        </Link>

        <button
          type="button"
          className="bd-guide-btn"
          onClick={() => setGuideOpen(true)}
          aria-label="Panduan Kelas"
        >
          <InfoIcon />
          <span>Panduan</span>
        </button>
      </div>

      {/* Themed Class Hero Banner (ClassIllustration, distinct from Langkah icons below) */}
      <header className="bd-path-hero">
        <div className="bd-path-hero-copy">
          {partLabel ? <span className="bd-subject-chip">{partLabel}</span> : null}
          <h1 className="bd-path-hero-title">{kelasName}</h1>
          {goal ? <p className="bd-path-hero-goal">{goal}</p> : null}

          <div className="bd-path-hero-meta">
            <span className="bd-gelar-tag">
              {allDone ? `Gelar diraih: ${kelasTitle}` : `Gelar: ${kelasTitle}`}
            </span>
            <span className="bd-pip-count">{done}/{total} selesai</span>
          </div>

          <div
            className="bd-pip-track bd-pip-track--chunky"
            role="progressbar"
            aria-label={`Kemajuan ${kelasName}`}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
          >
            {steps.map((step) => (
              <span
                key={step.position}
                className={`bd-pip bd-pip--chunky ${step.status === "done" ? "bd-pip--done" : step.status === "current" ? "bd-pip--current" : ""}`}
              />
            ))}
          </div>
        </div>

        <div className="bd-path-hero-art" aria-hidden="true">
          <ClassIllustration position={kelasPosition} size={156} className="bd-class-hero-img" />
        </div>
      </header>

      {/* Connected Illustrated Langkah Journey */}
      <ol className="bd-journey" aria-label={`Urutan Langkah ${kelasName}`}>
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const stepNo = String(step.position).padStart(2, "0");

          if (step.status === "current") {
            return (
              <li key={step.position} className="bd-journey-item">
                <div className="bd-journey-rail-col" aria-hidden="true">
                  <span className="bd-journey-dot bd-journey-dot--current" />
                  {!isLast ? <span className="bd-journey-line" /> : null}
                </div>

                <div className="bd-journey-active-card">
                  <div className="bd-journey-active-art" aria-hidden="true">
                    <StepIcon stepKey={step.stepKey} size={124} className="bd-step-active-svg" />
                  </div>
                  <div className="bd-journey-active-copy">
                    <span className="bd-journey-kicker">Langkah {stepNo} dari {String(total).padStart(2, "0")}</span>
                    <h2 className="bd-journey-active-title">{step.name}</h2>
                    {step.built ? (
                      <Link
                        className="bd-btn bd-journey-cta"
                        href={langkahHref(kelasPosition, step.position)}
                      >
                        {index === 0 ? "Mulai Langkah →" : "Lanjutkan →"}
                      </Link>
                    ) : (
                      <span className="bd-plain-count">Segera hadir</span>
                    )}
                  </div>
                </div>
              </li>
            );
          }

          return (
            <li key={step.position} className="bd-journey-item">
              <div className="bd-journey-rail-col" aria-hidden="true">
                <span className={`bd-journey-dot bd-journey-dot--${step.status}`}>
                  {step.status === "done" ? <CheckBadgeIcon /> : <LockBadgeIcon />}
                </span>
                {!isLast ? (
                  <span
                    className={`bd-journey-line ${step.status === "done" ? "bd-journey-line--done" : ""}`}
                  />
                ) : null}
              </div>

              <button
                type="button"
                className={`bd-journey-row bd-journey-row--${step.status}`}
                onClick={() => setActiveSheetStep(step)}
                aria-label={`${step.name}, ${step.status === "done" ? "selesai" : "terkunci"}`}
              >
                <span className="bd-journey-art" aria-hidden="true">
                  <StepIcon
                    stepKey={step.stepKey}
                    size={88}
                    muted={step.status === "upcoming"}
                    className="bd-step-row-svg"
                  />
                </span>

                <span className="bd-journey-body">
                  <span className="bd-journey-kicker">Langkah {stepNo}</span>
                  <span className="bd-journey-title">{step.name}</span>
                  <span className="bd-journey-snippet">
                    {step.status === "done" && step.rule
                      ? step.rule
                      : "Selesaikan Langkah sebelumnya untuk membuka materi ini."}
                  </span>
                </span>

                <span className="bd-journey-cue" aria-hidden="true">
                  {step.status === "done" ? "Ulangi →" : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {prevCourse || nextCourse ? (
        <nav className="bd-path-pager" aria-label="Pindah Kelas">
          {prevCourse ? (
            <Link className="bd-quiet-link" href={kelasHref(prevCourse.position)}>
              ← {prevCourse.name}
            </Link>
          ) : (
            <span />
          )}
          {nextCourse ? (
            <Link className="bd-quiet-link" href={kelasHref(nextCourse.position)}>
              {nextCourse.name} →
            </Link>
          ) : null}
        </nav>
      ) : null}

      <DetailSheet
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        eyebrow={partLabel ?? "Panduan Kelas"}
        title={kelasName}
        icon={<ClassIllustration position={kelasPosition} size={136} />}
        footer={
          <div className="ds-footer-links">
            {prevCourse ? (
              <Link className="bd-btn bd-btn--secondary" href={kelasHref(prevCourse.position)} onClick={() => setGuideOpen(false)}>
                ← Sebelumnya
              </Link>
            ) : null}
            {nextCourse ? (
              <Link className="bd-btn" href={kelasHref(nextCourse.position)} onClick={() => setGuideOpen(false)}>
                Kelas berikutnya →
              </Link>
            ) : (
              <button type="button" className="bd-btn" onClick={() => setGuideOpen(false)}>
                Mengerti
              </button>
            )}
          </div>
        }
      >
        <div className="ds-meta-row">
          <span className={`bd-status-text ${allDone ? "bd-status-text--done" : ""}`}>
            {allDone ? `Gelar diraih: ${kelasTitle}` : `Gelar: ${kelasTitle}`}
          </span>
          <span className="bd-plain-count">{done}/{total} selesai</span>
        </div>
        {goal ? <p className="ds-copy">{goal}</p> : null}
        <p className="ds-note">
          Setiap Langkah berlangsung 2 sampai 4 menit dan dapat diulang kapan saja tanpa penilaian.
        </p>
      </DetailSheet>

      <DetailSheet
        open={activeSheetStep !== null}
        onClose={() => setActiveSheetStep(null)}
        eyebrow={activeSheetStep ? `Langkah ${activeSheetStep.position}` : undefined}
        title={activeSheetStep?.name ?? ""}
        icon={
          activeSheetStep ? (
            <StepIcon
              stepKey={activeSheetStep.stepKey}
              size={128}
              muted={activeSheetStep.status === "upcoming"}
            />
          ) : null
        }
        footer={
          activeSheetStep && activeSheetStep.status !== "upcoming" && activeSheetStep.built ? (
            <Link
              className="bd-btn ds-footer-cta"
              href={langkahHref(kelasPosition, activeSheetStep.position)}
            >
              Ulangi Langkah
            </Link>
          ) : (
            <button
              type="button"
              className="bd-btn bd-btn--secondary ds-footer-cta"
              onClick={() => setActiveSheetStep(null)}
            >
              Tutup
            </button>
          )
        }
      >
        {activeSheetStep ? (
          <>
            <div className="ds-meta-row">
              <span
                className={`bd-status-text ${activeSheetStep.status === "done" ? "bd-status-text--done" : ""}`}
              >
                {activeSheetStep.status === "done" ? "Selesai" : "Terkunci"}
              </span>
            </div>

            {activeSheetStep.status === "done" && activeSheetStep.rule ? (
              <>
                <p className="ds-rule-box">{activeSheetStep.rule}</p>
                {activeSheetStep.learned ? (
                  <p className="ds-note">Kamu baru belajar: {activeSheetStep.learned}</p>
                ) : null}
              </>
            ) : (
              <p className="ds-copy">
                Selesaikan Langkah sebelumnya di {kelasName} untuk membuka materi ini.
              </p>
            )}
          </>
        ) : null}
      </DetailSheet>
    </div>
  );
}
