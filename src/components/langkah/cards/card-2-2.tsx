import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** Half of four, and a tenth of two hundred. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 176"
      role="img"
      aria-label="50% dari 4 sapi itu 2 ekor. 10% dari 200 sapi itu 20 ekor."
    >
      <image href={sceneSrc("few-and-many")} width="440" height="116" />
      <g fill="#0E1A2B" textAnchor="middle">
        <g fontWeight="700" fontSize="24">
          <text x="85" y="142">50%</text>
          <text x="302" y="142">10%</text>
        </g>
        <g fontSize="17">
          <text x="85" y="166">2 dari 4</text>
          <text x="302" y="166">20 dari 200</text>
        </g>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Persentase",
  art: <SummaryArt />,
  rule: "Persen baru berarti kalau tahu dari berapa. Kalau beberapa tempat digabung, hitung ulang dari jumlahnya, bukan dari persennya.",
  fill: {
    words: ["persennya", "selisihnya", "jumlahnya"],
    hint: {
      explain: "Ingat dua kandang yang kamu gabungkan tadi.",
      ask: "Waktu dua tempat jadi satu, angka mana yang bisa langsung ditambahkan?",
    },
  },
  note: <>
              Jadi tulis juga jumlah semuanya di sebelah persennya. Di standar data, <strong>Persentase</strong> itu
              ukurannya dan <strong>Persen</strong> satuannya.
            </>,
};
