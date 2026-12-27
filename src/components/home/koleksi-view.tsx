"use client";

import Link from "next/link";
import { useState } from "react";
import { GelarPicture } from "@/components/icons/class-illustration";
import { getKelasMeta, kelasHref, kelasVars } from "@/domain/learning/kelas-meta";
import type { CourseOverview, PathStepStatus } from "@/domain/learning/learner-path";
import { DetailSheet } from "./detail-sheet";
import { Icon } from "./icon";
import "./beranda.css";

const dateFormat = (month: "short" | "long") =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month, year: "numeric", timeZone: "Asia/Jakarta" });
const SHORT_DATE = dateFormat("short");
const LONG_DATE = dateFormat("long");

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

/** Everything a learner can earn. One Gelar per Kelas, the last one across the whole width. */
export function KoleksiView({ overview }: { readonly overview: CourseOverview }) {
  const [selected, setSelected] = useState<number | null>(null);
  const shown = overview.find(({ position }) => position === selected);
  const earned = overview.filter(({ finishedAt }) => finishedAt).length;

  return (
    <div className="bd-column">
      <Link className="bd-path-back" href="/profil">
        <Icon name="back" />
        Profil
      </Link>
      <h1 className="bd-h1">Koleksi</h1>

      <section aria-labelledby="gelar-heading">
        <h2 className="bd-section-title" id="gelar-heading">
          Gelar
        </h2>
        <p className="bd-lead">
          {earned} dari {overview.length} diraih. Pilih satu untuk melihat penjelasannya.
        </p>
        <ul className="bd-gelar">
          {overview.map(({ position, title, steps, finishedAt }) => {
            const done = steps.filter(({ status }) => status === "done").length;
            return (
              <li key={position} style={kelasVars(position)}>
                <button type="button" className={finishedAt ? "bd-gelar-earned" : ""} onClick={() => setSelected(position)}>
                  <GelarPicture position={position} size={128} muted={!finishedAt} />
                  <span className="bd-gelar-words">
                    <strong>{title}</strong>
                    <span>{finishedAt ? `Diraih ${SHORT_DATE.format(finishedAt)}` : done > 0 ? `${done} dari ${steps.length} Langkah` : "Belum diraih"}</span>
                    {!finishedAt && done > 0 ? (
                      <span className="bd-bar" aria-hidden="true">
                        <span style={{ width: `${(done / steps.length) * 100}%` }} />
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <DetailSheet
        open={shown !== undefined}
        onClose={() => setSelected(null)}
        title={shown?.title ?? ""}
        icon={shown ? <GelarPicture position={shown.position} size={200} muted={!shown.finishedAt} /> : null}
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
            {shown.finishedAt ? <p className="ds-copy">{getKelasMeta(shown.position)?.gelarLine}</p> : null}
            <p className="ds-copy">
              {shown.finishedAt
                ? `Kamu meraihnya pada ${LONG_DATE.format(shown.finishedAt)} di Kelas`
                : "Kamu meraihnya setelah menyelesaikan semua Langkah di Kelas"}{" "}
              <strong>{shown.name}</strong>. {getKelasMeta(shown.position)?.goal}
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
    </div>
  );
}
