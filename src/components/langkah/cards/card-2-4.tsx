import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Last year is four blocks of 50, this year five: one block more on four. */
function SummaryArt() {
  const columns = [
    { x: 100, blocks: 4, name: "Tahun lalu", visitors: 200 },
    { x: 294, blocks: 5, name: "Tahun ini", visitors: 250 },
  ];
  return (
    <svg
      viewBox="0 0 440 190"
      role="img"
      aria-label="Tahun lalu 200, digambar sebagai empat kotak berisi 50. Tahun ini 250, lima kotak. Yang bertambah satu kotak dari empat, jadi naik 25%."
    >
      <g {...INK} strokeWidth="1.8">
        {columns.map(({ x, blocks }) =>
          Array.from({ length: blocks }, (_, i) => {
            const y = 132 - i * 25;
            const extra = i === 4;
            return (
              <g key={`${x} ${i}`}>
                <path d={`M${x} ${y}l41 14v25l-41-14Z`} fill={extra ? "#FFC857" : "#009FE3"} />
                <path d={`M${x + 41} ${y + 14}l41-14v25l-41 14Z`} fill={extra ? "#F59E0B" : "#0073A8"} />
                {i === blocks - 1 ? (
                  <path d={`M${x} ${y}l41-14 41 14-41 14Z`} fill={extra ? "#FFF8E6" : "#BAE6FD"} />
                ) : null}
              </g>
            );
          })
        )}
      </g>
      <g fill="#0E1A2B" fontWeight="700">
        {columns.map(({ x, name, visitors }) => (
          <text key={name} x={x - 12} y="100" textAnchor="end" fontSize="15">
            {name}
            <tspan x={x - 12} dy="24" fontSize="21">
              {visitors}
            </tspan>
          </text>
        ))}
        <text x="384" y="44" fontSize="21" fill="#B45309">
          +25%
        </text>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Pertumbuhan",
  art: <SummaryArt />,
  rule: "Pertumbuhan dihitung dari keadaan sebelumnya. Tulis selisihnya dan persennya, dan sebutkan dibanding kapan.",
  note: <>
              Caranya: selisih dibagi angka sebelumnya, lalu dikali 100. Kalau yang berubah sudah berupa persen, misalnya
              dari 10% ke 15%, sebut naik 5 <strong>poin persen</strong>, bukan 5 persen.
            </>,
};
