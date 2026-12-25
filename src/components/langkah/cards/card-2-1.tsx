import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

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
      <g {...INK} strokeWidth="1.8">
        <path d="M80 156l10 10h280V26l-10-10v140Z" fill="#DCE5EE" />
        <rect x="80" y="16" width="280" height="140" fill="#FFFFFF" />
        <path d="M80 109h280M267 16v140" />
      </g>
      <g fill="#FFC857" fillOpacity="0.45">
        <rect x="80" y="62" width="280" height="47" />
        <rect x="80" y="16" width="93" height="140" />
      </g>
      <rect x="84" y="65" width="85" height="41" rx="9" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="4" />
      <g fill="#0E1A2B" textAnchor="middle" fontWeight="700" fontSize="21">
        {rows.map((figures, row) =>
          figures.map((figure, col) => (
            <text key={`${row} ${col}`} x={126 + col * 94} y={47 + row * 47}>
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
  rule: "Kalau total tidak cocok, jangan ganti totalnya supaya pas. Cari baris dan kolom yang sama-sama tidak cocok, lalu lihat sumbernya.",
  note: <>
              Total yang cocok pun belum tentu isinya benar. Rencana boleh diatur supaya pas, catatan tidak. Ada istilah
              yang mirip, <strong>konsistensi statistik</strong>: datamu selaras dengan data dari sumber lain.
            </>,
};
