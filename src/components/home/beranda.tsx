import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ClassIllustration, EditorialIllustration } from "@/components/icons/class-illustration";
import { StepIcon } from "@/components/icons/step-icons";
import { BottomBar } from "@/components/shell/bottom-bar";
import { shortOpdName } from "@/components/shell/nav-items";
import { Navbar } from "@/components/shell/navbar";
import { getKelasTheme, kelasHref, makeStepKey } from "@/domain/learning/kelas-meta";
import { builtLangkah, langkahHref } from "@/domain/learning/langkah-catalog";
import type { CourseOverview, LearnerPath } from "@/domain/learning/learner-path";
import { Belajar } from "./kelas-views";
import "./beranda.css";

export { Belajar };

export function AppScreen({
  children,
}: {
  fullName?: string;
  opdName?: string;
  children: ReactNode;
}) {
  return (
    <div className="screen">
      <div className="app-frame">
        <Navbar />
        <main className="board-panel">
          <div className="bd-page">{children}</div>
        </main>
      </div>
      <BottomBar />
    </div>
  );
}

function LockUtilityIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2.5" stroke="currentColor" strokeWidth="2.2" />
      <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function CheckUtilityIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function themeVars(position: number): CSSProperties {
  const t = getKelasTheme(position);
  return {
    "--kelas-accent": t.accent,
    "--kelas-deep": t.deep,
    "--kelas-soft": t.soft,
    "--kelas-border": t.border,
  } as CSSProperties;
}

