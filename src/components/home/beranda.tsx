import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { greetingOf, greetingStateOf } from "@/domain/beranda/greeting";
import { builtLangkah, langkahHref } from "@/domain/learning/langkah-catalog";
import type { CourseOverview, LearnerPath, PathStepStatus } from "@/domain/learning/learner-path";
import { BottomBar } from "@/components/shell/bottom-bar";
import { shortOpdName } from "@/components/shell/nav-items";
import { Navbar } from "@/components/shell/navbar";
import "./beranda.css";

type Steps = CourseOverview[number]["steps"];

export function AppScreen({
  fullName,
  opdName,
  children,
}: {
  fullName: string;
  opdName: string;
  children: ReactNode;
}) {
  return (
    <div className="screen">
      <div className="app-frame">
        <Navbar fullName={fullName} opdName={opdName} />
        <main className="board-panel">
          <div className="bd-page">{children}</div>
        </main>
      </div>
      <BottomBar />
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2.5" stroke="currentColor" strokeWidth="2.2" />
      <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

const STATUS_LABEL: Record<PathStepStatus, string> = {
  done: "selesai",
  current: "sedang berjalan",
  upcoming: "belum dibuka",
};

// Gentle sine wave: each node sits a few pixels above or below the centre line.
function waveOffset(index: number) {
  return Math.round(Math.sin(index * 1.15) * 14);
}

function LangkahPath({ kelas, steps }: { kelas: number; steps: Steps }) {
  const points = steps.map((_, i) => `${((i + 0.5) / steps.length) * 100},${30 + waveOffset(i)}`);
  return (
    <div className="bd-path">
      <svg className="bd-path-line" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={points.join(" ")} fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <ol className="bd-path-nodes">
        {steps.map((s, i) => (
          <li
            key={s.position}
            className={`bd-node bd-node--${s.status}`}
            style={{ "--dy": `${waveOffset(i)}px`, "--i": i } as CSSProperties}
          >
            <span className="bd-node-dot">{s.status === "done" ? <CheckIcon /> : s.position}</span>
            <span className="bd-sr">
              Langkah {kelas}.{s.position}, {STATUS_LABEL[s.status]}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Beranda({
  fullName,
  opdName,
  path,
  rank,
  period,
  now,
}: {
  fullName: string;
  opdName: string;
  path: LearnerPath;
  rank: { rank: number; total: number };
  period: { monthName: string; daysLeft: number };
  now: Date;
}) {
  const state = greetingStateOf(path, now);
  const kelas = path.course ?? path.completedCourse;
  const greeting = greetingOf(state, fullName, path.title);
  const current = kelas?.steps.find((s) => s.status === "current");

  return (
    <div className="bd-home">
      <header className="bd-greeting">
        <h1 className="bd-h1">{greeting.heading}</h1>
        <p className="bd-lead">{greeting.body}</p>
        {path.title ? <span className="bd-badge">{path.title}</span> : null}
      </header>

      <section className="bd-card bd-path-card" aria-label="Jalur belajarmu">
        {kelas ? (
          <>
            <h2 className="bd-card-title">
              Kelas {kelas.position}: {kelas.name}
            </h2>
            <LangkahPath kelas={kelas.position} steps={kelas.steps} />
            {current ? (
              <div className="bd-current">
                <div>
                  <p className="bd-current-label">
                    Langkah {kelas.position}.{current.position}
                  </p>
                  <p className="bd-current-name">{current.name}</p>
                </div>
                {builtLangkah(kelas.position, current.position) ? (
                  <Link className="bd-btn" href={langkahHref(kelas.position, current.position)}>
                    Lanjutkan
                  </Link>
                ) : (
                  <span className="bd-chip bd-chip--soon">Segera hadir</span>
                )}
              </div>
            ) : (
              <p className="bd-current-name">
                Kelas berikutnya sedang disiapkan. Sambil menunggu, buka lagi kartumu di Pustaka.
              </p>
            )}
          </>
        ) : (
          <p className="bd-current-name">Belum ada Kelas yang tersedia.</p>
        )}
      </section>

      <aside className="bd-card bd-opd" aria-label="Posisi OPD">
        <h2 className="bd-card-title">{shortOpdName(opdName)}</h2>
        <p className="bd-opd-rank">
          Peringkat {rank.rank} dari {rank.total}
        </p>
        <p className="bd-muted">
          Periode {period.monthName}: {period.daysLeft} hari lagi
        </p>
      </aside>
    </div>
  );
}

function StepRow({ kelas, step }: { kelas: number; step: Steps[number] }) {
  const built = builtLangkah(kelas, step.position) !== null;
  const body = (
    <>
      <span className={`bd-step-mark bd-step-mark--${step.status}`} aria-hidden="true">
        {step.status === "done" ? <CheckIcon /> : step.status === "upcoming" ? <LockIcon /> : step.position}
      </span>
      <span className="bd-step-text">
        <span className="bd-step-label">
          Langkah {kelas}.{step.position}
        </span>
        <span className="bd-step-name">{step.name}</span>
      </span>
    </>
  );

  if (!built) {
    return (
      <li className="bd-step bd-step--static">
        {body}
        <span className="bd-chip bd-chip--soon">Segera hadir</span>
      </li>
    );
  }
  if (step.status === "upcoming") {
    return (
      <li className="bd-step bd-step--static">
        {body}
        <span className="bd-chip bd-chip--locked">Terkunci</span>
      </li>
    );
  }
  return (
    <li>
      <Link className="bd-step" href={langkahHref(kelas, step.position)}>
        {body}
        <span className={`bd-chip ${step.status === "current" ? "bd-chip--current" : "bd-chip--done"}`}>
          {step.status === "current" ? "Lanjutkan" : "Selesai"}
        </span>
      </Link>
    </li>
  );
}

export function Belajar({ overview }: { overview: CourseOverview }) {
  return (
    <div className="bd-stack">
      <header>
        <h1 className="bd-h1">Belajar</h1>
        <p className="bd-lead">Satu Langkah, 2 sampai 4 menit. Ulangi kapan saja tanpa nilai.</p>
      </header>
      {overview.map((kelas) => (
        <section key={kelas.position} className="bd-card" aria-labelledby={`kelas-${kelas.position}`}>
          <div className="bd-kelas-head">
            <h2 className="bd-h2" id={`kelas-${kelas.position}`}>
              Kelas {kelas.position}: {kelas.name}
            </h2>
            <span className="bd-badge">Gelar: {kelas.title}</span>
          </div>
          <ul className="bd-steps">
            {kelas.steps.map((s) => (
              <StepRow key={s.position} kelas={kelas.position} step={s} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function Pustaka({ overview }: { overview: CourseOverview }) {
  const cards = overview.flatMap((kelas) =>
    kelas.steps.flatMap((s) => {
      const built = s.status === "done" ? builtLangkah(kelas.position, s.position) : null;
      return built ? [{ kelas: kelas.position, langkah: s.position, ...built.takeaway }] : [];
    }),
  );
  const next = overview
    .flatMap((k) => k.steps.map((s) => ({ kelas: k.position, ...s })))
    .find((s) => s.status === "current" && builtLangkah(s.kelas, s.position));

  return (
    <div className="bd-stack">
      <header>
        <h1 className="bd-h1">Pustaka</h1>
        <p className="bd-lead">Kartu ringkas dari Langkah yang sudah kamu selesaikan, untuk dibuka lagi saat bekerja.</p>
      </header>
      {cards.length === 0 ? (
        <section className="bd-card bd-empty">
          <h2 className="bd-h2">Belum ada kartu</h2>
          <p className="bd-lead">
            Setiap Langkah yang selesai menyimpan satu kartu berisi aturan inti. Selesaikan Langkah pertamamu untuk mengisi Pustaka.
          </p>
          <Link className="bd-btn" href={next ? langkahHref(next.kelas, next.position) : "/belajar"}>
            {next ? `Mulai Langkah ${next.kelas}.${next.position}` : "Buka Belajar"}
          </Link>
        </section>
      ) : (
        <ul className="bd-cards">
          {cards.map((c) => (
            <li key={`${c.kelas}.${c.langkah}`} className="bd-card bd-takeaway">
              <span className="bd-chip bd-chip--label">
                Langkah {c.kelas}.{c.langkah}
              </span>
              <h2 className="bd-h2">{c.title}</h2>
              <p className="bd-rule">{c.rule}</p>
              <p className="bd-muted">Kamu baru belajar: {c.learned}</p>
              <Link className="bd-link" href={langkahHref(c.kelas, c.langkah)}>
                Buka lagi Langkah {c.kelas}.{c.langkah}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
