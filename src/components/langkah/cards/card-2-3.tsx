import { averageOf, medianOf } from "@/domain/learning/kelas-2-3";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Five blocks, one of them far higher: its height pulls the average up, the middle one stays where it is. */
function SummaryArt() {
  const values = [5, 10, 10, 15, 60];
  const [bottom, unit] = [158, 2.2];
  const yOf = (value: number) => bottom - value * unit;
  const marks = [
    { value: averageOf(values), words: `Rata-rata ${averageOf(values)}`, color: "#0073A8" },
    { value: medianOf(values), words: `Median ${medianOf(values)}`, color: "#B45309" },
  ];
  return (
    <svg
      viewBox="0 0 440 184"
      role="img"
      aria-label="Lima balok setinggi 5, 10, 10, 15, dan 60. Garis rata-rata ada di 20, garis median di 10."
    >
      {marks.map(({ value, words, color }) => (
        <g key={words}>
          <path d={`M34 ${yOf(value)}H318`} stroke={color} strokeWidth="2.6" strokeDasharray="7 6" strokeLinecap="round" />
          <text x="326" y={yOf(value) + 5} fill={color} fontSize="16" fontWeight="700">
            {words}
          </text>
        </g>
      ))}
      {values.map((value, i) => (
        <g key={i} transform={`translate(${66 + i * 54} 0)`} {...INK} strokeWidth="1.7">
          <path d={`M-18 ${yOf(value)}V${bottom}L0 ${bottom + 9}V${yOf(value) + 9}Z`} fill={value === 60 ? "#FFC857" : "#009FE3"} />
          <path d={`M18 ${yOf(value)}V${bottom}L0 ${bottom + 9}V${yOf(value) + 9}Z`} fill={value === 60 ? "#F59E0B" : "#0073A8"} />
          <path d={`M-18 ${yOf(value)} 0 ${yOf(value) - 9} 18 ${yOf(value)} 0 ${yOf(value) + 9}Z`} fill={value === 60 ? "#FFE3A3" : "#BAE6FD"} />
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Rata-rata dan Median",
  art: <SummaryArt />,
  rule: "Kalau yang dicari jatah yang sama besar, pakai rata-rata. Kalau yang dicari kebiasaan dan ada angka yang jauh sendiri, pakai median.",
  note: "Periksa dulu angka yang jauh sendiri sebelum kamu mengabaikannya, karena bisa jadi itu salah ketik.",
};
