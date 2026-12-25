import type { LangkahCard } from "./langkah-card";

/** Half of four, and a tenth of two hundred. */
function SummaryArt() {
  const dot = (x: number, y: number, r: number, on: boolean) => (
    <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={on ? "#009FE3" : "#DCE5EE"} stroke="#0E1A2B" strokeWidth={r > 6 ? 1.8 : 0.8} />
  );
  return (
    <svg
      viewBox="0 0 440 176"
      role="img"
      aria-label="50% dari 4 sapi itu 2 ekor. 10% dari 200 sapi itu 20 ekor."
    >
      {Array.from({ length: 4 }, (_, i) => dot(66 + (i % 2) * 38, 38 + Math.floor(i / 2) * 38, 13, i < 2))}
      {Array.from({ length: 200 }, (_, i) => dot(194 + (i % 20) * 11.4, 8 + Math.floor(i / 20) * 10.4, 4, i < 20))}
      <g fill="#0E1A2B" textAnchor="middle">
        <g fontWeight="700" fontSize="24">
          <text x="85" y="142">50%</text>
          <text x="302" y="142">10%</text>
        </g>
        <g fontSize="17">
          <text x="85" y="166">2 dari 4</text>
          <text x="302" y="166">20 dari 200</text>
        </g>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Persentase",
  art: <SummaryArt />,
  rule: "Persen baru berarti kalau tahu dari berapa. Kalau beberapa tempat digabung, hitung ulang dari jumlahnya.",
  note: <>
              Jadi tulis juga jumlah semuanya di sebelah persennya. Di standar data, <strong>Persentase</strong> itu
              ukurannya dan <strong>Persen</strong> satuannya.
            </>,
};
