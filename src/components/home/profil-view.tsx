import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { initialsOf, shortOpdName } from "@/components/shell/nav-items";
import { getKelasMeta, makeStepKey } from "@/domain/learning/kelas-meta";
import type { CourseOverview, LearnerPath } from "@/domain/learning/learner-path";
import {
  ProfilMasteryShelf,
  ProfilSettingsTrigger,
  type ProfilBadgeItem,
} from "./profil-client";
import "@/components/auth/auth.css";
import "./beranda.css";

function formatLastActive(date: Date | null): string {
  if (!date) return "Belum ada aktivitas";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function ProgressDonut({ done, total }: { readonly done: number; readonly total: number }) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? Math.min(1, done / total) : 0;
  const pctLabel = Math.round(pct * 100);
  const dash = c * pct;

  return (
    <div className="bd-donut-card">
      <div className="bd-donut-wrap">
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r={r} fill="none" stroke="#E6EEF5" strokeWidth="10" />
          <circle
            cx="48"
            cy="48"
            r={r}
            fill="none"
            stroke={pct >= 1 ? "#36B9A0" : "#009FE3"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${c}`}
            transform="rotate(-90 48 48)"
          />
        </svg>
        <span className="bd-donut-pct">{pctLabel}%</span>
      </div>
      <div className="bd-donut-copy">
        <span className="bd-stat-kicker">Penguasaan Langkah</span>
        <span className="bd-donut-val">{done}/{total}</span>
        <span className="bd-donut-sub">Langkah tuntas</span>
      </div>
    </div>
  );
}

export function ProfilView({
  fullName,
  opdName,
  path,
  overview,
  rank,
  email,
  isAdmin,
}: {
  readonly fullName: string;
  readonly opdName: string;
  readonly path: LearnerPath;
  readonly overview: CourseOverview;
  readonly rank: { readonly rank: number; readonly total: number } | null;
  readonly email: string;
  readonly isAdmin: boolean;
}) {
  const totalSteps = overview.reduce((sum, c) => sum + c.steps.length, 0);
  const doneSteps = overview.reduce(
    (sum, c) => sum + c.steps.filter((s) => s.status === "done").length,
    0,
  );
  const doneCourses = overview.filter(
    (c) => c.steps.length > 0 && c.steps.every((s) => s.status === "done"),
  ).length;

  const badges: ProfilBadgeItem[] = overview.map((course) => {
    const meta = getKelasMeta(course.position);
    const done = course.steps.filter((s) => s.status === "done").length;
    const total = course.steps.length;
    const allDone = total > 0 && done === total;
    const isLocked = done === 0 && !course.steps.some((s) => s.status === "current");
    const targetStep = course.steps.find((s) => s.status === "current") ?? course.steps[0];

    return {
      position: course.position,
      name: course.name,
      title: course.title,
      goal: meta?.goal ?? null,
      iconKey: targetStep ? makeStepKey(course.position, targetStep.position) : null,
      done,
      total,
      allDone,
      isLocked,
      steps: course.steps,
    };
  });

  return (
    <div className="bd-stack-xl">
      {/* 1. Expressive Personal Identity Banner */}
      <header className="bd-profil-banner">
        <div className="bd-profil-identity">
          <span className="bd-profil-medallion" aria-hidden="true">
            {initialsOf(fullName)}
          </span>
          <div className="bd-profil-id-text">
            <h1 className="bd-profil-name">{fullName}</h1>
            <p className="bd-profil-opd">{shortOpdName(opdName)}</p>
            {path.title ? (
              <span className="bd-gelar-badge">{path.title}</span>
            ) : null}
          </div>
        </div>

        <ProfilSettingsTrigger
          fullOpdName={opdName}
          lastActiveLabel={formatLastActive(path.lastCompletedAt)}
        />
      </header>

      {/* 2. Asymmetric Visual Stats Trio (no repetitive 4-box grid) */}
      <section className="bd-profil-stats" aria-label="Ringkasan pencapaian">
        <ProgressDonut done={doneSteps} total={totalSteps} />

        <div className="bd-stat-stack">
          <Link className="bd-stat-strip bd-stat-strip--teal" href="/belajar">
            <span className="bd-stat-strip-num">{doneCourses}/{overview.length}</span>
            <span className="bd-stat-strip-label">Kelas Tuntas</span>
          </Link>
          <Link className="bd-stat-strip bd-stat-strip--violet" href="/pustaka">
            <span className="bd-stat-strip-num">{doneSteps}</span>
            <span className="bd-stat-strip-label">Aturan di Pustaka</span>
          </Link>
        </div>

        {rank ? (
          <Link className="bd-rank-spotlight" href="/peringkat">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="bd-rank-crown">
              <path
                d="M8 4.5h8v5a4 4 0 0 1-8 0v-5Z"
                fill="#FFC857"
                stroke="#0E1A2B"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M8 6.5H5.2a1.8 1.8 0 0 0 0 3.6H8M16 6.5h2.8a1.8 1.8 0 0 1 0 3.6H16M12 13.5v4M9 19.5h6"
                stroke="#0E1A2B"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="bd-rank-spotlight-num">#{rank.rank}/{rank.total}</span>
            <span className="bd-rank-spotlight-label">Peringkat OPD</span>
          </Link>
        ) : (
          <p className="bd-rank-spotlight bd-rank-spotlight--waiting">
            Peringkat OPD terbuka setelah admin menyetujui akunmu.
          </p>
        )}
      </section>

      {/* 3. Colored Trophy Achievement Grid (Class Illustrations) */}
      <section className="bd-section" aria-labelledby="gelar-kelas-heading">
        <div className="bd-section-bar">
          <h2 className="bd-section-title" id="gelar-kelas-heading">
            Koleksi Gelar &amp; Penguasaan
          </h2>
          <span className="bd-plain-count">{doneCourses}/{overview.length} diraih</span>
        </div>
        <ProfilMasteryShelf badges={badges} />
      </section>

      <footer className="bd-account">
        <span>Masuk sebagai {email}</span>
        <SignOutButton />
        {isAdmin ? (
          <Link className="au-link" href="/admin">
            Persetujuan pendaftaran
          </Link>
        ) : null}
      </footer>
    </div>
  );
}
