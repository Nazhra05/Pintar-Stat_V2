import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** Two cells side by side: one says that somebody looked, the other that nobody knows yet. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Dua sel. Yang berisi 0 berarti sudah dicek dan tidak ada. Yang kosong berarti belum tahu."
    >
      <image href={sceneSrc("zero-and-empty")} y="6" width="440" height="116" />
      <g data-names fill="#0E1A2B" textAnchor="middle" fontSize="15.5" fontWeight="700">
        <text x="110" y="146">
          sudah dicek, tidak ada
        </text>
        <text x="330" y="146">
          belum tahu
        </text>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Data Kosong dan Nol",
  art: <SummaryArt />,
  rule: "Tulis nol kalau sudah dicek dan memang tidak ada. Yang belum melapor dibiarkan kosong dengan catatan, dan total selalu menyebut berapa yang sudah melapor.",
  fill: {
    words: ["kosong", "rata-rata", "nol"],
    hint: {
      explain: "Ingat papan untuk regu perahu: satu kecamatan sudah mengecek, satu lagi belum berkabar.",
      ask: "Tempat mana yang sudah boleh kamu beri angka, dan mana yang belum diketahui?",
    },
  },
  note: <>
              Rata-rata dihitung dari yang sudah melapor, dan <strong>hasilnya masih sementara</strong>. Jangan
              diam-diam mengisi yang kosong dengan angka tahun lalu.
            </>,
};
