import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** A list of which one column is left, and the table in which the small row stands with its neighbour. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 176"
      role="img"
      aria-label="Kiri: daftar yang hanya menyisakan kolom kecamatan. Kanan: tabel dengan baris kecil yang sudah digabung, 9 dan 12, total 21."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M16 20h176v136H16Z" fill="#FFFFFF" />
        <path d="M192 20l10-8v136l-10 8ZM16 20l10-8h176l-10 8Z" fill="#DCE5EE" />
        {[0, 1, 3, 4].map((column) => (
          <path key={column} d={`M${23 + column * 34} 30h26v116h-26Z`} fill="#4A5B70" />
        ))}
        <path d="M88 30h32v20H88Z" fill="#009FE3" />
        {[64, 80, 96, 112, 128].map((y) => (
          <path key={y} d={`M92 ${y}h24`} strokeWidth="2.6" />
        ))}
        <path d="M218 84h26M236 76l9 8-9 8" fill="none" strokeWidth="3" />
        <path d="M260 20h152v136H260Z" fill="#FFFFFF" />
        <path d="M412 20l10-8v136l-10 8ZM260 20l10-8h152l-10 8Z" fill="#DCE5EE" />
        <path d="M260 20h152v22H260Z" fill="#BAE6FD" />
        <path d="M260 82h152M260 120h152M356 20v136" />
        <path d="M276 56h62M276 68h46M276 101h54M276 138h40" strokeWidth="2.6" />
      </g>
      {[
        ["9", 69],
        ["12", 108],
        ["21", 145],
      ].map(([figure, y]) => (
        <text key={figure} x="384" y={y} textAnchor="middle" fontSize="20" fontWeight="700" fill="#0E1A2B">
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
  note: <>
              Sebelum tabelmu terbit, cari dulu <strong>baris yang isinya paling sedikit</strong>. Kalau hanya angka itu yang ditutup, totalnya masih membukanya.
            </>,
};
