import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** The same column twice: another unit in the head, so every figure changes along. */
function SummaryArt() {
  const columns = [
    { x: 24, head: "Panjang (m)", figures: ["2.000", "800", "3.500"], fill: "#BAE6FD" },
    { x: 266, head: "Panjang (km)", figures: ["2", "0,8", "3,5"], fill: "#FFC857" },
  ];
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Kolom Panjang (m) berisi 2.000, 800, dan 3.500. Sebagai Panjang (km) isinya 2, 0,8, dan 3,5."
    >
      {columns.map(({ x, head, figures, fill }) => (
        <g key={head} {...INK} strokeWidth="1.8">
          <path d={`M${x} 144l10 10h150V26l-10-10v128Z`} fill="#DCE5EE" />
          <rect x={x} y="16" width="150" height="128" fill="#FFFFFF" />
          <rect x={x} y="16" width="150" height="35" fill={fill} />
          <path d={`M${x} 82h150M${x} 113h150`} stroke="#DCE5EE" />
          <g stroke="none" fill="#0E1A2B" textAnchor="middle" fontWeight="700">
            <text x={x + 75} y="39" fontSize="16">
              {head}
            </text>
            {figures.map((figure, i) => (
              <text key={figure} x={x + 75} y={73 + i * 31} fontSize="18">
                {figure}
              </text>
            ))}
          </g>
        </g>
      ))}
      <path d="M200 76h30v-9l18 15-18 15v-9h-30Z" fill="#009FE3" {...INK} strokeWidth="1.8" />
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Satuan",
  art: <SummaryArt />,
  rule: "Satu kolom, satu satuan, tertulis di judul kolom. Samakan dulu satuannya sebelum menjumlahkan, dan tanyakan kalau isinya belum jelas.",
  note: <>
              Kalau satuan di judul kolom diganti, <strong>semua angkanya ikut diganti</strong>. Panjang adalah
              ukuran, yaitu apa yang diukur; m dan km adalah satuannya.
            </>,
};
