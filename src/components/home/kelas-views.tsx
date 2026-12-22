import Link from "next/link";
import type { CSSProperties } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { getKelasMeta, getKelasTheme, kelasHref } from "@/domain/learning/kelas-meta";
import type { CourseOverview } from "@/domain/learning/learner-path";
import "./beranda.css";

type Course = CourseOverview[number];

function themeVars(position: number): CSSProperties {
  const t = getKelasTheme(position);
  return {
    "--kelas-accent": t.accent,
    "--kelas-deep": t.deep,
    "--kelas-soft": t.soft,
    "--kelas-border": t.border,
  } as CSSProperties;
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2.5" stroke="currentColor" strokeWidth="2.2" />
      <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CatalogRing({ done, total }: { readonly done: number; readonly total: number }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const ratio = total > 0 ? Math.min(1, done / total) : 0;
  const dash = c * ratio;

  return (
    <div className="bd-ring-badge" aria-label={`Selesai ${done} dari ${total} Langkah`}>
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r={r} fill="none" stroke="#E6EEF5" strokeWidth="7" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke={done === total && total > 0 ? "#36B9A0" : "#009FE3"}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          transform="rotate(-90 36 36)"
        />
      </svg>
      <span className="bd-ring-label">{done}/{total}</span>
    </div>
  );
}

function FeatureRowCard({ course }: { readonly course: Course }) {
  const meta = getKelasMeta(course.position);
  const done = course.steps.filter((s) => s.status === "done").length;
  const total = course.steps.length;
  const allDone = total > 0 && done === total;
  const isLocked = done === 0 && !course.steps.some((s) => s.status === "current");

  return (
    <Link
      href={kelasHref(course.position)}
      style={themeVars(course.position)}
      className={`bd-cat-row ${isLocked ? "bd-cat-row--locked" : ""}`}
    >
      <span className="bd-cat-row-art" aria-hidden="true">
        <ClassIllustration position={course.position} size={116} muted={isLocked} />
      </span>

      <span className="bd-cat-row-body">
        <span className="bd-home-class-gelar">{course.title}</span>
        <span className="bd-cat-row-title">{course.name}</span>
        {meta?.goal ? <span className="bd-cat-row-goal">{meta.goal}</span> : null}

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
                <CheckIcon />
                {done}/{total}
              </span>
            ) : isLocked ? (
              <span className="bd-lock-inline">
                <LockIcon />
                {done}/{total}
              </span>
            ) : (
              `${done}/${total}`
            )}
          </span>
        </span>
      </span>

      <span className="bd-cat-row-action" aria-hidden="true">
        {allDone ? "Tinjau →" : isLocked ? "Lihat →" : "Buka →"}
      </span>
    </Link>
  );
}

function PosterCard({ course }: { readonly course: Course }) {
  const meta = getKelasMeta(course.position);
  const done = course.steps.filter((s) => s.status === "done").length;
  const total = course.steps.length;
  const allDone = total > 0 && done === total;
  const isLocked = done === 0 && !course.steps.some((s) => s.status === "current");

  return (
    <Link
      href={kelasHref(course.position)}
      style={themeVars(course.position)}
      className={`bd-poster-card ${isLocked ? "bd-poster-card--locked" : ""}`}
    >
      <span className="bd-poster-art" aria-hidden="true">
        <ClassIllustration position={course.position} size={136} muted={isLocked} />
      </span>

      <span className="bd-poster-body">
        <span className="bd-home-class-gelar">{course.title}</span>
        <span className="bd-poster-title">{course.name}</span>
        {meta?.goal ? <span className="bd-cat-row-goal">{meta.goal}</span> : null}

        <span className="bd-pip-row bd-poster-footer">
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
                <CheckIcon />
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
}

export function Belajar({ overview }: { readonly overview: CourseOverview }) {
  const totalSteps = overview.reduce((sum, c) => sum + c.steps.length, 0);
  const doneSteps = overview.reduce(
    (sum, c) => sum + c.steps.filter((s) => s.status === "done").length,
    0,
  );

  const partA = overview.filter((c) => getKelasMeta(c.position)?.partId !== "part-b");
  const partB = overview.filter((c) => getKelasMeta(c.position)?.partId === "part-b");

  return (
    <div className="bd-stack-xl">
      <header className="bd-cat-header">
        <div className="bd-cat-header-copy">
          <h1 className="bd-h1">Katalog Belajar</h1>
          <p className="bd-cat-sub">
            Enam kelas interaktif dari literasi data harian hingga standar Satu Data Indonesia.
          </p>
        </div>
        <CatalogRing done={doneSteps} total={totalSteps} />
      </header>

      {partA.length > 0 ? (
        <section className="bd-section" aria-labelledby="part-a-title">
          <div className="bd-track-banner bd-track-banner--a">
            <span className="bd-track-dots" aria-hidden="true">
              <i style={{ background: "#009FE3" }} />
              <i style={{ background: "#36B9A0" }} />
              <i style={{ background: "#6758E8" }} />
              <i style={{ background: "#FF7970" }} />
            </span>
            <div>
              <h2 className="bd-section-title" id="part-a-title">
                Bagian A: Kenal Data
              </h2>
              <p className="bd-track-desc">
                Pondasi membaca, merapikan, meringkas, dan menyajikan angka sektoral.
              </p>
            </div>
          </div>

          <div className="bd-cat-list">
            {partA.map((course) => (
              <FeatureRowCard key={course.position} course={course} />
            ))}
          </div>
        </section>
      ) : null}

      {partB.length > 0 ? (
        <section className="bd-section" aria-labelledby="part-b-title">
          <div className="bd-track-banner bd-track-banner--b">
            <span className="bd-track-dots" aria-hidden="true">
              <i style={{ background: "#5869E8" }} />
              <i style={{ background: "#FFC857" }} />
            </span>
            <div>
              <h2 className="bd-section-title" id="part-b-title">
                Bagian B: Kerjaku sebagai Agen
              </h2>
              <p className="bd-track-desc">
                Praktik langsung peran SDI, Daftar Data, Standar Data, dan kode referensi OPD.
              </p>
            </div>
          </div>

          <div className="bd-poster-grid">
            {partB.map((course) => (
              <PosterCard key={course.position} course={course} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
