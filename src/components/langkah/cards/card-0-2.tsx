import type { LangkahCard } from "./langkah-card";

export function iso(x: number, y: number, z: number): string {
  return `${((x - y) * 0.866).toFixed(1)},${((x + y) * 0.5 - z).toFixed(1)}`;
}

export function Box({
  at: [x, y, z],
  size: [w, d, h],
  fill: [top, left, right],
}: {
  readonly at: readonly [number, number, number];
  readonly size: readonly [number, number, number];
  readonly fill: readonly [top: string, left: string, right: string];
}) {
  return (
    <>
      <polygon fill={left} points={[iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)].join(" ")} />
      <polygon fill={right} points={[iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)].join(" ")} />
      <polygon fill={top} points={[iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)].join(" ")} />
    </>
  );
}

/** One pile of records becomes two different recaps. */
function SummaryIllustration() {
  const recaps = [
    { x: 196, name: "Per kecamatan", bars: [40, 15, 15] },
    { x: 322, name: "Per materi", bars: [45, 25] },
  ];
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Enam catatan pelatihan menjadi dua rekap: per kecamatan 40, 15, 15 dan per materi 45, 25"
    >
      <g transform="translate(74 74)" stroke="#0E1A2B" strokeWidth="1.5" strokeLinejoin="round">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Box
            key={i}
            at={[i % 2 ? -22 : -26, i % 2 ? -26 : -22, i * 8 - 12]}
            size={[48, 48, 4]}
            fill={["#FFFFFF", "#DCE5EE", "#B8C6D6"]}
          />
        ))}
        <path
          d={`M${iso(-14, -14, 32)}L${iso(14, -14, 32)}M${iso(-14, -4, 32)}L${iso(6, -4, 32)}`}
          stroke="#009FE3"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M146 78h26m-8-8 8 8-8 8"
        fill="none"
        stroke="#0E1A2B"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {recaps.map(({ x, name, bars }) => (
        <g key={name} fontWeight="700" textAnchor="middle" fill="#0E1A2B">
          <g stroke="#0E1A2B" strokeWidth="1.3" strokeLinejoin="round">
            {bars.map((value, i) => (
              <g key={i} transform={`translate(${x + (bars.length === 2 ? 36 : 18) + i * 36} 112)`}>
                <Box at={[-9, -9, 0]} size={[18, 18, value * 1.4]} fill={["#BAE6FD", "#009FE3", "#0073A8"]} />
              </g>
            ))}
          </g>
          {bars.map((value, i) => (
            <text key={i} x={x + (bars.length === 2 ? 36 : 18) + i * 36} y={98 - value * 1.4} fontSize="13">
              {value}
            </text>
          ))}
          <text x={x + 54} y="146" fontSize="13">
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Mengolah Data",
  art: <SummaryIllustration />,
  rule: "Mengolah data berarti mengubah banyak catatan menjadi rekap (tabulasi) yang menjawab pertanyaan.",
  note: <>
              Sebelum merekap, tanyakan dua hal: <strong>dikelompokkan per apa</strong>, dan{" "}
              <strong>apa yang dihitung</strong>. Kadang lembarnya, kadang isinya.
            </>,
};
