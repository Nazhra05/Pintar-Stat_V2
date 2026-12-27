import { PEOPLE, SHAPES, SHAPE_NAMES, TOTAL, alongColumns, fittingChart, peopleTable, type Cell, type Chart, type Table } from "@/domain/learning/kelas-3-1";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const COLORS: Readonly<Record<string, string>> = {
  Sangir: "#009FE3",
  "Sungai Pagu": "#FFC857",
  "Pauh Duo": "#6758E8",
  Sayur: "#36B9A0",
  Plastik: "#009FE3",
  Kertas: "#FFC857",
  Lainnya: "#FF7970",
  [TOTAL]: "#4A5B70",
  // One market in a circle: a color for each month
  Mei: "#BAE6FD",
  Juni: "#009FE3",
  Juli: "#36B9A0",
  Agustus: "#FFC857",
};

export const PAPER = { width: 344, height: 184 };

const PLOT = { left: 26, right: 332, top: 40, bottom: 152 };

export const PIE = { x: 172, y: 108, r: 66 };

function colorName(table: Table, { rows, columns, shape }: Chart, { row, column }: Cell): string {
  return shape === "pie" && rows.length === 1 && columns.length > 1 ? table.columns[column] : table.names[row];
}

function cellsOf({ rows, columns }: Chart): readonly Cell[] {
  return columns.flatMap((column) => rows.map((row) => ({ row, column })));
}

/** Where a figure of the table stands in a chart with bars or lines. */
export function plotted(table: Table, chart: Chart, { row, column }: Cell) {
  const { rows, columns } = chart;
  const along = alongColumns(chart);
  const groups = along ? columns.length : rows.length;
  const bars = along ? rows.length : 1;
  const room = (PLOT.right - PLOT.left) / groups;
  const width = Math.min(46, (room * 0.8) / bars);
  const middle = PLOT.left + ((along ? columns.indexOf(column) : rows.indexOf(row)) + 0.5) * room;
  const most = Math.max(...cellsOf(chart).map((cell) => table.values[cell.row][cell.column]));
  return {
    middle,
    width,
    left: middle + (along ? rows.indexOf(row) - bars / 2 : -0.5) * width,
    y: PLOT.bottom - (table.values[row][column] / most) * (PLOT.bottom - PLOT.top),
  };
}

/** The two edges of a slice, in turns from the top. */
export function sliceOf(table: Table, chart: Chart, { row, column }: Cell): readonly [number, number] {
  const cells = cellsOf(chart);
  const figure = (cell: Cell) => table.values[cell.row][cell.column];
  const sum = cells.reduce((total, cell) => total + figure(cell), 0);
  const at = cells.findIndex((cell) => cell.row === row && cell.column === column);
  const from = cells.slice(0, at).reduce((total, cell) => total + figure(cell), 0);
  return [from / sum, (from + table.values[row][column]) / sum];
}

export function onCircle(turn: number, radius: number): readonly [number, number] {
  const angle = turn * 2 * Math.PI;
  return [PIE.x + radius * Math.sin(angle), PIE.y - radius * Math.cos(angle)];
}

function Shapes({ table, chart }: { readonly table: Table; readonly chart: Chart }) {
  const cells = cellsOf(chart);
  const color = (cell: Cell) => COLORS[colorName(table, chart, cell)];
  const key = ({ row, column }: Cell) => `${row} ${column}`;
  if (chart.shape === "pie") {
    return cells.map((cell) => {
      const [from, to] = sliceOf(table, chart, cell);
      if (to - from === 1) return <circle key={key(cell)} cx={PIE.x} cy={PIE.y} r={PIE.r} fill={color(cell)} />;
      const [[x1, y1], [x2, y2]] = [onCircle(from, PIE.r), onCircle(to, PIE.r)];
      return (
        <path
          key={key(cell)}
          d={`M${PIE.x} ${PIE.y}L${x1} ${y1}A${PIE.r} ${PIE.r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${x2} ${y2}Z`}
          fill={color(cell)}
        />
      );
    });
  }
  if (chart.shape === "bar") {
    return cells.map((cell) => {
      const { left, width, y } = plotted(table, chart, cell);
      return <path key={key(cell)} d={`M${left} ${PLOT.bottom}V${y}h${width}V${PLOT.bottom}Z`} fill={color(cell)} />;
    });
  }
  // With months along the bottom every row has its own line; otherwise one line runs from name to name
  const lines = alongColumns(chart)
    ? chart.rows.map((row) => cells.filter((cell) => cell.row === row))
    : [cells];
  return lines.map((line) => {
    const stroke = lines.length > 1 || line.length === 1 ? color(line[0]) : "#0073A8";
    const points = line.map((cell) => plotted(table, chart, cell));
    return (
      <g key={key(line[0])}>
        <path d={`M${points.map(({ middle, y }) => `${middle} ${y}`).join("L")}`} fill="none" strokeWidth="6.5" />
        <path d={`M${points.map(({ middle, y }) => `${middle} ${y}`).join("L")}`} fill="none" stroke={stroke} strokeWidth="4" />
        {points.map(({ middle, y }) => (
          <circle key={middle} cx={middle} cy={y} r="4.5" fill={stroke} />
        ))}
      </g>
    );
  });
}

