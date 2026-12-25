import { type ReactNode } from "react";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];

const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

type Mood = "glad" | "sad";

export function Person({ seed, x, y, size = 1.7, mood = "glad", hair = "#2B2118", shirt, children }: {
  readonly seed: number;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly mood?: Mood;
  readonly hair?: string;
  readonly shirt?: string;
  /** What this person holds or wears, in front of them. */
  readonly children?: ReactNode;
}) {
  const covered = seed % 3 === 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={shirt ?? pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {covered ? null : <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill={hair} />}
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

export function Words({ x, y, size = 14, children }: { readonly x: number; readonly y: number; readonly size?: number; readonly children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill="#0E1A2B" stroke="none">
      {children}
    </text>
  );
}

/** A row that changed with a note on it, and two offices with one list between them. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Satu baris tabel diperbaiki dan diberi catatan, dan dua kantor memegang satu daftar yang sama."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M22 18h132v136H22Z" fill="#FFFFFF" />
        <path d="M22 18h132v22H22Z" fill="#009FE3" />
        <path d="M22 84h132v28H22Z" fill="#BAE6FD" />
        <path d="M36 62h40M36 98h40M36 133h40M116 62h22M116 133h22" strokeWidth="4" stroke="#B8C6D6" />
        <Words x={104} y={104} size={16}>14</Words>
        <path d="M92 104l24-12" stroke="#C23B32" strokeWidth="2.6" />
        <Words x={135} y={104} size={16}>12</Words>
        <path d="M150 62l74-10 10 68-74 11Z" fill="#FFE58F" />
        <path d="M164 82l40-6M167 98l50-7M169 113l32-5" fill="none" strokeWidth="2.6" />
        <circle cx="224" cy="58" r="15" fill="#FFFFFF" />
        <path d="M224 49v9l7 4" fill="none" strokeWidth="2.6" />
        <g strokeWidth=".9">
          <Person seed={0} x={292} y={152} size={3.2} />
          <Person seed={1} x={404} y={152} size={3.2} />
        </g>
        <path d="M322 72h52v66h-52Z" fill="#FFFFFF" />
        <path d="M322 72h52v14h-52Z" fill="#36B9A0" />
        <path d="M331 99h8M331 112h8M331 125h8M346 99h20M346 112h20M346 125h14" strokeWidth="2.6" />
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Pemutakhiran",
  art: <SummaryArt />,
  rule: "Perbaiki datamu sendiri, dan bicarakan dulu lewat Diskominfo kalau aturannya dipakai bersama. Tulis apa yang berubah, mulai kapan, dan kenapa.",
  note: <>
              Dasarnya hasil reviu, paling sedikit setahun sekali. Diskominfo mengurusnya sebagai <strong>walidata</strong>. Kalau reviu tidak menemukan alasannya, biarkan.
            </>,
};
