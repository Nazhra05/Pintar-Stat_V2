import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** One table with its three folders. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 176"
      role="img"
      aria-label="Satu tabel dengan tiga map: metadata kegiatan, metadata variabel, dan metadata indikator."
    >
      <image href={sceneSrc("three-metadata-folders")} width="440" height="176" />
      <g data-names fontSize="15" fontWeight="700" textAnchor="middle" fill="#0E1A2B">
        {["Kegiatan", "Variabel", "Indikator"].map((name, i) => (
          <text key={name} x={70 + i * 150} y="171">
            {name}
          </text>
        ))}
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Jenis Metadata",
  art: <SummaryArt />,
  rule: "Kapan dan bagaimana datanya dikumpulkan ada di metadata kegiatan. Arti isi kolomnya ada di metadata variabel. Cara menghitung dan membaca angkanya ada di metadata indikator.",
  fill: {
    words: ["variabel", "indikator", "kegiatan"],
    hint: {
      explain: "Ingat kamu memberi tiap tamu satu map.",
      ask: "Tiap kalimat bicara soal pencatatannya, isi kolomnya, atau hitungannya?",
    },
  },
  note: <>
              Kalau kamu mengisi metadata indikator, jangan lewatkan <strong>Interpretasi</strong>. Isian itu yang paling sering kosong.
            </>,
};
