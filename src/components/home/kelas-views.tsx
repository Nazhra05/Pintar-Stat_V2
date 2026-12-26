"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { JALUR, getKelasMeta, kelasHref, type Jalur, type JalurId } from "@/domain/learning/kelas-meta";
import type { CourseOverview } from "@/domain/learning/learner-path";
import { Icon } from "./icon";
import "./beranda.css";

type Course = CourseOverview[number];

function KelasRow({ course, isNext }: { readonly course: Course; readonly isNext: boolean }) {
  const done = course.steps.filter((s) => s.status === "done").length;
  const total = course.steps.length;
  const allDone = total > 0 && done === total;
  const isOpen = course.steps.some((s) => s.status === "current");
  const isLocked = done === 0 && !isOpen;
  const isStarted = done > 0 && !allDone;

  return (
    <Link
      href={kelasHref(course.position)}
      className={`bd-jalur-row ${isNext ? "bd-jalur-row--next" : ""} ${isLocked ? "bd-jalur-row--locked" : ""}`}
    >
      <ClassIllustration position={course.position} size={60} className="bd-jalur-row-art" muted={isLocked} />
      <span className="bd-jalur-row-body">
        <span className="bd-jalur-row-name">{course.name}</span>
        {isStarted ? (
          <span className="bd-jalur-bar" aria-hidden="true">
            <span style={{ width: `${(done / total) * 100}%` }} />
          </span>
        ) : null}
      </span>
      {allDone ? <Icon name="check" className="bd-jalur-done" /> : null}
      {isOpen ? <Icon name="next" className="bd-jalur-go" /> : null}
      {isLocked ? <Icon name="lock" /> : null}
      <span className="bd-sr">
        {allDone ? ", selesai" : null}
        {isLocked ? ", terkunci" : null}
        {isNext ? ", berikutnya" : null}
        {isStarted ? `, ${done} dari ${total} Langkah selesai` : null}
      </span>
    </Link>
  );
}

function JalurPanel({
  jalur,
  courses,
  next,
  open,
  onToggle,
}: {
  readonly jalur: Jalur;
  readonly courses: CourseOverview;
  /** The Kelas that Beranda suggests, wherever it is. */
  readonly next: Course | undefined;
  readonly open: boolean;
  readonly onToggle: () => void;
}) {
  const steps = courses.flatMap((c) => c.steps);
  const isDone = steps.every((s) => s.status === "done");
  const isLocked = steps.every((s) => s.status === "upcoming");
  const titleId = `jalur-${jalur.id}-title`;
  const aboutId = `jalur-${jalur.id}-about`;
  const listId = `jalur-${jalur.id}-kelas`;

  return (
    <section
      className={`bd-jalur ${open ? "bd-jalur--open" : ""} ${isLocked ? "bd-jalur--locked" : ""}`}
      style={{ "--jalur-soft": jalur.theme.soft, "--jalur-deep": jalur.theme.deep } as CSSProperties}
    >
      <h2 className="bd-jalur-heading">
        <button
          type="button"
          className="bd-jalur-toggle"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={titleId}
          aria-describedby={aboutId}
          onClick={onToggle}
        >
          <ClassIllustration jalur={jalur.id} size={88} className="bd-jalur-art" muted={isLocked} />
          <span className="bd-jalur-copy">
            <span className="bd-jalur-title" id={titleId}>
              {jalur.title}
            </span>
            <span className="bd-jalur-about" id={aboutId}>
              <span>{jalur.description}</span>
              {isLocked ? (
                <span className="bd-jalur-note">
                  <Icon name="lock" />
                  Terbuka setelah Langkah pertamamu selesai.
                </span>
              ) : null}
              {isDone ? <span className="bd-sr"> Selesai.</span> : null}
            </span>
          </span>
          <span className="bd-jalur-marks">
            {isDone ? <Icon name="check" className="bd-jalur-done" /> : null}
            <Icon name="chevron" className="bd-jalur-chevron" />
          </span>
        </button>
      </h2>

      <div className="bd-jalur-fold" id={listId}>
        <ul className="bd-jalur-list">
          {courses.map((course) => (
            <li key={course.position}>
              <KelasRow course={course} isNext={course === next} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Belajar({ overview }: { readonly overview: CourseOverview }) {
  const panels = Object.values(JALUR)
    .map((jalur) => ({
      jalur,
      courses: overview.filter((c) => getKelasMeta(c.position)?.jalur.id === jalur.id),
    }))
    .filter((p) => p.courses.length > 0);

  const next = overview.find((c) => c.steps.some((s) => s.status === "current"));

  // Open at the start: the Jalur of the step Beranda suggests next (the first current one);
  // with everything done, the last Jalur, as Beranda then rests on the last Kelas.
  const [open, setOpen] = useState<ReadonlySet<JalurId>>(() => {
    const start = panels.find((p) => next && p.courses.includes(next)) ?? panels.at(-1);
    return new Set(start ? [start.jalur.id] : []);
  });

  function toggle(id: JalurId) {
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  return (
    <div className="bd-belajar">
      <h1 className="bd-h1">Katalog Belajar</h1>
      {panels.map(({ jalur, courses }) => (
        <JalurPanel
          key={jalur.id}
          jalur={jalur}
          courses={courses}
          next={next}
          open={open.has(jalur.id)}
          onToggle={() => toggle(jalur.id)}
        />
      ))}
    </div>
  );
}
