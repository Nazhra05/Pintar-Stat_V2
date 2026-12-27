import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** A row and a column that are both 20 off, crossing at one figure. */
function SummaryArt() {
  const rows = [
    ["20", "10", "30"],
    ["20", "20", "60"],
    ["60", "30", "90"],
  ];
  return (
    <svg
      viewBox="0 0 440 176"
      role="img"
      aria-label="Tabel kecil. Satu baris berisi 20 dan 20, jumlahnya tertulis 60. Satu kolom berisi 20 dan 20, jumlahnya tertulis 60."
    >
      <image href={sceneSrc("table-one-off")} width="440" height="176" />
      <g fill="#0E1A2B" textAnchor="middle" fontWeight="700" fontSize="21">
        {rows.map((figures, row) =>
          figures.map((figure, col) => (
            <text key={`${row} ${col}`} x={124 + col * 96} y={45 + row * 50}>
              {figure}
            </text>
          ))
        )}
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Konsistensi Total",
  art: <SummaryArt />,
  rule: "Kalau hitungannya tidak cocok, jangan ganti totalnya supaya pas. Cari baris dan kolom yang sama-sama tidak cocok, lalu lihat sumbernya.",
  fill: {
    words: ["sumbernya", "judulnya", "totalnya"],
    hint: {
      explain: "Ingat bundel potongan tiket yang kamu buka tadi.",
      ask: "Apa yang tidak boleh kamu paksakan, dan ke mana kamu mengecek angkanya?",
    },
  },
  note: <>
              Total yang cocok pun belum tentu isinya benar. Rencana boleh diatur supaya pas, catatan tidak. Ada istilah
              yang mirip, <strong>konsistensi statistik</strong>: datamu selaras dengan data dari sumber lain.
            </>,
};
