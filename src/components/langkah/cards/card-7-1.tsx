import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** A figure that stands out, and the telephone to its source. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Tabel dengan satu angka yang janggal. Angka itu ditanyakan lewat telepon ke petani di sawahnya."
    >
      <image href={sceneSrc("odd-figure-asked")} width="440" height="170" />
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
  rule: "Kalau angka yang janggal belum dijelaskan, angka itu ditanyakan ke sumbernya, bukan ditebak. Angka yang terlalu rapi juga bisa janggal.",
  fill: {
    words: ["ditebak", "dijelaskan", "ditanyakan"],
    hint: {
      explain: "Ingat sepatu bot dan gambar telepon di baris tabelnya.",
      ask: "Kalau sebabnya belum diketahui, apa yang kamu lakukan pada angka aneh itu?",
    },
  },
  note: <>
              Angka yang janggal <strong>belum tentu keliru</strong>. Karena itu ditanyakan dulu, bukan langsung diganti.
            </>,
};
