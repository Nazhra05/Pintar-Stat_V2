import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** Last year is four blocks of 50, this year five: one block more on four. */
function SummaryArt() {
  const columns = [
    { x: 100, name: "Tahun lalu", visitors: 200 },
    { x: 294, name: "Tahun ini", visitors: 250 },
  ];
  return (
    <svg
      viewBox="0 0 440 190"
      role="img"
      aria-label="Tahun lalu 200, digambar sebagai empat kotak berisi 50. Tahun ini 250, lima kotak. Yang bertambah satu kotak dari empat, jadi naik 25%."
    >
      <image href={sceneSrc("growth-blocks")} width="440" height="190" />
      <g fill="#0E1A2B" fontWeight="700">
        {columns.map(({ x, name, visitors }) => (
          <text key={name} x={x - 12} y="100" textAnchor="end" fontSize="15">
            {name}
            <tspan x={x - 12} dy="24" fontSize="21">
              {visitors}
            </tspan>
          </text>
        ))}
        <text x="384" y="44" fontSize="21" fill="#B45309">
          +25%
        </text>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Pertumbuhan",
  art: <SummaryArt />,
  rule: "Pertumbuhan adalah perubahan dalam persen dari keadaan sebelumnya. Tulis juga selisih angkanya, dan sebutkan waktu pembanding.",
  fill: {
    words: ["selisih", "pembanding", "persen"],
    hint: {
      explain: "Ingat kamu mengetuk sendiri bulan yang mau dibandingkan.",
      ask: "Mana yang menunjukkan besarnya perubahan, mana jumlah orangnya, dan dibanding kapan?",
    },
  },
  note: <>
              Caranya: selisih dibagi angka sebelumnya, lalu dikali 100. Kalau yang berubah sudah berupa persen, misalnya
              dari 10% ke 15%, sebut naik 5 <strong>poin persen</strong>, bukan 5 persen.
            </>,
};
