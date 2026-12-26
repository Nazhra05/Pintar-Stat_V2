import type { CSSProperties, ReactNode } from "react";
import { KELAS_THEMES } from "@/domain/learning/kelas-meta";

/** One thing that flies, grows or falls. `x` and `y` are shares of the picture from its middle; `after` is ms. */
interface Piece {
  readonly x: number;
  readonly y: number;
  readonly after: number;
  readonly turn?: number;
  readonly scale?: number;
  readonly look: ReactNode;
}

interface Party {
  /** The class in gelar-moment.css that says how the pieces move. */
  readonly motion: "flutter" | "snap" | "pop" | "grow" | "fly" | "dial" | "hang" | "stamp" | "rain";
  readonly pieces: readonly Piece[];
}

/** The same scatter every time, between 0 and 1. */
const scatter = (i: number, seed = 1) => {
  const value = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const range = <T,>(length: number, make: (i: number) => T) => Array.from({ length }, (_, i) => make(i));

/** A place on the arc over the picture, from the left over the top to the right; not so wide that a phone cuts it off. */
const over = (i: number, count: number, far: number) => {
  const angle = -Math.PI * (1.06 - (1.12 * (i + 0.5)) / count);
  return { x: Math.cos(angle) * far * 0.88, y: Math.sin(angle) * far };
};

const Sheet = ({ tint }: { readonly tint: string }) => (
  <svg viewBox="0 0 30 38" width="30" height="38">
    <rect width="30" height="38" rx="4" fill="#fff" />
    <path d="M0 4a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v5H0Z" fill={tint} />
    <path d="M6 16h18M6 23h13M6 30h16" stroke="#c3d0dc" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const Plane = () => (
  <svg viewBox="0 0 48 40" width="48" height="40">
    <path d="M2 20 46 2 32 36 20 26Z" fill="#fff" />
    <path d="M46 2 20 26l-2 12 7-8Z" fill="var(--kelas-border)" />
    <path d="M46 2 20 26 2 20Z" fill="#fff" />
    <path d="M46 2 20 26" stroke="var(--kelas-accent)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Tag = () => (
  <svg viewBox="0 0 40 56" width="40" height="56">
    <path d="M3 17 13 4h14l10 13v32a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Z" fill="#ffc857" />
    <circle cx="20" cy="13" r="3.6" fill="#fff" />
    <circle cx="20" cy="26" r="3.4" fill="var(--color-ink-primary)" />
    <path d="M20 34v12" stroke="var(--color-ink-primary)" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

const Seal = ({ gold }: { readonly gold: boolean }) => (
  <svg viewBox="0 0 44 44" width="44" height="44">
    <circle cx="22" cy="22" r="21" fill={gold ? "#ffb627" : "var(--kelas-deep)"} />
    <circle cx="22" cy="22" r="16" fill={gold ? "#ffc857" : "var(--kelas-accent)"} />
    <path d="m14 23 6 6 11-13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Leaf = () => (
  <svg viewBox="0 0 22 38" width="22" height="38">
    <path d="M11 38C24 24 22 10 11 0 0 10-2 24 11 38Z" fill="#ffc857" />
    <path d="M11 6v28" stroke="#e09a1c" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const COLORS = Object.values(KELAS_THEMES).map(({ accent }) => accent);
const SIGNS = ["25%", "+12", "Σ", "×", "50", "=", "÷", "3,5", "%", "+"];
const GRID = { columns: 9, rows: 5, step: 0.2 };

/** How each Kelas celebrates: with what its Langkah are about. */
const PARTIES: readonly Party[] = [
  // Notes are thrown up and sail down
  {
    motion: "flutter",
    pieces: range(14, (i) => ({
      ...over(i, 14, 0.55 + scatter(i) * 0.4),
      after: scatter(i, 2) * 140,
      turn: (i % 2 ? 1 : -1) * (16 + scatter(i, 3) * 16),
      scale: 0.8 + scatter(i, 4) * 0.5,
      look: <Sheet tint={i % 3 === 1 ? "#ffc857" : "var(--kelas-accent)"} />,
    })),
  },
  // Scattered cells lock into a tidy table behind the picture
  {
    motion: "snap",
    pieces: range(GRID.columns * GRID.rows, (i) => {
      const column = i % GRID.columns;
      const row = Math.floor(i / GRID.columns);
      return {
        x: (column - (GRID.columns - 1) / 2) * GRID.step,
        y: (row - (GRID.rows - 1) / 2) * GRID.step,
        after: column * 110 + row * 30,
        turn: scatter(i) * 260 - 130,
        look: <span className={`gm-cell ${row === 0 ? "gm-cell--head" : ""}`} />,
      };
    }),
  },
  // Figures and signs pop up all around
  {
    motion: "pop",
    pieces: SIGNS.map((sign, i) => ({
      ...over(i, SIGNS.length, 0.62 + (i % 2) * 0.12),
      after: i * 150,
      turn: scatter(i) * 36 - 18,
      scale: 0.85 + scatter(i, 2) * 0.6,
      look: <span className={`gm-sign ${i % 3 === 0 ? "gm-sign--gold" : ""}`}>{sign}</span>,
    })),
  },
  // A chart grows from the lower edge
  {
    motion: "grow",
    pieces: [22, 34, 28, 46, 40, 58, 50, 72, 64, 88, 100].map((height, i) => ({
      x: i,
      y: height / 100,
      after: i * 120,
      look: null,
    })),
  },
  // The data is on its way
  {
    motion: "fly",
    pieces: range(7, (i) => ({
      x: scatter(i, 2) * 0.5 - 0.25,
      y: (i - 3) * 0.2,
      after: i * 200,
      turn: scatter(i) * 14 - 7,
      scale: 1.1 + scatter(i, 5) * 0.7,
      look: <Plane />,
    })),
  },
  // A scale is drawn around the picture, open below, where the words stand
  {
    motion: "dial",
    pieces: range(41, (i) => ({
      x: 0,
      y: -0.66,
      after: i * 35,
      turn: (i - 20) * 6.5,
      look: <span className={`gm-tick ${i % 4 === 0 ? "gm-tick--long" : ""}`} />,
    })),
  },
  // Labels come down on their strings
  {
    motion: "hang",
    pieces: [
      [-1.0, 0.42],
      [-0.62, 0.16],
      [-0.3, 0.05],
      [0.34, 0.08],
      [0.66, 0.24],
      [0.98, 0.5],
    ].map(([x, y], i) => ({ x, y, after: [300, 0, 600, 150, 750, 450][i], turn: i % 2 ? 9 : -9, look: <Tag /> })),
  },
  // Checked, checked, checked
  {
    motion: "stamp",
    pieces: range(9, (i) => ({
      ...over(i, 9, 0.68),
      after: i * 160,
      turn: scatter(i) * 40 - 20,
      scale: i % 2 ? 0.8 : 1.05,
      look: <Seal gold={i % 2 === 1} />,
    })),
  },
  // The last one: leaves and the colors of all nine Kelas
  {
    motion: "rain",
    pieces: range(46, (i) => ({
      x: scatter(i, 1) * 3 - 1.5,
      y: 0.9 + scatter(i, 6) * 0.7,
      after: scatter(i, 2) * 1300,
      turn: scatter(i, 3) * 720 - 360,
      scale: 0.7 + scatter(i, 4) * 0.6,
      look: i % 4 === 0 ? <Leaf /> : <span className="gm-paper" style={{ background: COLORS[i % COLORS.length] }} />,
    })),
  },
];

/** `at` is when the picture is at the top of its jump, in ms. The sounds `gelar-<K>` are made for these times. */
export function GelarParty({ position, at }: { readonly position: number; readonly at: number }) {
  const { motion, pieces } = PARTIES[position];
  return (
    <div className={`gm-party gm-party--${motion}`}>
      {pieces.map(({ x, y, after, turn = 0, scale = 1, look }, i) => (
        <span
          key={i}
          className="gm-piece"
          style={
            { "--x": x, "--y": y, "--turn": `${turn}deg`, "--scale": scale, "--at": `${at + after}ms` } as CSSProperties
          }
        >
          {look}
        </span>
      ))}
    </div>
  );
}
