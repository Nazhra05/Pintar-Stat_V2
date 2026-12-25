import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

export const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];

export const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

export function Farmer({ seed, booted }: { readonly seed: number; readonly booted: boolean }) {
  const skin = pick(SKINS, seed);
  return (
    <>
      <path d="M-5-11h4v10h-4ZM1-11h4v10H1Z" fill={skin} />
      {booted ? (
        <path d="M-6 0v-7h5v4c2 0 2.6 1 2.6 3ZM1 0v-7h5v4c2 0 2.6 1 2.6 3Z" fill="#FFC857" />
      ) : (
        <path d="M-6 0v-2c3-2 6 0 7 2ZM1 0v-2c3-2 6 0 7 2Z" fill={skin} />
      )}
      <path d="M-6.5-10v-7a6.5 6.5 0 0 1 13 0v7Z" fill={pick(SHIRTS, seed)} />
      <circle cy="-25" r="4.8" fill={skin} />
      {booted ? <path d="M-2-23.6c1 1.4 3 1.4 4 0" fill="none" /> : <circle cy="-23" r="1.3" fill="#0E1A2B" />}
      <path d="M-10-27 0-35l10 8c-6 2-14 2-20 0Z" fill="#F0C48A" />
    </>
  );
}

export const PHONE = (
  <>
    <path d="M-9-30h16v30H-9Z" fill="#4A5B70" />
    <path d="M7-30l4-3v30l-4 3Z" fill="#0E1A2B" />
    <path d="M-9-30l4-3h16l-4 3Z" fill="#7B8CA0" />
    <path d="M-6-26H4v18H-6Z" fill="#BAE6FD" />
    <circle cx="-1" cy="-4" r="1.6" fill="#FFFFFF" />
  </>
);

/** A figure that stands out, and the telephone to its source. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Tabel dengan satu angka yang janggal. Angka itu ditanyakan lewat telepon ke petani di sawahnya."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M24 34h132v108H24Z" fill="#FFFFFF" />
        <path d="M156 34l14-10v108l-14 10ZM24 34l14-10h132l-14 10Z" fill="#DCE5EE" />
        <path d="M24 34h132v22H24Z" fill="#BAE6FD" />
        <path d="M24 85h132M24 114h132M90 34v108" />
        <path d="M86 81h74v37H86Z" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="3.4" />
        <path d="M176 100c20 0 18-34 40-34M250 66c26 0 22 30 48 32" fill="none" stroke="#7B8CA0" strokeDasharray="5 6" strokeWidth="2.4" />
        <g transform="translate(233 104) scale(2.1)" strokeWidth=".9">{PHONE}</g>
        <path d="M296 126 358 98l66 28-64 28Z" fill="#BFE9DE" />
        <path d="M312 126l46-20 50 20-48 20Z" fill="#BAE6FD" />
        <g transform="translate(360 134) scale(2.3)" strokeWidth=".8">
          <Farmer seed={2} booted />
        </g>
      </g>
      <g fill="#0E1A2B" fontSize="19" fontWeight="700" textAnchor="middle">
        <text x="57" y="77">62</text>
        <text x="57" y="106">31</text>
        <text x="57" y="135">54</text>
        <text x="123" y="77">64</text>
        <text x="123" y="107">330</text>
        <text x="123" y="135">55</text>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Akurasi",
  art: <SummaryArt />,
  rule: "Angka yang janggal dan belum ada penjelasannya ditanyakan ke sumbernya, bukan ditebak. Angka yang terlalu rapi juga bisa janggal.",
  note: <>
              Angka yang janggal <strong>belum tentu keliru</strong>. Karena itu ditanyakan dulu, bukan langsung diganti.
            </>,
};
