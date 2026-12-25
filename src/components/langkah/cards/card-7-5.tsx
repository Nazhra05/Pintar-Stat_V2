import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export const times = (n: number) => Array.from({ length: n }, (_, i) => i);

export const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];

/** Looks to the left, 40 long, with its middle on (0, 0). */
export const FISH = (
  <>
    <path d="M10 0 21-8v16Z" fill="#0073A8" />
    <path d="M-20 0c6-10 22-12 32 0-10 12-26 10-32 0Z" fill="#36B9A0" />
    <path d="M-9-6c3 4 3 8 0 12M-2-2l4 2-4 2" fill="none" />
    <path d="M-14-2v.1" strokeWidth="2.6" />
  </>
);

/** A happy and an angry face on the same scale, and a fish that is measured, not wished longer. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Kiri: formulir yang puas dan yang kecewa terletak sama tinggi di timbangan. Kanan: seekor ikan di atas penggaris."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M112 146V44" strokeWidth="5" />
        <path d="M76 146h72v12H76Z" fill="#D9A05B" />
        <path d="M44 48h136" strokeWidth="5" />
        <circle cx="112" cy="42" r="8" fill="#FFC857" />
        {[44, 180].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 48 ${x - 30} 122M${x} 48l30 74`} fill="none" />
            <path d={`M${x - 36} 122h72c-4 14-68 14-72 0Z`} fill="#BAE6FD" />
            <path d={`M${x - 22} 76h44v46h-44Z`} fill="#FFFFFF" />
            <circle cx={x} cy="98" r="14" fill={SKINS[i]} />
            <path d={`M${x - 5} 95v.1M${x + 5} 95v.1`} strokeWidth="3.4" />
            <path d={i === 0 ? `M${x - 6} 102c3 5 9 5 12 0` : `M${x - 6} 106c3-5 9-5 12 0`} fill="none" />
          </g>
        ))}
        <g transform="translate(332 74) scale(3.6)" strokeWidth=".6">
          {FISH}
        </g>
        <path d="M248 122h172v26H248Z" fill="#FFC857" />
        <path d="M420 122l8-7v26l-8 7ZM248 122l8-7h172l-8 7Z" fill="#F0C48A" />
        {times(16).map((i) => (
          <path key={i} d={`M${259 + i * 10} 122v${i % 5 ? 8 : 14}`} />
        ))}
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Objektivitas",
  art: <SummaryArt />,
  rule: "Aturannya sama untuk yang memuji dan yang mengeluh. Angka berubah karena ada bukti, bukan karena ada yang meminta. Dalam kabar, tulis angkanya, arahnya, dan sebab yang ada datanya.",
  note: <>
              Kalau ada yang minta angkanya diubah, tanyakan dulu: <strong>apa buktinya?</strong> Kadang yang meminta memang benar.
            </>,
};
