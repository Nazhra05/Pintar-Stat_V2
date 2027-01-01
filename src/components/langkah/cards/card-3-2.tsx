import { writeNumber } from "@/domain/learning/calculator";
import { PLOT, drawnHeight, priceCaseOf, ticksOf, type Axis } from "@/domain/learning/kelas-3-2";
import type { LangkahCard } from "./langkah-card";
import "./card-3-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const PLOT_LEFT = 44;

const PLOT_TOP = 12;

const FLOOR = PLOT_TOP + PLOT.height;

const BAR_COLORS = ["#009FE3", "#FFC857", "#FF7970"];

/** Every chart of this Langkah. The heights come from the same functions that judge them. */
export function Chart({
  line = false,
  title,
  caption,
  labels,
  values,
  axis,
  notes,
  compact = false,
}: {
  readonly line?: boolean;
  readonly title: string;
  /** What stands above it, when that is not the title; empty for nothing. */
  readonly caption?: string;
  readonly labels: readonly string[];
  readonly values: readonly number[];
  readonly axis: Axis;
  /** The figures, written small under the names. */
  readonly notes?: readonly string[];
  /** Half as wide: larger letters, and only the two ends of the axis. */
  readonly compact?: boolean;
}) {
  const slot = PLOT.width / values.length;
  const yOf = (value: number) => FLOOR - drawnHeight(value, axis) * PLOT.height;
  const xOf = (i: number) => PLOT_LEFT + (i + 0.5) * slot;
  const ticks = compact ? [axis.start, axis.top] : ticksOf(axis);
  const size = compact ? 26 : 13;
  const left = compact ? -42 : 0;
  const height = FLOOR + (compact ? 38 : 24) + (notes ? 18 : 0);
  const read = labels.map((label, i) => `${label} ${writeNumber(values[i])}`).join(", ");
  const above = caption ?? title;
  return (
    <figure className="l32-chart">
      {above ? <figcaption>{above}</figcaption> : null}
      <svg
        viewBox={`${left} 0 ${PLOT_LEFT + PLOT.width + 8 - left} ${height}`}
        role="img"
        aria-label={`${title}. Sumbunya ${writeNumber(axis.start)} sampai ${writeNumber(axis.top)}. ${read}.`}
      >
        <g fontSize={size} fill="#0E1A2B" textAnchor="end">
          {ticks.map((tick) => (
            <g key={tick}>
              <path d={`M${PLOT_LEFT} ${yOf(tick)}h${PLOT.width}`} stroke="#DCE5EE" strokeWidth="1.2" />
              <text x={PLOT_LEFT - 7} y={yOf(tick) + size * 0.35}>
                {writeNumber(tick)}
              </text>
            </g>
          ))}
        </g>
        {line ? (
          <g {...INK}>
            <path
              className="l32-line"
              d={values.map((value, i) => `${i === 0 ? "M" : "L"}${xOf(i)} ${yOf(value)}`).join("")}
              fill="none"
              stroke="#0073A8"
              strokeWidth={compact ? 6 : 4}
            />
            {values.map((value, i) => (
              <circle key={labels[i]} className="l32-dot" cx={xOf(i)} cy={yOf(value)} r={compact ? 7 : 5} fill="#FFFFFF" />
            ))}
          </g>
        ) : (
          values.map((value, i) => (
            <rect
              key={labels[i]}
              className="l32-bar"
              x={xOf(i) - slot * 0.29}
              y={yOf(value)}
              width={slot * 0.58}
              height={FLOOR - yOf(value)}
              fill={BAR_COLORS[i]}
              {...INK}
            />
          ))
        )}
        <path d={`M${PLOT_LEFT} ${PLOT_TOP - 6}V${FLOOR}h${PLOT.width}`} fill="none" stroke="#0E1A2B" strokeWidth="2" />
        <g textAnchor="middle" fill="#0E1A2B">
          {labels.map((label, i) => (
            <g key={label}>
              <text x={xOf(i)} y={FLOOR + size + 5} fontSize={size} fontWeight="600">
                {label}
              </text>
              {notes ? (
                <text x={xOf(i)} y={FLOOR + size + 21} fontSize="12" fill="#4A5B70">
                  {notes[i]}
                </text>
              ) : null}
            </g>
          ))}
        </g>
      </svg>
    </figure>
  );
}

function SummaryArt() {
  const { prices, top } = priceCaseOf(0);
  const shown = [prices[0], prices[2]];
  return (
    <div>
      {[46, 0].map((start) => (
        <div key={start} className="l32-paper">
          <Chart
            title="Harga cabai sekilo (ribu rupiah)"
            caption={`Mulai dari ${start}`}
            labels={shown.map(({ place }) => place)}
            values={shown.map(({ price }) => price)}
            axis={{ start, top }}
            compact
          />
        </div>
      ))}
    </div>
  );
}

export const CARD: LangkahCard = {
  title: "Sumbu Grafik",
  art: <SummaryArt />,
  rule: "Sumbu grafik batang mulai dari 0. Grafik garis boleh mulai dari angka lain, asal tertulis. Baca angka di sumbunya sebelum membandingkan.",
  fill: {
    words: ["garis", "lingkaran", "batang"],
    hint: {
      explain: "Ingat papan harga cabai dan grafik suhu yang kamu atur angka awalnya.",
      ask: "Grafik mana yang dibaca dari tingginya, dan mana yang dari naik turunnya?",
    },
  },
  note: "Dua grafik berdampingan perlu sumbu yang sama: mulai dari angka yang sama, dan sampai angka yang sama. Kalau berbeda, tinggi batangnya tidak bisa dibandingkan.",
};
