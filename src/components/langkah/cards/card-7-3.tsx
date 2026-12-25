import { type ReactNode } from "react";
import { type Format } from "@/domain/learning/kelas-7-3";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

export const MACHINE = (
  <>
    <path d="M20 46h112v58H20Z" fill="#36B9A0" />
    <path d="M20 46 44 28h112l-24 18Z" fill="#BFE9DE" />
    <path d="m132 46 24-18v58l-24 18Z" fill="#0F766E" />
    <path d="M62 38h52" strokeWidth="4" />
    <path d="M70 36V8h38v28Z" fill="#FFFFFF" />
    <path d="M76 15h26M76 21h26M76 27h18" stroke="#7B8CA0" />
    <path d="M32 60h54v34H32Z" fill="#0E1A2B" />
    <path d="m50 62-9 5-4 9 7 4 3-3v23h24V77l3 3 7-4-4-9-9-5c-3 3-15 3-18 0Z" fill="#FFC857" />
    <circle cx="100" cy="66" r="6" fill="#FF7970" />
    <circle cx="118" cy="66" r="6" fill="#FFFFFF" />
    <path d="M96 82h26M96 90h26" />
  </>
);

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];

const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

/** Stands with the feet on (x, y). The name decides the looks, so the same person always looks the same. */
export function Person({ who, x, y, size }: { readonly who: string; readonly x: number; readonly y: number; readonly size: number }) {
  const seed = [...who].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const woman = /^(Bu|Ibu|Nek|Grup)/.test(who);
  const old = who.startsWith("Nek");
  const covered = woman && seed % 4 !== 0;
  const hair = old ? "#DCE5EE" : "#2B2118";
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {woman && !covered ? <path d="M-6-10v-12a6 6 0 0 1 12 0v12Z" fill={hair} /> : null}
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {woman && !covered ? <path d="M-4.7-20.5c0-7 9.4-7 9.4 0-3-.6-5-1.8-6-3-1 1.4-2 2.2-3.4 3Z" fill={hair} /> : null}
      {!woman && seed % 3 === 0 ? <path d="M-4.7-21.5v-4.4c3-1.5 6.4-1.5 9.4 0v4.4c-3-1.2-6.4-1.2-9.4 0Z" fill="#0E1A2B" /> : null}
      {!woman && seed % 3 !== 0 ? <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill={hair} /> : null}
    </g>
  );
}

/** Every format on a page of 24 by 30. */
export const FORMAT_ART: Readonly<Record<Format, ReactNode>> = {
  csv: (
    <>
      <path d="M2 2h20v26H2Z" fill="#FFFFFF" />
      <path d="M5 8h4M12 8h6M5 13h6M14 13h3M5 18h3M11 18h6M5 23h5M13 23h4" strokeWidth="1.8" />
    </>
  ),
  pdf: (
    <>
      <path d="M2 2h20v26H2Z" fill="#FFFFFF" />
      <path d="M2 2h20v7H2Z" fill="#FF7970" />
      <path d="M5 13h14v11H5ZM5 17h14M12 13v11" fill="#FFF0EE" />
    </>
  ),
  image: (
    <>
      <path d="M2 4h20v22H2Z" fill="#BAE6FD" />
      <circle cx="8" cy="10" r="2.6" fill="#FFC857" />
      <path d="m2 26 8-10 5 6 3-3 4 5v2Z" fill="#36B9A0" />
    </>
  ),
};

/** Rows and columns go to the machine, a page and a picture go to people. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="CSV untuk mesin, PDF dan gambar untuk dibaca orang."
    >
      <g {...INK} strokeWidth="1">
        <g transform="translate(20 18) scale(3)">{FORMAT_ART.csv}</g>
        <path d="M100 62h26m-8-7 9 7-9 7" fill="none" strokeWidth="3" />
        <g transform="translate(126 18) scale(.62)">{MACHINE}</g>
        <path d="M236 16v138" stroke="#DCE5EE" strokeWidth="2" />
        <g transform="translate(252 14) scale(2.1)">{FORMAT_ART.pdf}</g>
        <g transform="translate(276 48) scale(2.1)">{FORMAT_ART.image}</g>
        <path d="M336 62h26m-8-7 9 7-9 7" fill="none" strokeWidth="3" />
        <g transform="translate(396 112)">
          <Person who="Bu Eli" x={0} y={0} size={3.2} />
        </g>
      </g>
      <g fontSize="17" fontWeight="700" fill="#0E1A2B" textAnchor="middle">
        <text x="118" y="146">
          Untuk mesin
        </text>
        <text x="338" y="146">
          Untuk dibaca orang
        </text>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Format Terbuka",
  art: <SummaryArt />,
  rule: "Untuk mesin, kirim format terbuka seperti CSV: satu baris judul kolom, lalu isinya. Untuk dibaca orang, PDF atau gambar.",
  note: <>
              Surat pengantar yang bertanda tangan boleh ikut sebagai PDF. Datanya tetap dikirim sebagai <strong>berkas terpisah</strong>.
            </>,
};