/** Names can be read, figures cannot: along the axis stand only grey smudges. */
export function ChartPaper({ table, chart, bare = false }: { readonly table: Table; readonly chart: Chart; readonly bare?: boolean }) {
  const pie = chart.shape === "pie";
  const along = alongColumns(chart);
  const legend = bare || !(pie || along) ? [] : [...new Set(cellsOf(chart).map((cell) => colorName(table, chart, cell)))];
  const widths = legend.map((name) => name.length * 6.9 + 24);
  const start = (PAPER.width - widths.reduce((sum, width) => sum + width, 0)) / 2;
  const groups = along ? chart.columns.map((column) => table.columns[column]) : chart.rows.map((row) => table.names[row]);
  return (
    <>
      <path d={`M0 0H${PAPER.width}V${PAPER.height}H0Z`} fill="#FFFFFF" {...INK} />
      <g className="l31-names">
        {legend.map((name, i) => {
          const x = start + widths.slice(0, i).reduce((sum, width) => sum + width, 0);
          return (
            <g key={name}>
              <rect x={x + 4} y="13" width="11" height="11" fill={COLORS[name]} {...INK} />
              <text x={x + 19} y="23">
                {name}
              </text>
            </g>
          );
        })}
        {pie || bare
          ? null
          : groups.map((name, i) => (
              <text key={name} x={PLOT.left + ((i + 0.5) * (PLOT.right - PLOT.left)) / groups.length} y="171" textAnchor="middle">
                {name}
              </text>
            ))}
      </g>
      {pie ? null : (
        <g fill="none" strokeLinecap="round">
          {[0, 1, 2, 3].map((i) => {
            const y = PLOT.top + (i * (PLOT.bottom - PLOT.top)) / 4;
            return (
              <g key={i}>
                <path d={`M${PLOT.left} ${y}H${PLOT.right}`} stroke="#DCE5EE" strokeWidth="1.5" />
                <path d={`M10 ${y}h8`} stroke="#B8C6D6" strokeWidth="4" />
              </g>
            );
          })}
        </g>
      )}
      <g {...INK}>
        <Shapes table={table} chart={chart} />
        {pie ? null : <path d={`M${PLOT.left} ${PLOT.bottom}H${PLOT.right}`} strokeWidth="2" />}
      </g>
    </>
  );
}

/** The same three markets, three questions. */
function SummaryArt() {
  const table = peopleTable(0);
  const names = ["membandingkan", "berubah", "bagian dari semua"];
  return (
    <svg
      viewBox="0 0 440 142"
      role="img"
      aria-label="Grafik batang untuk membandingkan, garis untuk yang berubah dari waktu ke waktu, lingkaran untuk bagian dari semuanya."
    >
      {PEOPLE.map((errand, i) => (
        <g key={errand.who} transform={`translate(${4 + i * 146} 6)`}>
          <g transform="scale(.407)">
            <ChartPaper table={table} chart={fittingChart(table, errand)} bare />
          </g>
          <g data-names textAnchor="middle">
            <text x="70" y="98" fontSize="15" fontWeight="700" fill="#0E1A2B">
              {SHAPE_NAMES[SHAPES[i]]}
            </text>
            <text x="70" y="118" fontSize="13" fill="#4A5B70">
              {names[i]}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Jenis Grafik",
  art: <SummaryArt />,
  rule: "Pakai batang untuk membandingkan, garis untuk perubahan dari waktu ke waktu, lingkaran untuk bagian dari satu keseluruhan. Masukkan hanya yang ditanyakan.",
  fill: {
    words: ["garis", "lingkaran", "batang"],
    hint: {
      explain: "Ingat grafik-grafik yang kamu buat untuk Bu Kepala.",
      ask: "Mau melihat yang mana lebih banyak, arah naik turunnya, atau bagian dari semua?",
    },
  },
  note: "Sebelum membuat grafik, baca dulu pertanyaannya. Periksa juga apakah baris Jumlah ikut diblok, karena isinya sudah semua baris lain.",
};
