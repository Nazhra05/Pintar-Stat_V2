import type { LangkahCard } from "./langkah-card";

/** An isometric block. `x`, `y` is its front corner on the ground; `w` runs to the left, `d` to the right. */
export function Block({
  x,
  y,
  w,
  d,
  h,
  fill,
}: {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly fill: readonly [top: string, left: string, right: string];
}) {
  const top = y - h;
  return (
    <>
      <path d={`M${x} ${y}L${x - w} ${y - w / 2}V${top - w / 2}L${x} ${top}Z`} fill={fill[1]} />
      <path d={`M${x} ${y}L${x + d} ${y - d / 2}V${top - d / 2}L${x} ${top}Z`} fill={fill[2]} />
      <path
        d={`M${x} ${top}L${x - w} ${top - w / 2}L${x - w + d} ${top - (w + d) / 2}L${x + d} ${top - d / 2}Z`}
        fill={fill[0]}
      />
    </>
  );
}

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round" } as const;

export const BLUE = ["#BAE6FD", "#009FE3", "#0073A8"] as const;

export const PALE = ["#FFFFFF", "#EEF3F8", "#DCE5EE"] as const;

const AMBER = ["#FFFFFF", "#FFC857", "#F59E0B"] as const;

function SummaryArt() {
  const makers = [
    { x: 76, name: "Dasar", who: "BPS", fill: BLUE, h: 46 },
    { x: 220, name: "Sektoral", who: "Kantormu", fill: AMBER, h: 32 },
    { x: 364, name: "Khusus", who: "Kampus, organisasi", fill: PALE, h: 32 },
  ];
  return (
    <svg
      viewBox="0 0 440 150"
      role="img"
      aria-label="Statistik dasar dari BPS, sektoral dari kantormu, khusus dari kampus atau organisasi"
    >
      {makers.map(({ x, name, who, fill, h }) => (
        <g key={name} textAnchor="middle" fill="#0E1A2B">
          <g {...INK}>
            <Block x={x} y={104} w={36} d={36} h={h} fill={fill} />
            <path d={`M${x + 12} 98V82L${x + 22} 77V93Z`} fill="#FFFFFF" />
          </g>
          <text x={x} y="126" fontSize="15" fontWeight="700">
            {name}
          </text>
          <text x={x} y="144" fontSize="13">
            {who}
          </text>
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Statistik Dasar, Sektoral, Khusus",
  art: <SummaryArt />,
  rule: "Statistik dasar dibuat BPS untuk keperluan luas. Statistik sektoral dibuat instansi pemerintah untuk tugasnya. Statistik khusus dibuat lembaga atau masyarakat untuk kebutuhannya sendiri.",
  note: <>
              Rekap yang kamu susun di OPD adalah <strong>statistik sektoral</strong>.
            </>,
};