export function Beranda({
  opdName,
  path,
  overview,
  rank,
}: {
  readonly opdName: string;
  readonly path: LearnerPath;
  readonly overview: CourseOverview;
  readonly rank: { readonly rank: number; readonly total: number };
}) {
  const kelas = path.course ?? path.completedCourse;
  const current = kelas?.steps.find((s) => s.status === "current");
  const isAllDone = !current && Boolean(kelas);

  const totalSteps = overview.reduce((sum, c) => sum + c.steps.length, 0);
  const totalDone = overview.reduce(
    (sum, c) => sum + c.steps.filter((s) => s.status === "done").length,
    0,
  );
  const hasStarted = totalDone > 0;
  const currentStepKey =
    kelas && current ? makeStepKey(kelas.position, current.position) : null;

  const heroStyle: CSSProperties = isAllDone
    ? ({
        "--kelas-accent": "#6758E8",
        "--kelas-deep": "#4C3EC4",
        "--kelas-soft": "#F0EEFE",
        "--kelas-border": "#C7C0FA",
      } as CSSProperties)
    : themeVars(kelas?.position ?? 0);

  return (
    <div className="bd-stack-xl">
      {/* 1. Color-Blocked Editorial Learning Hero */}
      {kelas ? (
        <section className="bd-home-hero" style={heroStyle} aria-label="Lanjutkan belajar">
          <div className="bd-home-hero-copy">
            <span className="bd-subject-chip">
              {current ? kelas.name : "Semua Kelas Selesai"}
            </span>
            <h1 className="bd-home-hero-title">
              {current ? current.name : "Semua Kelas Tuntas!"}
            </h1>
            <p className="bd-home-hero-meta">
              {current
                ? `Langkah ${current.position} dari ${kelas.steps.length}`
                : `${totalDone}/${totalSteps} Langkah selesai${path.title ? ` · Gelar ${path.title}` : ""}`}
            </p>
            <div className="bd-home-hero-actions">
              {current && builtLangkah(kelas.position, current.position) ? (
                <Link
                  className="bd-btn"
                  href={langkahHref(kelas.position, current.position)}
                >
                  {hasStarted ? "Lanjutkan Belajar →" : "Mulai Belajar →"}
                </Link>
              ) : (
                <Link className="bd-btn" href="/pustaka">
                  Buka Pustaka →
                </Link>
              )}
              {isAllDone ? (
                <Link className="bd-btn bd-btn--secondary" href="/belajar">
                  Ulangi Kelas
                </Link>
              ) : null}
            </div>
          </div>

          <div className="bd-home-hero-stage" aria-hidden="true">
            <div className="bd-home-hero-aura" />
            {isAllDone ? (
              <EditorialIllustration
                name="beranda-complete"
                size={212}
                className="bd-editorial-hero-img"
              />
            ) : (
              <StepIcon
                stepKey={currentStepKey ?? "0.1"}
                size={168}
                className="bd-step-hero-svg"
              />
            )}
          </div>
        </section>
      ) : (
        <section className="bd-home-hero" style={heroStyle}>
          <h1 className="bd-home-hero-title">Belum ada Kelas yang tersedia.</h1>
        </section>
      )}

      {/* 2. Progress Pulse Band (Real Multi-Color Curriculum Journey + Rank Spotlight) */}
      <section className="bd-pulse-band" aria-label="Ringkasan perjalanan belajar">
        <div className="bd-pulse-journey">
          <div className="bd-pulse-head">
            <div>
              <span className="bd-pulse-kicker">Perjalanan Kurikulum</span>
              <div className="bd-pulse-stat">
                <strong>{totalDone}/{totalSteps}</strong> Langkah tuntas
              </div>
            </div>
            {path.title ? (
              <span className="bd-gelar-pill">{path.title}</span>
            ) : null}
          </div>

          <div className="bd-rainbow-track" aria-hidden="true">
            {overview.map((course) => {
              const t = getKelasTheme(course.position);
              const done = course.steps.filter((s) => s.status === "done").length;
              const pct = course.steps.length > 0 ? Math.round((done / course.steps.length) * 100) : 0;
              return (
                <span
                  key={course.position}
                  className="bd-rainbow-seg"
                  style={{ flex: course.steps.length }}
                  title={`${course.name}: ${done}/${course.steps.length}`}
                >
                  <span
                    className="bd-rainbow-fill"
                    style={{ width: `${pct}%`, background: t.accent }}
                  />
                </span>
              );
            })}
          </div>
        </div>

        <Link className="bd-pulse-rank" href="/peringkat">
          <span className="bd-pulse-rank-num">#{rank.rank}/{rank.total}</span>
          <span className="bd-pulse-rank-copy">
            <span className="bd-pulse-rank-kicker">Peringkat OPD</span>
            <span className="bd-pulse-rank-opd">{shortOpdName(opdName)}</span>
          </span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </section>

      {/* 3. Illustrated Class Showcase (2-Column Color-Tinted Subject Grid) */}
      <section className="bd-section" aria-labelledby="jelajahi-kelas-heading">
        <div className="bd-section-bar">
          <h2 className="bd-section-title" id="jelajahi-kelas-heading">
            Jelajahi Kelas
          </h2>
          <Link className="bd-quiet-link" href="/belajar">
            Lihat Katalog →
          </Link>
        </div>

        <div className="bd-home-class-grid">
          {overview.map((course) => {
            const done = course.steps.filter((s) => s.status === "done").length;
            const total = course.steps.length;
            const allDone = total > 0 && done === total;
            const isLocked = done === 0 && !course.steps.some((s) => s.status === "current");

            return (
              <Link
                key={course.position}
                href={kelasHref(course.position)}
                style={themeVars(course.position)}
                className={`bd-home-class-tile ${isLocked ? "bd-home-class-tile--locked" : ""}`}
              >
                <span className="bd-home-class-art" aria-hidden="true">
                  <ClassIllustration
                    position={course.position}
                    size={96}
                    muted={isLocked}
                    className="bd-class-art-img"
                  />
                </span>

                <span className="bd-home-class-body">
                  <span className="bd-home-class-gelar">{course.title}</span>
                  <span className="bd-home-class-name">{course.name}</span>

                  <span className="bd-pip-row">
                    <span className="bd-pip-track" aria-hidden="true">
                      {course.steps.map((step) => (
                        <span
                          key={step.position}
                          className={`bd-pip ${step.status === "done" ? "bd-pip--done" : step.status === "current" ? "bd-pip--current" : ""}`}
                        />
                      ))}
                    </span>
                    <span className="bd-pip-count">
                      {allDone ? (
                        <span className="bd-done-inline">
                          <CheckUtilityIcon />
                          {done}/{total}
                        </span>
                      ) : isLocked ? (
                        <span className="bd-lock-inline">
                          <LockUtilityIcon />
                          {done}/{total}
                        </span>
                      ) : (
                        `${done}/${total}`
                      )}
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
