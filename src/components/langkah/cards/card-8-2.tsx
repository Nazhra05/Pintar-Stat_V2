import { type ReactNode } from "react";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function At({ x, y, size = 1, children }: { readonly x: number; readonly y: number; readonly size?: number; readonly children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>{children}</g>;
}

export const times = (n: number) => Array.from({ length: n }, (_, i) => i);

export function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];

const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

export function Person({ seed, x, y, size = 1, mood, children }: {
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
    <At x={x} y={y} size={size}>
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
    </At>
  );
}

export const BIKE = (
  <>
    <circle cx="-10" cy="-5" r="5" fill="#4A5B70" />
    <circle cx="11" cy="-5" r="5" fill="#4A5B70" />
    <path d="M-10-6l3-8h11l3-6h4l2 13H-3Z" fill="#FF7970" />
    <path d="M-9-15h11M6-21l-4-2" strokeWidth="2.6" />
    {[[-13, -13, 4], [-4, -4, 4.6], [3, -2, 3.4], [15, -13, 3.4], [9, -16, 2.6]].map(([cx, cy, r]) => (
      <circle key={cx} cx={cx} cy={cy} r={r} fill="#FFFFFF" strokeWidth=".9" />
    ))}
  </>
);

/** A house in two tones that stands on (0, 0). */
export function House({ wall, children }: { readonly wall: string; readonly children?: ReactNode }) {
  return (
    <>
      <path d="M-30-2 0 12v-33l-30-14Z" fill={wall} />
      <path d="M30-2 0 12v-33l30-14Z" fill={wall} />
      <path d="M30-2 0 12v-33l30-14Z" fill="#0E1A2B" fillOpacity=".12" stroke="none" />
      <path d="M8 8.3 19 3v-19L8-10.6Z" fill="#7A4E22" />
      <path d="M-23-9l12 6v-12l-12-6Z" fill="#E6F6FE" />
      <path d="M-35-35 0-18V-54Z" fill="#FF7970" />
      <path d="M35-35 0-18V-54Z" fill="#D9584F" />
      {children}
    </>
  );
}

export const wall = (fill: string, floor: string) => (
  <g stroke="none">
    <path d="M0 0h120v84H0Z" fill={fill} />
    <path d="M0 62h120v22H0Z" fill={floor} />
  </g>
);

/** The sheet in one hand, the place itself in front: one row does not match any more. */
function SummaryArt() {
  return (
    <svg
      className="l82-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Seseorang memegang lembar daftar di depan tempatnya, dan menandai satu baris."
    >
      <g {...INK}>
        <path d="M200 124 310 86l126 38-116 40Z" fill="#BFE9DE" />
        <path d="M26 16h92v136H26Z" fill="#FFFFFF" strokeWidth="1.8" />
        <path d="M26 16h92v18H26Z" fill="#009FE3" strokeWidth="1.8" />
        {times(4).map((row) => (
          <g key={row}>
            {row === 2 ? <path d="M28 97h88v25H28Z" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.4" /> : null}
            <path d={`M36 ${50 + row * 28}h42M36 ${58 + row * 28}h28`} stroke="#7B8CA0" strokeWidth="3" />
            {row === 2 ? (
              <path d="M94 104l11 11M105 104l-11 11" stroke="#B45309" strokeWidth="3.4" />
            ) : (
              <path d={`M93 ${53 + row * 28}l5 6 9-11`} fill="none" stroke="#0073A8" strokeWidth="3.4" />
            )}
          </g>
        ))}
        <g strokeWidth=".55"><Person seed={1} x={172} y={150} size={3.7}><path d="M5-10l8-5" strokeWidth="1.8" /></Person></g>
        <At x={296} y={122} size={1.5}><House wall="#FFE9C7" /></At>
        <At x={372} y={138} size={1.9}>{BIKE}</At>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Reviu Data",
  art: <SummaryArt />,
  rule: "Paling sedikit setahun sekali, bandingkan data dan aturannya dengan keadaan hari ini. Catat baris yang tidak cocok lagi, dengan buktinya. Yang tua belum tentu usang.",
  note: <>
              Yang direviu bukan cuma angkanya, tetapi juga <strong>standar data, metadata, dan kode referensi</strong>. Reviu hanya menemukan dan mencatat. Memperbaikinya dilakukan sesudah itu.
            </>,
};
