"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import { DatakuNotice } from "@/components/langkah/ila/dataku-notice";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { writeNumber } from "@/domain/learning/calculator";
import {
  EMPTY_METADATA_VARIABEL,
  getSectorMetadataPresets,
  useDataku,
  type DatakuState,
  type MetadataVariabelFields,
} from "@/domain/learning/dataku-store";
import { PARTS } from "@/domain/learning/kelas-5-3";
import {
  AKSES_UMUM_OPTIONS,
  ATURAN_VALIDASI_OPTIONS,
  EMPTY_ENTRY,
  LESSON_62_TOTAL_STEPS,
  PERSONAL_DATA_OPTIONS,
  REFERENSI_WAKTU_OPTIONS,
  STORED_AS,
  TIPE_DATA_OPTIONS,
  arrivalsOf,
  boatOf,
  boatsOf,
  canGiveCard,
  columnOf,
  columnsOf,
  countReady,
  evaluateMetadataForm,
  fillExample,
  fillFromCard,
  gateOf,
  gateOutcome,
  lookalikes,
  metadataToStore,
  needsPersonalDataAnswer,
  optionOrder,
  readLimits,
  rulesOf,
  storeColumn,
  storeOutcome,
  tariOutcome,
  timeLabel,
  validateNamaVariabel,
  type Arrival,
  type BoatId,
  type CardEntry,
  type ColumnId,
  type GuestLook,
  type Limits,
  type MetadataOption,
  type Outcome,
  type PersonalDataAnswer,
  type StoredAs,
  type TreatLook,
} from "@/domain/learning/kelas-6-2";
import "./langkah-6-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- Drawings: who stands at the door, each 40 wide with the feet at 50 ---------- */

/** Eyes, and a mouth that says how it went. */
function Face({ y, happy, dark = false }: { readonly y: number; readonly happy: boolean; readonly dark?: boolean }) {
  const line = dark ? "#FFFFFF" : "#0E1A2B";
  return (
    <>
      <path d={`M17.2 ${y}h.1M22.8 ${y}h.1`} stroke={line} strokeWidth="1.9" />
      <path d={happy ? `M17.2 ${y + 2.8}q2.8 2.6 5.6 0` : `M17.4 ${y + 4.6}q2.6-2.4 5.2 0`} fill="none" stroke={line} strokeWidth="1.2" />
      {happy ? null : (
        <path className="l62-tear" d={`M25 ${y + 2}q2.4 3.4 0 4.6q-2.4-1.2 0-4.6Z`} fill="#009FE3" strokeWidth=".8" />
      )}
    </>
  );
}

const GUESTS: Readonly<Record<Exclude<GuestLook, "house">, { readonly art: ReactNode; readonly face: number }>> = {
  baby: {
    face: 32,
    art: (
      <>
        <path d="M9 50c-2-9 4-13 11-13s13 4 11 13Z" fill="#FFC857" />
        <circle cx="20" cy="32" r="8" fill="#D9A679" />
        <path d="M20 24c-1-4 4-5 4-2" fill="none" />
      </>
    ),
  },
  granny: {
    face: 20,
    art: (
      <>
        <circle cx="20" cy="10" r="4" fill="#DCE5EE" />
        <path d="M10 50V36a10 9 0 0 1 20 0v14Z" fill="#6758E8" />
        <circle cx="20" cy="20" r="7.4" fill="#F0C48A" />
        <path d="M12.4 20c0-11 15.2-11 15.2 0-4-4-11-4-15.2 0Z" fill="#DCE5EE" />
        <path d="M34 50V34q-1-4-5-2" fill="none" stroke="#9A6000" strokeWidth="2.4" />
      </>
    ),
  },
  grandpa: {
    face: 19,
    art: (
      <>
        <path d="M10 50V36a10 9 0 0 1 20 0v14Z" fill="#36B9A0" />
        <circle cx="20" cy="20" r="7.4" fill="#B97F54" />
        <path d="M14 25.5q6 9 12 0-6 3-12 0Z" fill="#FFFFFF" />
        <path d="M13 15.5V9.5q7-2 14 0v6q-7-2-14 0Z" fill="#0E1A2B" />
        <path d="M34 50V34q-1-4-5-2" fill="none" stroke="#9A6000" strokeWidth="2.4" />
      </>
    ),
  },
  worker: {
    face: 20,
    art: (
      <>
        <path d="M11 50V35a9 9 0 0 1 18 0v15Z" fill="#009FE3" />
        <path d="M17 28l3 5 3-5" fill="#FFFFFF" />
        <circle cx="20" cy="20" r="7.4" fill="#D9A679" />
        <path d="M12.4 19c0-10 15.2-10 15.2 0-3-4-12-4-15.2 0Z" fill="#4A5B70" />
      </>
    ),
  },
  plaster: {
    face: 20,
    art: (
      <>
        <path d="M22 40h7v10h-9Z" fill="#FFFFFF" />
        <path d="M11 50V35a9 9 0 0 1 18 0v5h-8v10Z" fill="#FF7970" />
        <path d="M11 30c-2-20 20-20 18 0l-3-2c1-12-13-12-12 0Z" fill="#0F766E" />
        <circle cx="20" cy="20" r="6.8" fill="#F3D3B5" />
        <path d="M35 50 32 31M29 32h7" fill="none" stroke="#9A6000" strokeWidth="2.4" />
      </>
    ),
  },
  pupil: {
    face: 24,
    art: (
      <>
        <path d="M26 34h8v11h-8Z" fill="#F59E0B" />
        <path d="M12 50V38a8 8 0 0 1 16 0v12Z" fill="#FFFFFF" />
        <path d="M12 44h16v6H12Z" fill="#E5484D" />
        <circle cx="20" cy="24" r="7" fill="#F0C48A" />
        <path d="M12.6 23V17q7-5 14.8 0v6q-7-4-14.8 0Z" fill="#E5484D" />
      </>
    ),
  },
  schoolgirl: {
    face: 24,
    art: (
      <>
        <path d="M12 50V38a8 8 0 0 1 16 0v12Z" fill="#E5484D" />
        <path d="M9 38c-1-28 23-28 22 0q-11 7-22 0Z" fill="#FFFFFF" />
        <circle cx="20" cy="24" r="6.6" fill="#B97F54" />
      </>
    ),
  },
};

