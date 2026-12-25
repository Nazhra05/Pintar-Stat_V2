import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Two lists that write the name differently and meet in the code. */
function SummaryArt() {
  const lists = [
    { x: 20, name: "Kec. Sangir", fill: "#BAE6FD" },
    { x: 270, name: "SGR", fill: "#FFC857" },
  ];
  return (
    <svg
      viewBox="0 0 440 150"
      role="img"
      aria-label="Dua daftar menulis Kec. Sangir dan SGR. Keduanya bertemu lewat kode 13.11.01."
    >
      <path d="M165 97h110" stroke="#009FE3" strokeWidth="7" strokeLinecap="round" />
      {lists.map(({ x, name, fill }) => (
        <g key={name} {...INK} strokeWidth="1.8">
          <path d={`M${x} 130l10 10h140V28l-10-10v112Z`} fill="#DCE5EE" />
          <rect x={x} y="18" width="140" height="112" fill="#FFFFFF" />
          <rect x={x} y="18" width="140" height="44" fill={fill} />
          <rect x={x + 14} y="79" width="112" height="36" rx="10" fill="#009FE3" />
          <g stroke="none" textAnchor="middle" fontWeight="700" fill="#0E1A2B">
            <text x={x + 70} y="46" fontSize="17">
              {name}
            </text>
            <text x={x + 70} y="103" fontSize="18">
              13.11.01
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Kode Referensi",
  art: <SummaryArt />,
  rule: "Gabungkan tabel lewat kode, bukan lewat nama. Kodenya harus dari daftar yang sama. Kalau daftarnya beda, pakai tabel penghubung.",
  note: <>
              Data yang disepakati untuk dipakai bersama, misalnya data penduduk, namanya <strong>data induk</strong>.
              Kode hanya menandai barisnya, jadi angkanya tetap perlu diperiksa.
            </>,
};
