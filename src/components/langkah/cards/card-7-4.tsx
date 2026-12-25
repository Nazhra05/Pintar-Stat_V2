import { type ReactNode } from "react";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

export const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];

export const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

type Mood = "glad" | "sad";

export function Person({ seed, x, y, size = 1, mood, children }: {
  readonly seed: number;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly mood?: Mood;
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
      {mood ? (
        <path
          d={mood === "glad" ? "M-1.6 0c.8 1.3 2.4 1.3 3.2 0" : "M-1.6 1c.8-1.2 2.4-1.2 3.2 0"}
          transform={`translate(0 ${covered ? -20 : -18.8})`}
          fill="none"
          strokeWidth=".9"
        />
      ) : null}
      {children}
    </g>
  );
}

export const QUESTION = (
  <>
    <path d="M-10-20h20v15H1l-5 5v-5h-6Z" fill="#FFFFFF" />
    <path d="M-2.8-14.5c0-3.4 5.6-3.4 5.6 0 0 2.2-2.8 1.9-2.8 4M0-8v.1" fill="none" strokeWidth="1.7" />
  </>
);

/** Somebody asks, one table on the rack answers, and it arrives in time. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Seseorang bertanya, satu tabel di rak menjawabnya, dan tabel itu sampai tepat waktu."
    >
      <g {...INK} strokeWidth="1.8">
        <g strokeWidth=".9">
          <Person seed={1} x={52} y={150} size={3.6} />
          <g transform="translate(98 62) scale(2.2)">{QUESTION}</g>
        </g>
        <path d="M136 142h166v10H136Z" fill="#B87F42" />
        <path d="M136 142l12-8h166l-12 8ZM302 142l12-8v10l-12 8Z" fill="#D9A05B" />
        {[150, 254].map((x) => (
          <g key={x}>
            <path d={`M${x} 80h40v58h-40Z`} fill="#FFFFFF" />
            <path d={`M${x} 80h40v13h-40ZM${x + 7} 104h26M${x + 7} 115h26M${x + 7} 126h16`} fill="#DCE5EE" />
          </g>
        ))}
        <path d="M198 42h48v68h-48Z" fill="#FFFFFF" />
        <path d="M198 42h48v16h-48ZM206 72h32M206 84h32M206 96h20" fill="#009FE3" />
        <path d="M222 132v-14M215 124l7-7 7 7" fill="none" stroke="#009FE3" strokeWidth="3.4" />
        <path d="M324 88h26m-9-8 10 8-10 8" fill="none" strokeWidth="3" />
        <circle cx="394" cy="88" r="33" fill="#FFFFFF" />
        <path d="M394 66v22l15 10M394 58v4M394 114v4M364 88h4M420 88h4" fill="none" strokeWidth="3.4" />
        <path d="M394 88V60a28 28 0 0 1 24 42Z" fill="#BAE6FD" fillOpacity=".7" stroke="none" />
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Relevansi dan Aktualitas",
  art: <SummaryArt />,
  rule: "Pilih data yang menjawab pertanyaannya, bukan yang judulnya mirip. Makin cepat sesuatu berubah, makin baru datanya harus. Kalau belum lengkap, beri catatan. Kalau tidak ada, jawab belum ada.",
  note: <>
              Aktualitas dilihat dari <strong>jeda antara akhir periode data dan hari terbitnya</strong>. Makin pendek jedanya, makin aktual.
            </>,
};