function House({ lit, happy }: { readonly lit: boolean; readonly happy: boolean }) {
  return (
    <>
      <path d="M6 26h28v24H6Z" fill={lit ? "#FFC857" : "#4A5B70"} />
      <path d="M2 27C8 22 14 18 20 9c6 9 12 13 18 18Z" fill={lit ? "#E5484D" : "#0E1A2B"} />
      <Face y={34} happy={happy} dark={!lit} />
    </>
  );
}

/** Somebody typed this by mistake: the form walks to the door by itself. */
function WalkingForm() {
  return (
    <>
      <path d="M15 43v7h-4M26 43v7h4" fill="none" strokeWidth="2" />
      <path d="M8 12h20l5 5v27H8Z" fill="#FFFFFF" />
      <path d="M28 12v5h5" fill="#BAE6FD" />
      <path d="M13 34h15M13 39h10" stroke="#7B8CA0" />
      <path d="M15 22l4 2M26 22l-4 2" />
      <path d="M17.4 25.4h.1M23.6 25.4h.1" strokeWidth="2" />
      <path d="M16 29q4 2.6 8-1" fill="none" />
    </>
  );
}

function Visitor({ arrival: { value, guest, inside } }: { readonly arrival: Arrival }) {
  const text = writeNumber(value);
  const width = Math.max(26, 10 + text.length * 8);
  return (
    <>
      <g {...INK}>
        {guest === null ? (
          <WalkingForm />
        ) : guest.look === "house" ? (
          <House lit={value > 0} happy={inside} />
        ) : (
          <>
            {GUESTS[guest.look].art}
            <Face y={GUESTS[guest.look].face} happy={inside} />
          </>
        )}
        <rect x={20 - width / 2} y="-13" width={width} height="18" rx="9" fill={guest ? "#FFFFFF" : "#FDE29B"} strokeWidth="1.2" />
      </g>
      <text x="20" y="0.6" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0E1A2B">
        {text}
      </text>
    </>
  );
}

function Gatekeeper() {
  return (
    <>
      <path d="M11 50V35a9 9 0 0 1 18 0v15Z" fill="#0E1A2B" />
      <circle cx="20" cy="20" r="7.4" fill="#B97F54" />
      <path d="M11 17q9-5 18 0l2 1.6H9ZM12.4 15q0-8 7.6-8t7.6 8q-7-3-15.2 0Z" fill="#009FE3" />
      <path d="M20 32v12" stroke="#FFC857" strokeWidth="1.8" strokeDasharray=".1 4" />
      <Face y={21} happy />
    </>
  );
}

/** What was ordered with an impossible figure, on a shelf of 108 wide; it stands on 0. */
function Treat({ look, amount }: { readonly look: TreatLook; readonly amount: number }) {
  const shown = Math.min(250, Math.max(0, Math.floor(amount)));
  if (look === "cake") {
    // Every candle is drawn, up to 250
    const rows = Math.ceil(shown / 50);
    return (
      <>
        <path d="M4-24h100v24H4Z" fill="#FFC4BF" />
        <path d="M4-24h100v6q-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0Z" fill="#FFFFFF" />
        {Array.from({ length: rows }, (_, row) => {
          const inRow = Math.min(50, shown - row * 50);
          const y = -25 - (rows - 1 - row) * 7;
          const at = Array.from({ length: inRow }, (_, i) => 7 + (i * 94) / 49 + (row % 2));
          return (
            <g key={row}>
              <path d={at.map((x) => `M${x} ${y}v-7`).join("")} stroke="#0073A8" strokeWidth="1" />
              <path className="l62-flame" d={at.map((x) => `M${x} ${y - 9}v-1.5`).join("")} stroke="#F59E0B" strokeWidth="1.7" />
            </g>
          );
        })}
      </>
    );
  }
  if (look === "porridge") {
    const bowls = Math.min(shown, 60);
    return Array.from({ length: bowls }, (_, i) => (
      <path
        key={i}
        d={`M${3 + (i % 10) * 10.4} ${-7 - Math.floor(i / 10) * 9}h9q0 6-4.5 6t-4.5-6Z`}
        fill={i % 2 ? "#BAE6FD" : "#FFC857"}
        strokeWidth="1"
      />
    ));
  }
  if (look === "television") {
    return (
      <>
        <path d="M34-64 50-52 68-66" fill="none" />
        <path d="M14-52h80v46H14ZM26-6l-4 6M82-6l4 6" fill="#4A5B70" />
        <path d="M20-46h68v34H20Z" fill="#BAE6FD" />
        <text x="54" y="-22" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0E1A2B" stroke="none">
          {writeNumber(amount)}
        </text>
      </>
    );
  }
  if (look === "bill") {
    return (
      <>
        <path d="M6-62h50v44q0 8 8 8h40V0H48Q26 0 26-20v-28H6Z" fill="#FFFFFF" />
        <path d="M32-54h18M32-47h12M32-40h18M32-33h12M32-26h18M36-16h12M52-5h12M70-5h8M84-5h12" stroke="#7B8CA0" />
        <path d="M14-58l-5 7h5l-3 7" fill="none" stroke="#F59E0B" strokeWidth="2" />
      </>
    );
  }
  return (
    <>
      <path d="M16-56h76V0H16Z" fill="#FFFFFF" />
      <path d="M16-56h76v14H16Z" fill="#E5484D" />
      <path d="M30-61v9M54-61v9M78-61v9" strokeWidth="2.4" />
      <text x="54" y="-13" textAnchor="middle" fontSize="24" fontWeight="700" fill="#0E1A2B" stroke="none">
        {writeNumber(amount)}
      </text>
    </>
  );
}

