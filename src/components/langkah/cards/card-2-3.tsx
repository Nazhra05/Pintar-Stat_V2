import { averageOf, medianOf } from "@/domain/learning/kelas-2-3";
import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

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
          <text data-names x="326" y={yOf(value) + 5} fill={color} fontSize="16" fontWeight="700">
            {words}
          </text>
        </g>
      ))}
      <image href={sceneSrc("average-and-median")} width="440" height="184" />
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Rata-rata dan Median",
  art: <SummaryArt />,
  rule: "Kalau yang dicari kebiasaan dan ada angka yang jauh sendiri, pakai median. Kalau yang dicari jatah yang sama besar, pakai rata-rata.",
  fill: {
    words: ["rata-rata", "total", "median"],
    hint: {
      explain: "Ingat papan untuk warga yang menunggu: satu warga menunggu jauh lebih lama.",
      ask: "Angka yang mana ikut tertarik oleh satu warga yang lama sekali itu?",
    },
  },
  note: "Periksa dulu angka yang jauh sendiri sebelum kamu mengabaikannya, karena bisa jadi itu salah ketik.",
};
