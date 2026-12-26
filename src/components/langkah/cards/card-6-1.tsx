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
      {["Kegiatan", "Variabel", "Indikator"].map((name, i) => (
        <text key={name} x={70 + i * 150} y="171" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0E1A2B">
          {name}
        </text>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Jenis Metadata",
  art: <SummaryArt />,
  rule: "Kapan dan bagaimana datanya dikumpulkan ada di metadata kegiatan. Arti isi kolomnya ada di metadata variabel. Cara menghitung dan membaca angkanya ada di metadata indikator.",
  note: <>
              Kalau kamu mengisi metadata indikator, jangan lewatkan <strong>Interpretasi</strong>. Isian itu yang paling sering kosong.
            </>,
};