/* ---------- Screen 1: the gatekeeper ---------- */

const OUTSIDE = [4, 47, 90];
const INSIDE = [219, 266, 313];

function namesOf(arrivals: readonly Arrival[]): string {
  return arrivals.map(({ guest, value }) => guest?.name ?? writeNumber(value)).join(", ") || "tidak ada";
}

function GateScene({
  round,
  min,
  max,
  limits,
}: {
  readonly round: number;
  readonly min: string;
  readonly max: string;
  /** Null while the door is closed. */
  readonly limits: Limits | null;
}) {
  const gate = gateOf(round);
  const arrivals = limits ? arrivalsOf(gate, limits) : [];
  const groups = [
    { at: OUTSIDE, who: arrivals.filter(({ inside }) => !inside) },
    { at: INSIDE, who: arrivals.filter(({ inside }) => inside) },
  ];
  const [outside, inside] = groups.map(({ who }) => who);
  const slipped = inside.find(({ guest }) => guest === null);
  const sign = `${min.trim() || "…"} sampai ${max.trim() || "…"}`;
  return (
    <svg
      className="l62-gate"
      viewBox="0 0 360 236"
      role="img"
      aria-label={limits ? `Masuk: ${namesOf(inside)}. Tertahan di luar: ${namesOf(outside)}.` : "Penjaga berdiri di depan pintu yang tertutup."}
    >
      <g {...INK}>
        <path d="M4 104h176v122H4Z" fill="#C9EFB4" />
        <path d="M180 104h176v122H180Z" fill="#EBF8FE" />
        <path d="M4 226h176v8H4Z" fill="#7FBF6A" />
        <path d="M180 226h176v8H180Z" fill="#99DCF8" />
        {/* The gate, with a roof of Solok Selatan */}
        <path d="M112 12q18 22 68 22t68-22q-6 34-22 38h-92q-16-4-22-38Z" fill="#E5484D" />
        <path d="M150 74h60v84h-60Z" fill={limits ? "#4A5B70" : "#0073A8"} />
        {limits ? <path d="M150 74l-20 10v84l20-10Z" fill="#0073A8" /> : <path d="M180 74v84M175 118h.1M185 118h.1" strokeWidth="2" />}
        <path d="M142 72h8v88h-8ZM210 72h8v88h-8Z" fill="#F0C48A" />
        <path d="M118 48h124v26H118Z" fill="#FFFFFF" />
        <g transform="translate(160 164)">
          <Gatekeeper />
        </g>
      </g>
      <text x="180" y="66" textAnchor="middle" fontSize={Math.min(14.5, 200 / sign.length)} fontWeight="700" fill="#0E1A2B">
        {sign}
      </text>
      {slipped ? (
        <g {...INK} className="l62-arrive" transform="translate(246 78)">
          <path d="M-2 0h112v6H-2Z" fill="#D9A05B" />
          <Treat look={gate.treat} amount={slipped.value} />
        </g>
      ) : null}
      {groups.map(({ at, who }) =>
        who.map((arrival, i) => (
          <g key={arrival.value} transform={`translate(${at[i % 3]} ${i < 3 ? 98 : 170})`}>
            <g className="l62-arrive" style={{ animationDelay: `${arrivals.indexOf(arrival) * 160}ms` }}>
              <Visitor arrival={arrival} />
            </g>
          </g>
        ))
      )}
    </svg>
  );
}

function LimitForm({
  round,
  min,
  max,
  sent,
  framed,
  onChange,
}: {
  readonly round: number;
  readonly min: string;
  readonly max: string;
  readonly sent: boolean;
  readonly framed: boolean;
  readonly onChange: (next: { readonly min?: string; readonly max?: string }) => void;
}) {
  const { name, unit } = gateOf(round);
  return (
    <div className="l62-limits">
      <p>
        Kolom ini berisi <strong>{name[0].toLowerCase() + name.slice(1)}</strong>
        {unit === "" ? "" : `, dalam ${unit}`}.
      </p>
      <div>
        <label htmlFor="l62-min">Paling kecil</label>
        <AmountInput id="l62-min" value={min} locked={sent} framed={framed} onChange={(next) => onChange({ min: next })} />
      </div>
      <div>
        <label htmlFor="l62-max">Paling besar</label>
        <AmountInput id="l62-max" value={max} locked={sent} framed={framed} onChange={(next) => onChange({ max: next })} />
      </div>
    </div>
  );
}

/* ---------- Screen 2: number, text or date ---------- */

