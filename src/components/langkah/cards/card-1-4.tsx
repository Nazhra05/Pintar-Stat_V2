import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Two cells side by side: one says that somebody looked, the other that nobody knows yet. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Dua sel. Yang berisi 0 berarti sudah dicek dan tidak ada. Yang kosong berarti belum tahu."
    >
      {[
        { x: 30, fill: "#BAE6FD", words: "sudah dicek, tidak ada" },
        { x: 240, fill: "#FFFFFF", words: "belum tahu" },
      ].map(({ x, fill, words }, i) => (
        <g key={words} {...INK} strokeWidth="1.8">
          <path d={`M${x} 104l10 10h160V28l-10-10v86Z`} fill="#DCE5EE" />
          <rect x={x} y="18" width="160" height="86" fill={fill} strokeDasharray={i === 0 ? undefined : "7 6"} />
          <g stroke="none" fill="#0E1A2B" textAnchor="middle" fontWeight="700">
            {i === 0 ? (
              <text x={x + 80} y="79" fontSize="52">
                0
              </text>
            ) : null}
            <text x={x + 83} y="144" fontSize="15.5">
              {words}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Data Kosong dan Nol",
  art: <SummaryArt />,
  rule: "Angka 0 hanya untuk yang melapor nol. Yang belum melapor dibiarkan kosong dengan catatan, dan total selalu menyebut berapa yang sudah melapor.",
  note: <>
              Rata-rata dihitung dari yang sudah melapor, dan <strong>hasilnya masih sementara</strong>. Jangan
              diam-diam mengisi yang kosong dengan angka tahun lalu.
            </>,
};
