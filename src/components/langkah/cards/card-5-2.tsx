import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Three books with the ropes at the same places, so that they add up to one. */
function SummaryArt() {
  const columns = [
    { x: 96, width: 88, words: "0-4", fill: "#BAE6FD", counts: [7, 10, 4] },
    { x: 184, width: 132, words: "5-59", fill: "#FFFFFF", counts: [6, 3, 5] },
    { x: 316, width: 112, words: "60 ke atas", fill: "#FFF8E6", counts: [1, 2, 3] },
  ];
  const rowAt = (i: number) => 34 + i * 40;
  return (
    <svg
      viewBox="0 0 440 214"
      role="img"
      aria-label="Tiga kolam memakai kelompok umur yang sama: 0-4, 5-59, dan 60 ke atas. Baris 0-4 berisi 7, 10, dan 4, bersama-sama 21."
    >
      {columns.map(({ x, width, words, fill, counts }) => (
        <g key={words}>
          {counts.map((count, i) => (
            <g key={i}>
              <rect x={x} y={rowAt(i)} width={width} height="32" fill={fill} {...INK} />
              <text x={x + width / 2} y={rowAt(i) + 23} fontSize="19" fontWeight="700" textAnchor="middle" fill="#0E1A2B">
                {count}
              </text>
            </g>
          ))}
          <text x={x + width / 2} y="22" fontSize="16" fontWeight="600" textAnchor="middle" fill="#0E1A2B">
            {words}
          </text>
          <text x={x + width / 2} y="194" fontSize="28" fontWeight="700" textAnchor="middle" fill="#0073A8">
            {counts.reduce((sum, count) => sum + count, 0)}
          </text>
        </g>
      ))}
      {["Kolam A", "Kolam B", "Kolam C"].map((name, i) => (
        <text key={name} x="8" y={rowAt(i) + 22} fontSize="16" fontWeight="500" fill="#0E1A2B">
          {name}
        </text>
      ))}
      <text x="8" y="192" fontSize="16" fontWeight="700" fill="#0E1A2B">
        Bersama
      </text>
      <path d="M184 28v138M316 28v138" fill="none" stroke="#E5484D" strokeWidth="5" strokeDasharray="7 6" />
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Klasifikasi",
  art: <SummaryArt />,
  rule: "Setiap hal masuk tepat satu kelompok, dan semua kantor memakai kelompok yang sama.",
  note: <>
              Banyak kelompok sudah ada di katalog BPS. Kondisi bangunan, misalnya: <strong>baik</strong>,{" "}
              <strong>rusak ringan</strong>, <strong>rusak sedang</strong>, <strong>rusak berat</strong>, dan{" "}
              <strong>kritis</strong>.
            </>,
};