const CALENDAR = (
  <>
    <path d="M6 10h32v28H6Z" fill="#FFFFFF" />
    <path d="M6 10h32v8H6Z" fill="#E5484D" />
    <path d="M14 6v7M30 6v7" strokeWidth="2.2" />
    <path d="M13 24h.1M22 24h.1M31 24h.1M13 31h.1M22 31h.1" stroke="#7B8CA0" strokeWidth="3" />
  </>
);

const COLUMN_ART: Readonly<Record<ColumnId, ReactNode>> = {
  lahir: CALENDAR,
  datang: CALENDAR,
  ambil: CALENDAR,
  telepon: (
    <>
      <path d="M13 4h18v36H13Z" fill="#0073A8" />
      <path d="M16 9h12v23H16Z" fill="#BAE6FD" />
      <path d="M22 36h.1" stroke="#FFFFFF" strokeWidth="2.6" />
    </>
  ),
  anak: (
    <>
      <path d="M12 16 17 6h10l5 10v24H12Z" fill="#FFFFFF" />
      <path d="M12 16h20l-5-10M12 22h20v10H12Z" fill="#99DCF8" />
      <path d="M27 6v-3h5" fill="none" stroke="#E5484D" strokeWidth="2" />
    </>
  ),
  kecamatan: (
    <>
      <path d="M4 14l12-5 12 5 12-5v24l-12 5-12-5-12 5Z" fill="#C9EFB4" />
      <path d="M16 9v24M28 14v24" />
      <path d="M22 28c-7-9-6-16 0-16s7 7 0 16Z" fill="#E5484D" />
    </>
  ),
  kamar: (
    <>
      <circle cx="14" cy="16" r="9" fill="#FFC857" />
      <circle cx="14" cy="16" r="3" fill="#FFFFFF" />
      <path d="M20 22 36 38M31 33l4-4M27 29l3-3" fill="none" strokeWidth="3" />
    </>
  ),
  malam: (
    <>
      <path d="M4 14v24M40 26v12M4 32h36" strokeWidth="2.6" />
      <path d="M4 24h36v8H4Z" fill="#6758E8" />
      <path d="M7 18h11v6H7Z" fill="#FFFFFF" />
      <path d="M33 4c-6 2-5 11 2 11-9 4-14-9-2-11Z" fill="#FFC857" />
    </>
  ),
  tamu: (
    <>
      <path d="M8 40V28a8 8 0 0 1 16 0v12Z" fill="#36B9A0" />
      <circle cx="16" cy="14" r="6.4" fill="#D9A679" />
      <path d="M26 22h13v18H26Z" fill="#F59E0B" />
      <path d="M29 22v-4h7v4" fill="none" strokeWidth="2" />
    </>
  ),
  beras: (
    <>
      <path d="M9 12c-4 9-4 19-1 28h28c3-9 3-19-1-28Z" fill="#F0D9B5" />
      <path d="M9 12q4-6 13-6t13 6q-13 5-26 0Z" fill="#FFFFFF" />
      <path d="M16 24h12M16 30h12" stroke="#0073A8" strokeWidth="2" />
    </>
  ),
  kupon: (
    <>
      <path d="M4 12h36v7a4 4 0 0 0 0 8v7H4v-7a4 4 0 0 0 0-8Z" fill="#FFC857" />
      <path d="M28 14v18" strokeDasharray="2 3" />
      <path d="M11 20h11M11 26h8" strokeWidth="2" />
    </>
  ),
  hadiah: (
    <>
      <path d="M7 18h30v22H7Z" fill="#FF7970" />
      <path d="M4 12h36v7H4Z" fill="#FFC4BF" />
      <path d="M22 12v28" strokeWidth="4" stroke="#6758E8" />
      <path d="M22 12c-10 0-10-9-4-8 3 0 4 5 4 8 0-3 1-8 4-8 6-1 6 8-4 8Z" fill="#6758E8" />
    </>
  ),
};

