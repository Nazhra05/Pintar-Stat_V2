import { type ReactNode } from "react";
import { type Job } from "@/domain/learning/kelas-8-1";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];

export const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

export function Person({ seed, x, y, size = 1, mood = "glad", children }: {
  readonly seed: number;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly mood?: "glad" | "sad";
  /** What this person holds or wears, in front of them. */
  readonly children?: ReactNode;
}) {
  const covered = seed % 3 === 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {covered ? null : <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill="#2B2118" />}
      <path
        d={mood === "glad" ? "M-1.6 0c.8 1.3 2.4 1.3 3.2 0" : "M-1.6 1c.8-1.2 2.4-1.2 3.2 0"}
        transform={`translate(0 ${covered ? -20 : -18.8})`}
        fill="none"
        strokeWidth=".9"
      />
      {children}
    </g>
  );
}

export const CLIPBOARD = (
  <>
    <path d="M4-14h9v11H4Z" fill="#FFFFFF" strokeWidth=".9" />
    <path d="M6-11h5M6-8.6h5M6-6.2h3" stroke="#009FE3" strokeWidth=".9" />
  </>
);

/** A question in a balloon, its point at the lower left. */
export const QUESTION = (
  <>
    <path d="M-10-20h20v15H1l-5 5v-5h-6Z" fill="#FFFFFF" />
    <path d="M-2.8-14.5c0-3.4 5.6-3.4 5.6 0 0 2.2-2.8 1.9-2.8 4M0-8v.1" fill="none" strokeWidth="1.7" />
  </>
);

export const JOB_ART: Readonly<Record<Job, ReactNode>> = {
  send: (
    <>
      <path d="M7 15h30v20H7Z" fill="#BAE6FD" />
      <path d="M7 35h30l5 7H2Z" fill="#7B8CA0" />
      <path d="M15 28V12h14v16Z" fill="#FFFFFF" />
      <path d="M22 25V3m-7 7 7-7 7 7" fill="none" stroke="#0073A8" strokeWidth="3" />
    </>
  ),
  fix: (
    <>
      <path d="M6 4h25v38H6Z" fill="#FFFFFF" />
      <path d="M11 11h15M11 31h15M11 37h9" stroke="#009FE3" strokeWidth="1.8" />
      <path d="M11 21h12" strokeWidth="1.8" />
      <ellipse cx="17" cy="21" rx="11" ry="5.4" fill="none" stroke="#C23B32" strokeWidth="2" />
      <path d="M27 31 39 14l4 3-12 17-5 2Z" fill="#FFC857" />
    </>
  ),
  print: (
    <>
      <path d="M12 3h20v15H12Z" fill="#FFFFFF" />
      <path d="M4 17h36v18H4Z" fill="#0073A8" />
      <path d="M11 28h22v15H11Z" fill="#FFFFFF" />
      <path d="M15 33h14M15 38h9" stroke="#009FE3" strokeWidth="1.8" />
      <circle cx="35" cy="22" r="1.8" fill="#FFC857" />
    </>
  ),
  train: (
    <>
      <path d="M12 4h30v24H12Z" fill="#0F766E" />
      <path d="M24 12c0-5 8-5 8 0 0 3-4 3-4 6M28 22.5v.1" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
      <Person seed={2} x={11} y={43} size={1.25} />
    </>
  ),
  ask: (
    <>
      <Person seed={3} x={11} y={43} size={1.2} />
      <Person seed={1} x={33} y={43} size={1.2} />
      <g transform="translate(23 17) scale(.8)">{QUESTION}</g>
    </>
  ),
  hand: (
    <>
      <path d="M12 6h20v26H12Z" fill="#FFFFFF" />
      <path d="M16 24v-6M22 24V12M28 24v-9" stroke="#009FE3" strokeWidth="3.4" />
      <path d="M3 18h12l4 5h22v19H3Z" fill="#FFC857" />
      <path d="M15 32l5 5 9-10" fill="none" strokeWidth="2.6" />
    </>
  ),
};

/** A plan goes to BPS, a note comes back, and somebody opens the door. */
function SummaryArt() {
  return (
    <svg
      className="l81-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Rancangan survei dikirim ke BPS, catatannya kembali, lalu petugas menanyai warga."
    >
      <g {...INK}>
        <g transform="translate(16 40) scale(2.3)">{JOB_ART.fix}</g>
        <path d="M128 78h34m-10-9 11 9-11 9M162 112h-34m10-9-11 9 11 9" fill="none" strokeWidth="3.2" />
        <path d="M184 146V72h84v74Z" fill="#FFFFFF" />
        <path d="M176 72 226 40l50 32Z" fill="#0073A8" />
        <path d="M196 146V82M214 146V82M238 146V82M256 146V82" strokeWidth="7" stroke="#BAE6FD" />
        <circle cx="226" cy="108" r="17" fill="#36B9A0" />
        <path d="M217 108l7 7 12-14" fill="none" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M292 96h28m-10-9 11 9-11 9" fill="none" strokeWidth="3.2" />
        <Person seed={2} x={348} y={146} size={2.7}>{CLIPBOARD}</Person>
        <Person seed={4} x={412} y={146} size={2.7} />
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "ROMANTIK",
  art: <SummaryArt />,
  rule: "Cek dulu apakah kantor lain merencanakan survei yang sama. Lalu beri tahu BPS sebelum kuesioner dicetak, ikuti catatannya, dan serahkan hasilnya.",
  note: <>
              Sesudah kamu kirim, walidata mengecek apakah ada yang sama, lalu BPS memeriksa rancangannya. Ini berlaku untuk semua survei kantormu,
              juga yang hasilnya cuma dipakai sendiri. <strong>ROMANTIK</strong> berisi rencana sebelum mulai. <strong>Metadata</strong> melaporkan kegiatannya dari awal sampai akhir.
            </>,
};
