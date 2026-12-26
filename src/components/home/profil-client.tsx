"use client";

import Link from "next/link";
import { useState } from "react";
import { GelarPicture } from "@/components/icons/class-illustration";
import { getKelasMeta, kelasHref, kelasVars } from "@/domain/learning/kelas-meta";
import type { CourseOverview, PathStepStatus } from "@/domain/learning/learner-path";
import { DetailSheet } from "./detail-sheet";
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

/** One Gelar per Kelas: grey until it is earned, with a bar while its Kelas is under way. */
export function ProfilGelar({ overview }: { readonly overview: CourseOverview }) {
  const [selected, setSelected] = useState<number | null>(null);
  const gelar = overview.map(({ position, name, title, steps }) => {
    const done = steps.filter(({ status }) => status === "done").length;
    const isEarned = steps.length > 0 && done === steps.length;
    const isUnderWay = !isEarned && done > 0;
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
              <GelarPicture position={position} size={104} muted={!isEarned} />
              <span>
                {title}
                <span className="bd-sr">{isEarned ? ", diraih" : isUnderWay ? ", sedang ditempuh" : ", belum diraih"}</span>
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
        icon={shown ? <GelarPicture position={shown.position} size={200} muted={!shown.isEarned} /> : null}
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
            {shown.isEarned ? <p className="ds-copy">{getKelasMeta(shown.position)?.gelarLine}</p> : null}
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
