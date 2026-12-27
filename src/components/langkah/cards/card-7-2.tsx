import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** A list of which one column is left, and the table in which the small row stands with its neighbour. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 176"
      role="img"
      aria-label="Kiri: daftar yang hanya menyisakan kolom kecamatan. Kanan: tabel dengan baris kecil yang sudah digabung, 9 dan 12, total 21."
    >
      <image href={sceneSrc("list-to-merged-table")} width="440" height="176" />
      {[
        ["9", 69],
        ["12", 108],
        ["21", 145],
      ].map(([figure, y]) => (
        <text key={figure} x="380" y={y} textAnchor="middle" fontSize="20" fontWeight="700" fill="#0E1A2B">
          {figure}
        </text>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Kerahasiaan",
  art: <SummaryArt />,
  rule: "Orang bisa dikenali tanpa namanya. Buang juga kolom yang menunjuk ke satu orang, dan gabungkan baris yang isinya terlalu sedikit. Daftar lengkap hanya untuk yang berhak.",
  fill: {
    words: ["baris", "total", "kolom"],
    hint: {
      explain: "Ingat daftar untuk papan pengumuman dan tabel untuk koran.",
      ask: "Di tabel, mana yang berjajar ke bawah dan mana yang ke samping?",
    },
  },
  note: <>
              Sebelum tabelmu terbit, cari dulu <strong>baris yang isinya paling sedikit</strong>. Kalau hanya angka itu yang ditutup, totalnya masih membukanya.
            </>,
};
