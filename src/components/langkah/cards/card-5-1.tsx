import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** A rope around those who count; the boxes and the porter stay outside it. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Tali mengelilingi tiga penjual yang dihitung. Gudang dan kuli angkut ada di luar tali."
    >
      <image href={sceneSrc("counted-in-rope")} width="440" height="170" />
      <g fill="#0E1A2B" textAnchor="middle" fontSize="17" fontWeight="700">
        {[1, 2, 3].map((number, i) => (
          <text key={number} x={64 + i * 88} y="52">
            {number}
          </text>
        ))}
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Definisi",
  art: <SummaryArt />,
  rule: "Tulis batasnya sebelum menghitung: siapa yang ikut dan siapa yang tidak. Kalau yang ikut berubah, angkanya tidak bisa langsung dibandingkan.",
  fill: {
    words: ["angkanya", "satuannya", "batasnya"],
    hint: {
      explain: "Ingat dua buku catatan vaksinasi rabies tadi.",
      ask: "Apa yang harus jelas sebelum menghitung, dan apa yang jadi tidak sebanding kalau itu diubah?",
    },
  },
  note: <>
              Sebelum menulis <strong>definisi</strong> sendiri, lihat dulu apakah BPS sudah punya.
            </>,
};