function TypedTable({ columns, stored }: { readonly columns: readonly ColumnId[]; readonly stored: readonly StoredAs[] | null }) {
  const shown = columns.map((id, i) => (stored ? storeColumn(id, stored[i]) : { cells: columnOf(id).rows, total: null, trouble: null }));
  const mark = (trouble: string | null) => (trouble ? "l62-here" : undefined);
  return (
    <table className="l62-table l62-typed">
      <thead>
        <tr>
          {columns.map((id) => (
            <th key={id} scope="col">
              {columnOf(id).name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[0, 1].map((row) => (
          <tr key={row}>
            {columns.map((id, i) => (
              <td key={id} className={mark(shown[i].trouble)}>
                {shown[i].cells[row]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      {stored ? (
        <tfoot>
          <tr>
            {columns.map((id, i) => (
              <td key={id} className={mark(shown[i].trouble)}>
                {shown[i].total === null ? "" : `= ${shown[i].total}`}
              </td>
            ))}
          </tr>
        </tfoot>
      ) : null}
    </table>
  );
}

function TypeChoices({
  columns,
  stored,
  onChoose,
}: {
  readonly columns: readonly ColumnId[];
  readonly stored: readonly (StoredAs | null)[];
  readonly onChoose: (at: number, as: StoredAs) => void;
}) {
  return (
    <div className="l62-choices">
      {columns.map((id, i) => (
        <div key={id} role="radiogroup" aria-label={columnOf(id).name}>
          <span>{columnOf(id).name}</span>
          {STORED_AS.map(({ id: as, label }) => (
            <button key={as} type="button" role="radio" className="l62-press" aria-checked={stored[i] === as} onClick={() => onChoose(i, as)}>
              {label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

function StoredList({ columns, stored }: { readonly columns: readonly ColumnId[]; readonly stored: readonly StoredAs[] }) {
  const all = columns.map((id, i) => ({ id, as: stored[i], ...storeColumn(id, stored[i]) }));
  // What went wrong stands first: on a phone the result card covers the rest
  const sorted = [...all.filter(({ trouble }) => trouble), ...all.filter(({ trouble }) => !trouble)];
  return (
    <ul className="l62-stored">
      {sorted.map(({ id, as, trouble, told }) => (
        <li key={id} className={trouble ? "l62-trouble" : ""}>
          <svg viewBox="0 0 52 44" aria-hidden="true">
            <g {...INK}>
              {COLUMN_ART[id]}
              {trouble ? <circle cx="43" cy="9" r="8" fill="#F59E0B" /> : null}
            </g>
            {trouble ? (
              <text x="43" y="13.6" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0E1A2B">
                ?
              </text>
            ) : null}
          </svg>
          <p>
            <strong>
              {columnOf(id).name} sebagai {as}
            </strong>
            {told}
          </p>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Screen 3: Tari takes over ---------- */

function TariScene({ calm }: { readonly calm: boolean }) {
  return (
    <svg className="l62-tari" viewBox="0 0 320 118" aria-hidden="true">
      <g {...INK}>
        {/* Tari behind her desk, with the card */}
        <path d="M126 80V62q0-18 20-18t20 18v18Z" fill="#6758E8" />
        <path d="M129 50c-4-36 38-36 34 0q-17 9-34 0Z" fill="#36B9A0" />
        <circle cx="146" cy="30" r="10" fill="#F0C48A" />
        <path d="M142 29h.1M150 29h.1" strokeWidth="2.4" />
        <path d={calm ? "M141.5 33.5q4.5 4 9 0" : "M142 36q4-3 8 0"} fill="none" strokeWidth="1.5" />
        <path d="M30 84 66 70h224l-36 14Z" fill="#F0C48A" />
        <path d="M30 84h224v9H30ZM254 84l36-14v9l-36 14Z" fill="#D9A05B" />
        <path d="M44 93v20M242 93v20M280 82v20" strokeWidth="3.4" />
        <path d="M96 48l26-5 5 28-26 5Z" fill="#FFFFFF" />
        <path d="M102 54l15-3M103 60l15-3M104 66l9-2" stroke="#7B8CA0" />
        {/* The computer */}
        <path d="M196 34h56v38h-56Z" fill="#4A5B70" />
        <path d="M201 39h46v28h-46Z" fill="#EBF8FE" />
        <path d="M201 48h46M201 57h46M216 39v28M231 39v28" stroke="#009FE3" strokeWidth="1.1" />
        <path d="M218 72h12l4 6h-20Z" fill="#7B8CA0" />
      </g>
      {calm ? null : (
        <g className="l62-doubt" fontWeight="700" fill="#B45309">
          <text x="172" y="24" fontSize="26">?</text>
          <text x="104" y="30" fontSize="20">?</text>
        </g>
      )}
    </svg>
  );
}

function BoatCard({
  id,
  round,
  at,
  entry,
  onChange,
}: {
  readonly id: BoatId;
  readonly round: number;
  readonly at: number;
  readonly entry: CardEntry;
  readonly onChange: (entry: CardEntry) => void;
}) {
  const { name, notes } = boatOf(id);
  const { times, rules } = optionOrder(round, at);
  const labels = rulesOf(id);
  return (
    <section className="l62-boat" aria-label={name}>
      <div className="l62-notebook">
        <h2>{name}</h2>
        {notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
      {/* Pressing the chosen one again leaves the entry empty */}
      <div className="l62-entry">
        <div role="group" aria-label={`Waktu untuk ${name}`}>
          <span>Waktu</span>
          {times.map((time) => (
            <button
              key={time}
              type="button"
              className="l62-press"
              aria-pressed={entry.time === time}
              onClick={() => onChange({ ...entry, time: entry.time === time ? null : time })}
            >
              {timeLabel(time)}
            </button>
          ))}
        </div>
        <div role="group" aria-label={`Aturan untuk ${name}`}>
          <span>Aturan</span>
          {rules.map((rule) => (
            <button
              key={rule}
              type="button"
              className="l62-press"
              aria-pressed={entry.rule === rule}
              onClick={() => onChange({ ...entry, rule: entry.rule === rule ? null : rule })}
            >
              {labels[rule]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function BoatTable({ boats, card }: { readonly boats: readonly BoatId[]; readonly card: readonly CardEntry[] }) {
  return (
    <table className="l62-table l62-boats">
      <thead>
        <tr>
          <th scope="col">Kotak</th>
          <th scope="col">Isian Tari</th>
          <th scope="col">Isianmu dulu</th>
        </tr>
      </thead>
      {boats.map((id, i) => (
        <tbody key={id}>
          {fillFromCard(id, card[i]).map(({ when, tari, yours, trouble }) => (
            <tr key={when} className={trouble ? "l62-here" : undefined}>
              <th scope="row">
                {boatOf(id).name}
                <span>{when}</span>
              </th>
              <td>{tari}</td>
              <td>{yours}</td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

/* ---------- Screen 4: the data of the own office ---------- */

function Options<T extends string>({
  label,
  options,
  value,
  framed = false,
  onChange,
}: {
  readonly label: string;
  readonly options: readonly { readonly value: T; readonly label: string }[];
  readonly value: string | null;
  readonly framed?: boolean;
  readonly onChange: (value: T) => void;
}) {
  return (
    <div className={`l62-field ${framed ? "l62-field--here" : ""}`}>
      <span>{label}</span>
      <div role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            className="l62-press"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const ACCESS_LABEL = "Apakah Variabel dapat Diakses Umum?";

function OwnCard({
  dataku,
  form,
  personalData,
  repair,
  onChange,
  onPersonalData,
}: {
  readonly dataku: DatakuState;
  readonly form: MetadataVariabelFields;
  readonly personalData: PersonalDataAnswer | null;
  readonly repair: keyof MetadataVariabelFields | null;
  readonly onChange: (form: MetadataVariabelFields) => void;
  readonly onPersonalData: (answer: PersonalDataAnswer) => void;
}) {
  const { reason } = validateNamaVariabel(form.namaVariabel);
  // The app shows what has to be repaired, also when that is far down on a phone
  useEffect(() => {
    if (repair) document.querySelector(".l62-field--here")?.scrollIntoView({ block: "center" });
  }, [repair]);
  return (
    <div className="l62-own">
      <div className="l62-field">
        <label htmlFor="l62-name">Nama Variabel</label>
        <input
          id="l62-name"
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder={`misalnya ${getSectorMetadataPresets(dataku.sector).namaVariabel}`}
          value={form.namaVariabel}
          aria-describedby="l62-name-note"
          onChange={(event) => onChange({ ...form, namaVariabel: event.target.value })}
        />
        <p id="l62-name-note" className={form.namaVariabel.trim() && reason ? "l62-reason" : ""} role="status">
          {(form.namaVariabel.trim() && reason) || "Nama kolomnya di tabel."}
        </p>
      </div>
      <Options
        label="Referensi Waktu"
        options={REFERENSI_WAKTU_OPTIONS}
        value={form.referensiWaktu}
        onChange={(referensiWaktu) => onChange({ ...form, referensiWaktu })}
      />
      <Options
        label="Tipe Data"
        options={TIPE_DATA_OPTIONS}
        value={form.tipeData}
        framed={repair === "tipeData"}
        onChange={(tipeData) => onChange({ ...form, tipeData })}
      />
      <Options
        label="Aturan Validasi"
        options={ATURAN_VALIDASI_OPTIONS}
        value={form.aturanValidasi}
        framed={repair === "aturanValidasi"}
        onChange={(aturanValidasi) => onChange({ ...form, aturanValidasi })}
      />
      <Options
        label={ACCESS_LABEL}
        options={AKSES_UMUM_OPTIONS}
        value={form.aksesUmum}
        framed={repair === "aksesUmum"}
        onChange={(aksesUmum) => onChange({ ...form, aksesUmum })}
      />
      {needsPersonalDataAnswer(form, dataku) ? (
        <Options
          label="Apakah berkas ini memuat nama, NIK, atau alamat perorangan?"
          options={PERSONAL_DATA_OPTIONS}
          value={personalData}
          onChange={onPersonalData}
        />
      ) : null}
    </div>
  );
}

const labelOf = (options: readonly MetadataOption[], value: string) => options.find((option) => option.value === value)?.label ?? value;

/** What is ready for INDAH: the five parts of Standar Data, and with `form` also these five. */
function ReadySheet({ dataku, form }: { readonly dataku: DatakuState; readonly form: MetadataVariabelFields | null }) {
  const entries = [
    ...PARTS.map(({ id, label }) => [label, dataku.standarData[id]]),
    ...(form
      ? [
          ["Nama Variabel", form.namaVariabel],
          ["Referensi Waktu", form.referensiWaktu],
          ["Tipe Data", labelOf(TIPE_DATA_OPTIONS, form.tipeData)],
          ["Aturan Validasi", labelOf(ATURAN_VALIDASI_OPTIONS, form.aturanValidasi)],
          [ACCESS_LABEL, form.aksesUmum],
        ]
      : []),
  ];
  return (
    <dl className="l62-sheet">
      {entries.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className={value.trim() === "" ? "l62-empty" : ""}>{value.trim() || "belum diisi"}</dd>
        </div>
      ))}
    </dl>
  );
}

function ExampleTable({ dataku, form }: { readonly dataku: DatakuState; readonly form: MetadataVariabelFields }) {
  const { rows, total } = fillExample(form, dataku);
  return (
    <figure className="l62-example">
      <figcaption>Tari mengisi dua baris contoh dari kartumu. Isinya rekaan.</figcaption>
      <table className="l62-table">
        <thead>
          <tr>
            <td />
            <th scope="col">
              {form.namaVariabel.trim()}
              <span>{form.referensiWaktu}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, written, note }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>
                {written}
                {note ? <span>{note}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>{total}</td>
          </tr>
        </tfoot>
      </table>
    </figure>
  );
}

/* ---------- Summary ---------- */

/** The card of one column, with the gatekeeper beside it. */
function SummaryArt() {
  const lines = [
    ["Waktu", "Selama sebulan"],
    ["Tipe data", "Angka"],
    ["Aturan", "0 sampai 120"],
  ];
  return (
    <svg
      className="l62-summary-art"
      viewBox="0 0 440 190"
      role="img"
      aria-label="Kartu sebuah kolom dengan waktu, tipe data, dan aturannya. Di sampingnya berdiri penjaga pintu."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M30 26 42 14h262v150l-12 12Z" fill="#0073A8" />
        <path d="M30 26h262v150H30Z" fill="#FFFFFF" />
        <path d="M30 26h262v34H30Z" fill="#BAE6FD" />
        <path d="M30 98h262M30 137h262" stroke="#DCE5EE" />
      </g>
      <g fontSize="16" fill="#0E1A2B">
        <text x="46" y="49" fontWeight="700">
          Satu kolom, satu kartu
        </text>
        {lines.map(([label, value], i) => (
          <g key={label}>
            <text x="46" y={85 + i * 39}>{label}</text>
            <text x="138" y={85 + i * 39} fontWeight="700">{value}</text>
          </g>
        ))}
      </g>
      <g {...INK} transform="translate(312 28) scale(2.9)">
        <Gatekeeper />
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly min: string;
  readonly max: string;
  readonly stored: readonly (StoredAs | null)[];
  readonly card: readonly CardEntry[];
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  min: "",
  max: "",
  stored: [null, null, null, null],
  card: [EMPTY_ENTRY, EMPTY_ENTRY, EMPTY_ENTRY],
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_62_TOTAL_STEPS }, () => newWork(0));

export function Langkah62({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-6-2", LESSON_62_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  // Screen 4. The card goes into Dataku only when nothing on it has to be repaired.
  const [dataku, updateDataku] = useDataku();
  const [given, setGiven] = useState(false);
  const [draft, setDraft] = useState<MetadataVariabelFields | null>(null);
  const [personalData, setPersonalData] = useState<PersonalDataAnswer | null>(null);
  const [repair, setRepair] = useState<keyof MetadataVariabelFields | null>(null);
  const own = draft ?? dataku.metadataVariabel;

  const save = () => {
    completeLangkah(6, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const { round, sent, min, max, card } = work;
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });
  const replaceAt = <T,>(all: readonly T[], at: number, value: T) => all.map((one, i) => (i === at ? value : one));

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = () => {
    change({ sent: true });
    toTop();
  };

  const nextRound = () => {
    change(newWork(round + 1));
    toTop();
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one) => newWork(one.round + 1)));
    setGiven(false);
    setDraft(null);
    setPersonalData(null);
    setRepair(null);
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string };
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = send;
  let screen: ReactNode;

  /** The result card and the button of the first three screens. */
  const judge = (sendLabel: string, ready: boolean, retryLabel: string, outcome: Outcome | null, right: IlaDockFeedback) => {
    if (!sent) {
      primaryLabel = sendLabel;
      primaryDisabled = !ready;
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = retryLabel;
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const gate = gateOf(round);
    const limits = readLimits(min, max);
    const outcome = sent && limits ? gateOutcome(gate, limits) : null;
    const [[low, meantLow], [high, meantHigh]] = [gate.typos.low, gate.typos.high];
    instruction = {
      task: "Tentukan angka yang boleh masuk.",
      how: "Sebuah kolom di formulir punya penjaga. Tulis angka terkecil dan terbesar yang boleh masuk, lalu buka pintunya.",
    };
    hint = {
      explain: "Yang ditahan hanya angka yang mustahil. Angka yang jarang tetap boleh masuk. Kotak yang dikosongkan tidak menahan angka apa pun.",
      ask: "Berapa angka terkecil dan terbesar yang masih mungkin ada, walaupun jarang?",
    };
    judge("Buka pintunya", limits !== null, "Coba kolom yang lain", outcome, {
      kind: "right",
      label: "Yang masuk hanya angka yang mungkin.",
      whyText: `Yang tertahan ternyata keliru diketik: ${high} seharusnya ${meantHigh}, dan ${low} seharusnya ${meantLow}.`,
      term: {
        lead: "Penjaga seperti ini namanya",
        name: "Aturan Validasi",
        note: "Ia menahan yang mustahil, bukan yang jarang.",
      },
    });
    screen = (
      <>
        <GateScene round={round} min={min} max={max} limits={sent ? limits : null} />
        <LimitForm round={round} min={min} max={max} sent={sent} framed={outcome !== null} onChange={change} />
      </>
    );
  } else if (step === 1) {
    const columns = columnsOf(round);
    const stored = work.stored.every((one) => one !== null) ? work.stored : null;
    instruction = {
      task: "Pilih cara menyimpan tiap kolom.",
      how: "Tabel ini akan masuk ke komputer. Untuk tiap kolom pilih angka, teks, atau tanggal, lalu simpan.",
    };
    hint = {
      explain: "“Angka” bisa dijumlahkan, tetapi nol di depannya hilang. “Teks” menyimpan isinya persis seperti diketik. “Tanggal” mengurutkan isinya menurut kalender.",
      ask: "Kalau isi kolom ini dijumlahkan, apakah hasilnya ada gunanya?",
    };
    judge("Simpan tabelnya", stored !== null, "Coba tabel yang lain", sent && stored ? storeOutcome(columns, stored) : null, {
      kind: "right",
      label: "Semua kolom bisa dipakai.",
      whyText: `${lookalikes(columns)} tidak pernah dijumlahkan, jadi disimpan sebagai teks.`,
      term: { lead: "Pilihan angka, teks, atau tanggal namanya", name: "Tipe Data" },
    });
    screen = (
      <>
        <TypedTable columns={columns} stored={sent ? stored : null} />
        {sent && stored ? (
          <StoredList columns={columns} stored={stored} />
        ) : (
          <TypeChoices
            columns={columns}
            stored={work.stored}
            onChoose={(at, as) => change({ stored: replaceAt(work.stored, at, as) })}
          />
        )}
      </>
    );
  } else if (step === 2) {
    const boats = boatsOf(round);
    const outcome = sent ? tariOutcome(boats.flatMap((id, i) => fillFromCard(id, card[i]))) : null;
    instruction = {
      task: "Isi kartu untuk Tari.",
      how: "Kamu mengurus data sewa perahu, dan besok kamu pindah kantor. Baca buku catatanmu, lalu isi kartunya. Tari hanya mendapat kartu itu.",
    };
    hint = {
      explain: "Untuk “Waktu”, lihat tanggalnya: satu hari, sebulan penuh, atau ditambah terus sejak Januari. Untuk “Aturan”, ikuti kebiasaanmu di catatan. Yang kosong akan ditebak Tari.",
      ask: "Kalau Tari hanya membaca kartu ini, apa yang akan ia tulis?",
    };
    judge("Berikan ke Tari", true, "Coba kolom yang lain", outcome, {
      kind: "right",
      label: "Isian Tari sama dengan isianmu.",
      whyText: "Tari tidak perlu bertanya. Semua yang ia butuhkan ada di kartumu.",
      term: {
        lead: "Keterangan waktu di kartumu namanya",
        name: "Referensi Waktu",
        note: "Aturan di sebelahnya termasuk Aturan Validasi.",
      },
    });
    screen = sent ? (
      <>
        <TariScene calm={outcome === null} />
        <BoatTable boats={boats} card={card} />
      </>
    ) : (
      boats.map((id, i) => (
        <BoatCard
          key={id}
          id={id}
          round={round}
          at={i}
          entry={card[i]}
          onChange={(entry) => change({ card: replaceAt(card, i, entry) })}
        />
      ))
    );
  } else {
    const ready = countReady(dataku.standarData, own);
    const known = countReady(dataku.standarData, EMPTY_METADATA_VARIABEL);
    instruction = {
      task: "Isi kartu untuk datamu.",
      how: "Lima isian terakhir untuk datamu sendiri. Sesudah itu Tari mencoba mengisi dua baris dari kartumu.",
    };
    if (!given) {
      primaryLabel = "Berikan ke Tari";
      primaryDisabled = !canGiveCard(own, dataku, personalData);
      onPrimary = () => {
        updateDataku({ ...dataku, metadataVariabel: metadataToStore(dataku, own, personalData) });
        setDraft(own);
        setGiven(true);
        toTop();
      };
      screen = (
        <>
          <p>
            Kartu ini untuk <strong>{dataku.name}</strong>.
          </p>
          <OwnCard
            dataku={dataku}
            form={own}
            personalData={personalData}
            repair={repair}
            onChange={(form) => {
              setDraft(form);
              setRepair(null);
            }}
            onPersonalData={(answer) => {
              setPersonalData(answer);
              setRepair(null);
            }}
          />
          <p className="l62-count" role="status">
            {ready} dari 13 isian di INDAH sudah ada.{" "}
            {known === 0 ? "Standar Data untuk data ini belum kamu isi." : `Dari Standar Data sudah masuk ${known} isian:`}
          </p>
          {known === 0 ? null : <ReadySheet dataku={dataku} form={null} />}
        </>
      );
    } else {
      const { label, whyText, invalidField } = evaluateMetadataForm(own, dataku, personalData);
      if (label) {
        hint = {
          explain: "Bayangkan beberapa isian sungguhan di kolom ini. Tipe data dan aturannya harus cocok dengan semuanya. Untuk akses umum, cek apakah ada nama, NIK, atau alamat orang.",
          ask: "Bisakah isinya setengah, lebih dari 100, atau hanya berupa kode?",
        };
        feedback = { kind: "wrong", label, whyText };
        primaryLabel = "Perbaiki kartunya";
        onPrimary = () => {
          setGiven(false);
          setRepair(invalidField);
          toTop();
        };
      } else {
        feedback = { kind: "info", label: `${ready} dari 13 isian di INDAH sudah siap.`, whyText };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = (
        <>
          <TariScene calm={label === null} />
          <ExampleTable dataku={dataku} form={own} />
          {label ? null : <ReadySheet dataku={dataku} form={own} />}
        </>
      );
    }
  }

  const goBack = () => {
    if (step === 3 && given) {
      setGiven(false);
      toTop();
    } else setStep(step - 1);
  };

  return (
    <IlaShell
      title={title}
      stepId="6.2"
      resultCard
      currentStep={step}
      totalSteps={LESSON_62_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      canGoBack={step > 0}
      onBack={goBack}
      feedback={feedback}
      hint={hint}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Metadata Variabel"
          visual={<SummaryArt />}
          ruleText="Tulis waktunya, tipe datanya, dan aturan isinya. Aturan menahan yang mustahil, bukan yang jarang. Angka yang tidak pernah dijumlahkan, seperti nomor telepon, disimpan sebagai teks."
          conceptNote={
            <>
              Kantormu menulis metadatanya, operator <strong>walidata</strong> memasukkannya ke INDAH, dan BPS
              memeriksanya. Dalam istilah komputer, angka tanpa koma disebut Integer dan teks disebut String.
            </>
          }
          saveState={saveState}
          onRetrySave={() => {
            setSaveState("saving");
            save();
          }}
          nextHref={nextHref}
          nextLabel={nextLabel}
          onReplay={handleReplay}
        />
      ) : (
        <section className="ila-card l62-stage" aria-label="Metadata Variabel">
          {step === 3 ? <DatakuNotice /> : null}
          {screen}
        </section>
      )}
    </IlaShell>
  );
}
