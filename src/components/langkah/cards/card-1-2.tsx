import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** The same column twice: another unit in the head, so every figure changes along. */
function SummaryArt() {
  const columns = [
    { x: 24, head: "Panjang (m)", figures: ["2.000", "800", "3.500"] },
    { x: 266, head: "Panjang (km)", figures: ["2", "0,8", "3,5"] },
  ];
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Kolom Panjang (m) berisi 2.000, 800, dan 3.500. Sebagai Panjang (km) isinya 2, 0,8, dan 3,5."
    >
      <image href={sceneSrc("units-in-column")} width="440" height="164" />
      {columns.map(({ x, head, figures }) => (
        <g key={head} fill="#0E1A2B" textAnchor="middle" fontWeight="700">
          <text x={x + 75} y="39" fontSize="16">
            {head}
          </text>
          {figures.map((figure, i) => (
            <text key={figure} x={x + 75} y={73 + i * 31} fontSize="18">
              {figure}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Satuan",
  art: <SummaryArt />,
  rule: "Satu kolom, satu satuan, tertulis di judul kolom. Sebelum menjumlahkan, samakan dulu satuannya, dan kalau isinya belum jelas, tanyakan.",
  fill: {
    words: ["tanyakan", "perkirakan", "samakan"],
    hint: {
      explain: "Ingat jerigen air yang isinya tidak tertulis tadi.",
      ask: "Angka yang beda ukuran diapakan, dan isi yang tidak tertulis diapakan?",
    },
  },
  note: <>
              Kalau satuan di judul kolom diganti, <strong>semua angkanya ikut diganti</strong>. Panjang adalah
              ukuran, yaitu apa yang diukur; m dan km adalah satuannya.
            </>,
};
