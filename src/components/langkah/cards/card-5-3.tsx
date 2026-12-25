import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function Cob({ x, y, color }: { readonly x: number; readonly y: number; readonly color: string }) {
  return (
    <>
      <path d={`M${x - 9} ${y + 1}l5-3v5Z`} fill="#D9A05B" strokeWidth="1" />
      <ellipse cx={x} cy={y} rx="5.8" ry="2.8" fill={color} strokeWidth="1.1" />
    </>
  );
}

/** A sheet from the catalogue with the five parts, and a glass that looks for it. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 190"
      role="img"
      aria-label="Lembar standar luas panen dari katalog BPS dengan lima isian: konsep, definisi, klasifikasi, ukuran, dan satuan."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M40 24 52 12h270v154l-12 12Z" fill="#0073A8" />
        <path d="M40 24h270v154H40Z" fill="#FFFFFF" />
        <path d="M40 24h270v30H40Z" fill="#BAE6FD" />
      </g>
      <text x="54" y="45" fontSize="17" fontWeight="700" fill="#0E1A2B">
        luas panen
      </text>
      {["Konsep", "Definisi", "Klasifikasi", "Ukuran", "Satuan"].map((label, i) => (
        <g key={label}>
          <text x="54" y={74 + i * 23} fontSize="14.5" fontWeight="600" fill="#0E1A2B">
            {label}
          </text>
          <rect x="156" y={65 + i * 23} width={label === "Definisi" ? 138 : 76} height="9" rx="4.5" fill={i % 2 ? "#99DCF8" : "#DCE5EE"} />
        </g>
      ))}
      <g {...INK} strokeWidth="2">
        <path d="M372 118l34 40" stroke="#0E1A2B" strokeWidth="15" />
        <path d="M372 118l34 40" stroke="#F59E0B" strokeWidth="10" />
        <circle cx="350" cy="92" r="36" fill="#EBF8FE" strokeWidth="6" />
      </g>
      <g {...INK} transform="translate(350 104) scale(1.35)">
        <Cob x={-7} y={4} color="#FFC857" />
        <Cob x={8} y={4} color="#FFC857" />
        <Cob x={1} y={-3} color="#FFC857" />
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Standar Data",
  art: <SummaryArt />,
  rule: "Cari dulu di katalog BPS, juga dengan kata lain, lalu baca artinya. Kalau standarnya belum ada, tanya Diskominfo.",
  note: <>
              Kalau satuan di templat lain dari standarnya, ikuti templatnya. Kalau sebuah standar tidak cocok dengan
              keadaan di lapangan, sampaikan masukanmu lewat <strong>Diskominfo</strong>.
            </>,
};
