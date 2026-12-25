"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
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
import { BPS_STANDARDS, type BpsStandardName } from "@/domain/learning/bps-standards";
import { readNumber, writeNumber } from "@/domain/learning/calculator";
import { useDataku, type StandarDataFields } from "@/domain/learning/dataku-store";
import {
  FIELD_NOTES,
  LESSON_53_TOTAL_STEPS,
  PARTS,
  addCase,
  agree,
  canSaveStandard,
  deliver,
  deliveryOutcome,
  describeAnswer,
  fieldOutcome,
  fieldsOf,
  groupOf,
  harvestedArea,
  hasCase,
  headingLine,
  isMarked,
  machinesFor,
  needOf,
  needsOf,
  pairsOf,
  partLabel,
  placeMachines,
  recount,
  recountOutcome,
  reportOf,
  savedFeedback,
  searchStandards,
  standardUsed,
  validateStandarField,
  type Answer,
  type Delivery,
  type Field,
  type FieldKind,
  type NeedId,
  type Outcome,
  type Pair,
  type ReportRow,
  type StandardPart,
  type Way,
} from "@/domain/learning/kelas-5-3";
import "./langkah-5-3.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const CATALOGUE_URL = "https://ms-sds.apps.bps.go.id/sds";

/* ---------- Drawings: the maize fields ---------- */

/** One hectare is a diamond of 52 by 26; the hectares of a field lie behind each other. */
const HALF = 26;

function Cob({ x, y, color }: { readonly x: number; readonly y: number; readonly color: string }) {
  return (
    <>
      <path d={`M${x - 9} ${y + 1}l5-3v5Z`} fill="#D9A05B" strokeWidth="1" />
      <ellipse cx={x} cy={y} rx="5.8" ry="2.8" fill={color} strokeWidth="1.1" />
    </>
  );
}

const STANDS = [[-13, 0], [0, -6], [13, 0], [0, 6]] as const;

/** Tall maize: green, or dry with ripe cobs. */
function Maize({ ripe }: { readonly ripe: boolean }) {
  const leaf = ripe ? "#D9A05B" : "#36B9A0";
  return STANDS.map(([x, y]) => (
    <g key={`${x} ${y}`}>
      <path d={`M${x} ${y}v-23`} stroke={ripe ? "#9A6000" : "#0F766E"} strokeWidth="2.4" />
      <path
        d={`M${x} ${y - 7}q-8-3-9-9q7 1 9 9q8-3 9-9q-7 1-9 9M${x} ${y - 16}q-6-3-6-8q6 2 6 8q6-3 6-8q-6 2-6 8`}
        fill={leaf}
        strokeWidth="1"
      />
      {ripe ? <ellipse cx={x + 3} cy={y - 11} rx="2.4" ry="4.4" fill="#FFC857" strokeWidth="1" /> : null}
    </g>
  ));
}

function Stubble({ color }: { readonly color: string }) {
  return (
    <path
      d="M-17 0v-5M-10-4v-5M-3-7v-5M5-7v-5M12-4v-5M18 0v-5"
      stroke={color}
      strokeWidth="2.6"
    />
  );
}

/** What stands on one hectare. */
function Crop({ kind, corn, rotting }: { readonly kind: FieldKind; readonly corn: Field["corn"]; readonly rotting: boolean }) {
  if (kind === "green" || kind === "ripe") return <Maize ripe={kind === "ripe"} />;
  if (kind === "young") {
    return (
      <>
        <Stubble color="#36B9A0" />
        <Cob x={-3} y={0} color="#C9EFB4" />
        <Cob x={5} y={-1} color="#C9EFB4" />
        <path d="M-10 0h20l-3 9H-7Z" fill="#F0C48A" />
        <path d="M-9 3.5h18" strokeWidth="1" />
      </>
    );
  }
  const color = rotting ? "#7B8CA0" : corn === "white" ? "#FFFFFF" : "#FFC857";
  return (
    <>
      <Stubble color="#B45309" />
      <Cob x={-5} y={6} color={color} />
      <Cob x={7} y={6} color={color} />
      <Cob x={1} y={2} color={color} />
      {rotting ? <path d="M-9-7l2 2 2-2M2-10l2 2 2-2M9-4l2 2 2-2" fill="none" strokeWidth="1.2" /> : null}
    </>
  );
}

function Chicken() {
  return (
    <>
      <path d="M-6-3c0-6 7-3 7-8 0-4 6-4 6 0 0 7-1 12-7 12-4 0-6-1-6-4Z" fill="#FFFFFF" strokeWidth="1.1" />
      <path d="M2-13l1-3 2 2 2-2v3" fill="#E5484D" strokeWidth="1" />
      <path d="M7-10l4 1-4 2Z" fill="#F59E0B" strokeWidth="1" />
      <circle cx="4.4" cy="-10" r=".7" fill="#0E1A2B" strokeWidth="0" />
    </>
  );
}

/** The corn sheller. One without work is a place for a chicken. */
function Machine({ idle }: { readonly idle: boolean }) {
  return (
    <g className={idle ? "l53-machine" : "l53-machine l53-machine--works"}>
      <path d="M-10-13 2-18l10 4v12L0 4-10-1Z" fill="#009FE3" />
      <path d="M0-8 12-14v12L0 4Z" fill="#0073A8" />
      <path d="M-4-13l-6-11h20l-6 11Z" fill="#FFC857" />
      <path d="M-8-21h16" strokeWidth="1.1" />
      <circle cx="6" cy="1" r="4" fill="#4A5B70" />
      {idle ? (
        <g transform="translate(-1 -24)">
          <Chicken />
        </g>
      ) : (
        <path d="M-12 1h.1M-15 4h.1M-11 5h.1M-16 0h.1M-13 8h.1" stroke="#F59E0B" strokeWidth="3" />
      )}
    </g>
  );
}

/** A field of one to three hectares, in a drawing of 120 by 92. */
function Plot({
  field,
  tone,
  fine = false,
  flag = null,
  machines = null,
}: {
  readonly field: Field;
  readonly tone: string;
  /** Measured with small squares. */
  readonly fine?: boolean;
  /** Counted as one field. */
  readonly flag?: number | null;
  /** How many shellers stand here; null as long as nothing was sent. */
  readonly machines?: number | null;
}) {
  const { hectares, kind, corn } = field;
  const start = { x: 34 + ((3 - hectares) * HALF) / 2, y: 44 + ((3 - hectares) * HALF) / 4 };
  const cells = Array.from({ length: hectares }, (_, i) => ({ x: start.x + i * HALF, y: start.y + (i * HALF) / 2 }));
  const last = cells[hectares - 1];
  const squares = [0.25, 0.5, 0.75];
  return (
    <g {...INK}>
      <path
        d={`M${start.x - HALF} ${start.y}L${last.x} ${last.y + 13}l${HALF}-13v5l-${HALF} 13L${start.x - HALF} ${start.y + 5}Z`}
        fill="#B9834A"
      />
      <path
        d={`M${start.x - HALF} ${start.y}l${HALF}-13L${last.x + HALF} ${last.y}l-${HALF} 13Z`}
        fill={tone}
      />
      {cells.slice(1).map(({ x, y }) => (
        <path key={x} d={`M${x - HALF} ${y}l${HALF}-13`} strokeWidth="1.1" />
      ))}
      {fine
        ? cells.map(({ x, y }) => (
            <path
              key={x}
              d={squares
                .map((at) => `M${x - HALF + HALF * at} ${y + 13 * at}l${HALF}-13M${x - HALF + HALF * at} ${y - 13 * at}l${HALF} 13`)
                .join("")}
              stroke="#0073A8"
              strokeWidth="1.2"
            />
          ))
        : null}
      {cells.map(({ x, y }, i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <Crop kind={kind} corn={corn} rotting={machines !== null && kind === "harvested" && i >= machines} />
          {machines !== null && i < machines ? <Machine idle={kind !== "harvested"} /> : null}
        </g>
      ))}
      {flag === null ? null : (
        <g transform={`translate(${start.x} ${start.y - 4})`}>
          <path d="M0 0v-34" strokeWidth="2.4" />
          <path d="M0-36h20v17H0Z" fill="#F59E0B" />
          <text x="10" y="-22.5" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0E1A2B" stroke="none">
            {flag}
          </text>
        </g>
      )}
    </g>
  );
}

const SOIL = "#F0D9B5";

/* ---------- Screen 1: the form of the province ---------- */

function FieldsScene({ fields, amount }: { readonly fields: readonly Field[]; readonly amount: number | null }) {
  const [open, setOpen] = useState<string | null>(null);
  const machines = amount === null ? null : machinesFor(fields, amount);
  const placed = machines === null ? null : placeMachines(fields, machines);
  const surplus = machines !== null && machines > harvestedArea(fields);
  return (
    <>
      <div className="l53-fields">
        {fields.map((field, i) => {
          const { place, hectares, kind } = field;
          return (
            <button
              key={place}
              type="button"
              className="l53-field"
              aria-label={`Kebun ${place}, ${hectares} hektare${open === place ? `. ${FIELD_NOTES[kind]}` : ""}`}
              aria-expanded={open === place}
              onClick={() => setOpen(open === place ? null : place)}
            >
              <svg viewBox="0 0 120 92" aria-hidden="true">
                <Plot field={field} tone={SOIL} machines={placed?.inField[i] ?? null} />
              </svg>
              <strong>
                {place}, {hectares} ha
              </strong>
              {open === place ? <span>{FIELD_NOTES[kind]}</span> : null}
            </button>
          );
        })}
      </div>
      {placed && surplus ? (
        <div className="l53-neighbour">
          <svg viewBox="0 0 96 56" aria-hidden="true">
            <g {...INK}>
              <path d="M8 48C16 22 30 12 42 12s24 12 32 36Z" fill="#A9A27B" />
              {[[26, 38], [42, 28], [56, 40], [40, 44], [32, 24]].map(([x, y]) => (
                <Cob key={`${x} ${y}`} x={x} y={y} color="#7B8CA0" />
              ))}
              <path className="l53-flies" d="M18 14l2 2 2-2M58 8l2 2 2-2M76 20l2 2 2-2M38 4l2 2 2-2" fill="none" />
            </g>
          </svg>
          <p>
            <strong>Kabupaten sebelah</strong> menunggu mesin.
            {placed.roadside > 0 ? ` Di pinggir jalanmu parkir ${writeNumber(placed.roadside)} mesin.` : ""}
          </p>
        </div>
      ) : null}
    </>
  );
}

function CornForm({
  value,
  sent,
  framed,
  onChange,
}: {
  readonly value: string;
  readonly sent: boolean;
  readonly framed: boolean;
  readonly onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { definisi } = BPS_STANDARDS["luas panen"];
  return (
    <div className="l53-desk">
      <div className="l53-form">
        <label htmlFor="l53-area">Luas panen jagung (ha)</label>
        <AmountInput id="l53-area" value={value} locked={sent} framed={framed} onChange={onChange} />
      </div>
      <p className="l53-rule">
        <svg viewBox="0 0 32 40" aria-hidden="true">
          <g {...INK} transform="translate(17 32)">
            <Machine idle={false} />
          </g>
        </svg>
        Provinsi mengirim satu mesin pipil jagung untuk tiap hektare.
      </p>
      <button type="button" className="l53-link" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Tutup katalog BPS" : "Buka katalog BPS"}
      </button>
      {open ? (
        <div className="l53-paper">
          <h2>luas panen</h2>
          <p>{definisi}</p>
          <p>Jadi: jagungnya sudah diambil, dan waktu diambil sudah tua.</p>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- The search box, on screen 2 and 4 ---------- */

const SHOWN = 8;

function StandardSearch({
  label,
  useLabel,
  onUse,
}: {
  readonly label: string;
  readonly useLabel: string;
  readonly onUse: (name: BpsStandardName) => void;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<BpsStandardName | null>(null);
  const found = searchStandards(query);
  return (
    <div className="l53-search">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        autoComplete="off"
        placeholder="Tulis satu atau dua kata"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(null);
        }}
      />
      <p className="l53-count" role="status">
        {query.trim() === "" ? "" : found.length === 0 ? `Tidak ada hasil untuk “${query.trim()}”.` : `${found.length} hasil`}
      </p>
      <ul>
        {found.slice(0, SHOWN).map((name) => (
          <li key={name}>
            <button type="button" className="l53-hit" aria-expanded={open === name} onClick={() => setOpen(open === name ? null : name)}>
              {name}
            </button>
            {open === name ? (
              <div className="l53-meaning">
                <p>{BPS_STANDARDS[name].definisi}</p>
                <p>
                  Satuan: <strong>{BPS_STANDARDS[name].satuan}</strong>
                </p>
                <button type="button" className="l53-press" onClick={() => onUse(name)}>
                  {useLabel}
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {found.length > SHOWN ? <p>Masih ada {found.length - SHOWN} lagi. Tambah satu kata supaya lebih sedikit.</p> : null}
    </div>
  );
}

/* ---------- Screen 2: three data ---------- */

const LOOKS = [
  { skin: "#F3D3B5", body: "#6758E8", hair: "M12.5 20c-1-11 16-11 15 0-3-3-12-3-15 0Z", fill: "#0E1A2B" },
  { skin: "#D9A679", body: "#36B9A0", hair: "M11 29c-3-20 21-20 18 0l-3-1c2-13-14-13-12 0Z", fill: "#FFC857" },
  { skin: "#B97F54", body: "#FF7970", hair: "M12.5 18c0-9 15-9 15 0l5 1H12.5Z", fill: "#0073A8" },
  { skin: "#F0C48A", body: "#009FE3", hair: "M12.5 19c0-9 15-9 15 0-4-3-11-3-15 0ZM17 11a3 3 0 1 1 6 0Z", fill: "#4A5B70" },
] as const;

function Person({ look, content }: { readonly look: number; readonly content: boolean }) {
  const { skin, body, hair, fill } = LOOKS[look % LOOKS.length];
  return (
    <>
      <path d="M11 49V35a9 9 0 0 1 18 0v14Z" fill={body} />
      <circle cx="20" cy="20" r="7.2" fill={skin} />
      <path d={hair} fill={fill} />
      <path d="M17.4 20.4h.1M22.6 20.4h.1" strokeWidth="1.8" />
      <path d={content ? "M17.5 23.2q2.5 2.2 5 0" : "M17.5 24.6q2.5-2.2 5 0"} fill="none" strokeWidth="1.2" />
    </>
  );
}

/** Who or what waits; without an entry it is a person. */
const WAITING_ART: Partial<Record<NeedId, ReactNode>> = {
  stokJagung: (
    <>
      <path d="M4 49c4-15 10-19 16-19s12 4 16 19Z" fill="#FFC857" />
      <path d="M13 42h.1M20 36h.1M26 42h.1M20 46h.1M10 47h.1M30 47h.1" stroke="#9A6000" strokeWidth="2.4" />
    </>
  ),
  izinUsaha: (
    <>
      <path d="M11 17h18v25H11Z" fill="#FFFFFF" />
      <path d="M14 22h12M14 26h12M14 30h7" stroke="#7B8CA0" />
      <circle cx="24" cy="36" r="3" fill="#E5484D" />
    </>
  ),
  menara: (
    <>
      <path d="M20 12 9 49M20 12l11 37M16 26h8M13 36h14M16 26l11 10M24 26 13 36M11 44h18" fill="none" strokeWidth="2" />
      <path d="M15 18a6 6 0 0 1 0-8M25 18a6 6 0 0 0 0-8" fill="none" stroke="#009FE3" strokeWidth="2" />
    </>
  ),
  rabies: (
    <>
      <path d="M8 49V35c0-5 4-7 9-7h12v21h-5v-8H13v8Z" fill="#D9A05B" />
      <path d="M21 16l3-5 4 4h6l4 6-5 4v5H22Z" fill="#F0C48A" />
      <path d="M8 35c-5-2-5-8-3-10" fill="none" strokeWidth="2.6" />
      <circle cx="30" cy="20" r="1.1" fill="#0E1A2B" />
      <circle cx="37.4" cy="21" r="1.3" fill="#0E1A2B" />
    </>
  ),
};

/** What is ordered, behind or in front of who waits for it. */
const ITEM_ART: Readonly<Record<NeedId, { readonly behind?: ReactNode; readonly front?: ReactNode }>> = {
  siswa: {
    front: (
      <>
        <path d="M5 42v8M22 44v7M36 38v8" strokeWidth="2.2" />
        <path d="M3 40 20 33l17 4-15 8Z" fill="#F0C48A" />
      </>
    ),
  },
  pemandian: {
    behind: (
      <>
        <path d="M4 9l5-5h27l-5 5Z" fill="#EBF8FE" />
        <path d="M31 9l5-5v41l-5 5Z" fill="#0073A8" />
        <path d="M4 9h27v41H4Z" fill="#BAE6FD" />
        <path d="M9 14h17M9 18h17M27 30v5" />
      </>
    ),
  },
  pencariKerja: {
    behind: <path d="M7 26h26v16H7Z" fill="#F59E0B" />,
    front: (
      <>
        <path d="M7 45v6M33 45v6" strokeWidth="2.2" />
        <path d="M5 41h30v4H5Z" fill="#FFC857" />
      </>
    ),
  },
  stokJagung: {
    front: (
      <>
        <path d="M8 24c-4 8-4 18-1 26h26c3-8 3-18-1-26Z" fill="#F0D9B5" />
        <path d="M8 24c3-6 21-6 24 0-4 3-20 3-24 0Z" fill="#FFC857" />
        <path d="M14 36h12M14 41h12" stroke="#0073A8" strokeWidth="2" />
      </>
    ),
  },
  putusSekolah: {
    front: (
      <>
        <path d="M25 34c0-6 9-6 9 0" fill="none" strokeWidth="2" />
        <path d="M22 37c0-4 3-5 7.5-5s7.5 1 7.5 5v13H22Z" fill="#E5484D" />
        <path d="M25 42h9v5h-9Z" fill="#FFC4BF" />
      </>
    ),
  },
  izinUsaha: { behind: <path d="M6 12h28v35H6Z" fill="#FFC857" /> },
  menara: {
    front: (
      <>
        <path d="M20 2V0M12 5l-2-1M28 5l2-1" stroke="#E5484D" strokeWidth="2" />
        <circle cx="20" cy="8" r="4" fill="#E5484D" />
      </>
    ),
  },
  donorDarah: {
    front: (
      <>
        <path d="M27 36l3-4h6l2 4v14H27Z" fill="#FFFFFF" />
        <path d="M27 41h11v5H27Z" fill="#009FE3" />
        <path d="M33 32v-5l3-1" fill="none" stroke="#E5484D" strokeWidth="1.8" />
      </>
    ),
  },
  rabies: {
    front: (
      <>
        <path d="M21.5 27.5h11.5" stroke="#E5484D" strokeWidth="3.6" />
        <circle cx="28" cy="32" r="2.6" fill="#FFC857" />
      </>
    ),
  },
  pedagang: {
    behind: (
      <>
        <path d="M33 10v38" strokeWidth="2" />
        <path d="M1 13C5-2 35-2 39 13c-3-2-6-2-9 0-3-2-7-2-10 0-3-2-7-2-10 0-3-2-6-2-9 0Z" fill="#E5484D" />
      </>
    ),
  },
};

/** Everybody who waits, everything that came: what is left over on either side can be seen. */
function DeliveryScene({ delivery: { need, came } }: { readonly delivery: Delivery }) {
  const { needed } = needOf(need);
  return (
    <div className="l53-spots" aria-hidden="true">
      {Array.from({ length: Math.max(needed, came) }, (_, i) => (
        <svg key={i} viewBox="0 0 40 52">
          <g {...INK}>
            {i < came ? ITEM_ART[need].behind : null}
            {i < needed ? (WAITING_ART[need] ?? <Person look={i} content={i < came} />) : null}
            {i < came ? ITEM_ART[need].front : null}
            {need === "stokJagung" && i >= came ? (
              <g transform="translate(20 32)">
                <Chicken />
              </g>
            ) : null}
          </g>
        </svg>
      ))}
    </div>
  );
}

function Deliveries({ deliveries }: { readonly deliveries: readonly Delivery[] }) {
  return (
    <ul className="l53-deliveries">
      {deliveries.map((delivery) => (
        <li key={delivery.need} className={delivery.trouble ? "l53-trouble" : ""}>
          <strong>{needOf(delivery.need).name}</strong>
          <DeliveryScene delivery={delivery} />
          <p>{delivery.text}</p>
        </li>
      ))}
    </ul>
  );
}

function Needs({
  needs,
  answers,
  onAnswer,
}: {
  readonly needs: readonly NeedId[];
  readonly answers: readonly (Answer | null)[];
  readonly onAnswer: (at: number, answer: Answer) => void;
}) {
  const [active, setActive] = useState(0);
  const need = needOf(needs[active]);
  const give = (answer: Answer) => {
    onAnswer(active, answer);
    // On to the next one that is still open; the search box is empty again
    const next = answers.findIndex((one, i) => i !== active && one === null);
    if (next >= 0) setActive(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  return (
    <>
      <div className="l53-needs" role="group" aria-label="Tiga data">
        {needs.map((id, i) => {
          const { name, item } = needOf(id);
          const answer = answers[i];
          return (
            <button key={id} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
              <strong>{name}</strong>
              <span>{answer === null ? `untuk memesan ${item}` : describeAnswer(answer)}</span>
            </button>
          );
        })}
      </div>
      <StandardSearch
        key={needs[active]}
        label={`Cari di katalog BPS untuk “${need.name}”`}
        useLabel="Pakai standar ini"
        onUse={give}
      />
      <div className="l53-ways">
        {(["write", "ask"] as const).map((way) => (
          <button key={way} type="button" className="l53-press" aria-pressed={answers[active] === way} onClick={() => give(way)}>
            {describeAnswer(way)}
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------- Screen 3: two officers ---------- */

const OFFICERS = ["Wati", "Dodi"] as const;
const GROUP_TONES = ["#C7C0FA", "#FDE29B", "#9CE7D6", "#FFC4BF"] as const;

/** The groups of an officer in the order of the report, each with its colour. */
function toneOf(group: string | null, rows: readonly ReportRow[]): string {
  return group === null ? "#99DCF8" : GROUP_TONES[rows.findIndex((row) => row.group === group)];
}

function Sketch({ fields, way, rows }: { readonly fields: readonly Field[]; readonly way: Way; readonly rows: readonly ReportRow[] }) {
  const marked = fields.filter((field) => isMarked(field, way));
  return (
    <svg className="l53-sketch" viewBox={`0 0 240 ${fields.length > 2 ? 186 : 92}`} aria-hidden="true">
      {fields.map((field, i) => {
        const at = marked.indexOf(field);
        const counted = way.measures === "fields";
        return (
          <g key={i} transform={`translate(${(i % 2) * 120} ${Math.floor(i / 2) * 94})`}>
            <Plot
              field={field}
              tone={at < 0 ? "#EEF3F8" : counted ? SOIL : toneOf(groupOf(field, way), rows)}
              fine={at >= 0 && !counted && way.unit === "metre"}
              flag={at >= 0 && counted ? at + 1 : null}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** One officer: what they say, what they marked, and what they write down. */
function Officer({
  at,
  says,
  fields,
  way,
}: {
  readonly at: number;
  readonly says: string | null;
  readonly fields: readonly Field[];
  readonly way: Way;
}) {
  const rows = reportOf(fields, way);
  return (
    <div className="l53-officer">
      <div className="l53-says">
        <svg viewBox="6 6 28 32" aria-hidden="true">
          <g {...INK}>
            <Person look={at + 1} content />
          </g>
        </svg>
        <p>
          <strong>{OFFICERS[at]}</strong>
          {says === null ? null : <span>“{says}”</span>}
        </p>
      </div>
      <Sketch fields={fields} way={way} rows={rows} />
      <ul className="l53-report" aria-label={`Laporan ${OFFICERS[at]}`}>
        {rows.map(({ group, amount }) => (
          <li key={group}>
            {group === null ? null : (
              <span>
                <i style={{ background: toneOf(group, rows) }} />
                {group}
              </span>
            )}
            <strong>{amount}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PairCard({
  pair,
  part,
  sent,
  number,
  onChoose,
}: {
  readonly pair: Pair;
  readonly part: StandardPart | null;
  readonly sent: boolean;
  readonly number: number;
  readonly onChoose: (part: StandardPart) => void;
}) {
  const { fields, ways, says, differsIn } = pair;
  const agreed = sent ? part : null;
  const same = agreed !== null && recount(pair, agreed).same;
  return (
    <section className={`l53-pair ${agreed !== null && !same ? "l53-trouble" : ""}`} aria-label={`Laporan ${number}`}>
      <div className="l53-officers">
        {ways.map((way, i) => (
          <Officer
            key={OFFICERS[i]}
            at={i}
            says={agreed === null ? says[i] : null}
            fields={fields}
            way={agreed === null ? way : agree(way, agreed)}
          />
        ))}
      </div>
      {agreed === null ? (
        <div className="l53-parts" role="radiogroup" aria-label={`Yang disepakati untuk laporan ${number}`}>
          {PARTS.map(({ id, label }) => (
            <button key={id} type="button" role="radio" aria-checked={part === id} onClick={() => onChoose(id)}>
              {label}
            </button>
          ))}
        </div>
      ) : (
        <p className="l53-agreed">
          Yang disepakati: <strong>{partLabel(agreed)}</strong>. {same ? "Hasilnya sama." : "Hasilnya tetap beda."}
          {same ? null : (
            <>
              {" "}
              Yang membuatnya sama: <strong>{partLabel(differsIn)}</strong>.
            </>
          )}
        </p>
      )}
    </section>
  );
}

/** The five parts of a standard; with `uses` also what each is for. */
function StandardSheet({ name, fields, uses }: { readonly name: string; readonly fields: StandarDataFields; readonly uses: boolean }) {
  return (
    <div className="l53-paper">
      <h2>{name}</h2>
      <dl>
        {PARTS.map(({ id, label, use }) => (
          <div key={id}>
            <dt>{label}</dt>
            <dd>
              {fields[id]}
              {uses ? <span>{use}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------- Screen 4: the data of the own office ---------- */

/** The top of the table as a stranger sees it. */
function TableHead({ name, fields }: { readonly name: string; readonly fields: StandarDataFields }) {
  return (
    <figure className="l53-table">
      <figcaption>Begini tabelmu dibaca orang lain</figcaption>
      <div>
        <strong>{name}</strong>
        <p aria-live="polite">{headingLine(fields)}</p>
        <svg viewBox="0 0 320 44" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0h320v14H0Z" fill="#BAE6FD" />
          <path d="M0 14h320M0 29h320M0 44h320M120 0v44M220 0v44" stroke="#DCE5EE" strokeWidth="1.5" />
        </svg>
      </div>
    </figure>
  );
}

function OwnFields({
  name,
  fields,
  onChange,
}: {
  readonly name: string;
  readonly fields: StandarDataFields;
  readonly onChange: (fields: StandarDataFields) => void;
}) {
  const [doubt, setDoubt] = useState("");
  const add = (counted: boolean) => {
    const definisi = addCase(fields.definisi, doubt, counted);
    if (definisi === fields.definisi) return;
    onChange({ ...fields, definisi });
    setDoubt("");
  };
  return (
    <>
      <div className="l53-own">
        {PARTS.map(({ id, label, use }) => {
          const value = fields[id];
          const { reason } = validateStandarField(id, value);
          const field = {
            id: `l53-${id}`,
            value,
            "aria-describedby": `l53-${id}-note`,
            onChange: (event: { readonly target: { readonly value: string } }) => onChange({ ...fields, [id]: event.target.value }),
          };
          return (
            <div key={id} className={id === "ukuran" || id === "satuan" ? "l53-half" : ""}>
              <label htmlFor={field.id}>{label}</label>
              {id === "definisi" ? <textarea {...field} rows={4} /> : <input {...field} type="text" autoComplete="off" />}
              {value.trim() !== "" && reason ? (
                <p id={`l53-${id}-note`} className="l53-reason" role="status">
                  {reason}
                </p>
              ) : (
                <p id={`l53-${id}-note`}>{use}</p>
              )}
            </div>
          );
        })}
      </div>
      {standardUsed(fields) === null ? (
        <div className="l53-doubt">
          <label htmlFor="l53-doubt">
            {hasCase(fields.definisi)
              ? "Ada kasus lain yang membingungkan di kantormu?"
              : "Tulis satu kasus yang membingungkan di kantormu"}
          </label>
          <input
            id="l53-doubt"
            type="text"
            autoComplete="off"
            value={doubt}
            aria-describedby="l53-doubt-note"
            onChange={(event) => setDoubt(event.target.value)}
          />
          <p id="l53-doubt-note">Misalnya: siswa yang pindah di tengah tahun. Pilihanmu masuk ke definisi.</p>
          <div className="l53-ways">
            <button type="button" className="l53-press" disabled={doubt.trim() === ""} onClick={() => add(true)}>
              Ikut dihitung
            </button>
            <button type="button" className="l53-press" disabled={doubt.trim() === ""} onClick={() => add(false)}>
              Tidak ikut dihitung
            </button>
          </div>
        </div>
      ) : null}
      <TableHead name={name} fields={fields} />
    </>
  );
}

/* ---------- Summary ---------- */

/** A sheet from the catalogue with the five parts, and a glass that looks for it. */
function SummaryArt() {
  return (
    <svg
      className="l53-summary-art"
      viewBox="0 0 440 190"
      role="img"
      aria-label="Lembar standar luas panen dari katalog BPS dengan lima isian: konsep, definisi, klasifikasi, ukuran, dan satuan."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M40 24 52 12h270v154l-12 12Z" fill="#0073A8" />
        <path d="M40 24h270v154H40Z" fill="#FFFFFF" />
        <path d="M40 24h270v30H40Z" fill="#BAE6FD" />
      </g>
      <text x="54" y="45" fontSize="17" fontWeight="700" fill="#0E1A2B">
        luas panen
      </text>
      {PARTS.map(({ id, label }, i) => (
        <g key={id}>
          <text x="54" y={74 + i * 23} fontSize="14.5" fontWeight="600" fill="#0E1A2B">
            {label}
          </text>
          <rect x="156" y={65 + i * 23} width={id === "definisi" ? 138 : 76} height="9" rx="4.5" fill={i % 2 ? "#99DCF8" : "#DCE5EE"} />
        </g>
      ))}
      <g {...INK} strokeWidth="2">
        <path d="M372 118l34 40" stroke="#0E1A2B" strokeWidth="15" />
        <path d="M372 118l34 40" stroke="#F59E0B" strokeWidth="10" />
        <circle cx="350" cy="92" r="36" fill="#EBF8FE" strokeWidth="6" />
      </g>
      <g {...INK} transform="translate(350 104) scale(1.35)">
        <Cob x={-7} y={4} color="#FFC857" />
        <Cob x={8} y={4} color="#FFC857" />
        <Cob x={1} y={-3} color="#FFC857" />
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly amount: string;
  readonly answers: readonly (Answer | null)[];
  readonly parts: readonly (StandardPart | null)[];
  readonly sent: boolean;
}

const NOTHING = [null, null, null] as const;
const newWork = (round: number): Work => ({ round, amount: "", answers: NOTHING, parts: NOTHING, sent: false });
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_53_TOTAL_STEPS }, () => newWork(0));

export function Langkah53({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-5-3", LESSON_53_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  // Screen 4. What is typed here goes into Dataku only when the learner saves it.
  const [dataku, updateDataku] = useDataku();
  const [view, setView] = useState<"search" | "fields" | "saved">("search");
  const [draft, setDraft] = useState<StandarDataFields | null>(null);
  const own = draft ?? dataku.standarData;

  const save = () => {
    completeLangkah(5, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const { round, sent, answers, parts } = work;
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

  const show = (next: typeof view) => {
    setView(next);
    toTop();
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one) => newWork(one.round + 1)));
    setDraft(null);
    setView("search");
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
    const fields = fieldsOf(round);
    const amount = readNumber(work.amount);
    const outcome = sent ? fieldOutcome(fields, amount) : null;
    const ripe = fields.filter(({ kind }) => kind === "harvested").map(({ hectares }) => hectares);
    instruction = {
      task: "Isi luas panen jagung.",
      how: "Kamu bekerja di Dinas Pertanian, dan provinsi meminta satu angka. Ketuk kebunnya kalau mau tahu keadaannya.",
    };
    hint = {
      explain: "Arti “luas panen” di templat belum tentu sama dengan artimu. Ketuk “Buka katalog BPS” dan baca artinya, lalu ketuk tiap kebun untuk melihat keadaannya.",
      ask: "Apakah keadaan kebun ini cocok dengan arti di katalog itu?",
    };
    judge("Kirim templatnya", !Number.isNaN(amount), "Coba kebun yang lain", outcome, {
      kind: "right",
      label: "Semua mesin bekerja.",
      whyText: `Yang masuk hanya kebun yang jagungnya diambil setelah tua: ${ripe.join(" + ")} = ${harvestedArea(fields)} hektare.`,
      term: {
        lead: "Arti yang dipakai semua kantor seperti ini namanya",
        name: "Standar Data",
        note: "BPS mengumpulkannya dalam satu katalog.",
      },
    });
    screen = (
      <>
        <FieldsScene key={round} fields={fields} amount={sent ? amount : null} />
        <CornForm
          value={work.amount}
          sent={sent}
          framed={outcome !== null}
          onChange={(next) => change({ amount: next })}
        />
      </>
    );
  } else if (step === 1) {
    const needs = needsOf(round);
    const deliveries = sent ? needs.map((id, i) => deliver(id, answers[i]!)) : [];
    instruction = {
      task: "Tentukan arti yang dipakai untuk tiga data.",
      how: "Petugasmu menghitung menurut arti itu. Untuk tiap data: pakai standar dari katalog, tulis sendiri, atau tanya Diskominfo.",
    };
    hint = {
      explain: "Nama di katalog bisa lain dari nama datamu. Cari satu kata, coba juga kata lain, lalu ketuk hasilnya dan baca artinya. Arti yang ditulis sendiri hanya dipakai kantormu.",
      ask: "Apakah arti ini menghitung hal yang sama dengan datamu?",
    };
    judge("Kirim ketiganya", !answers.includes(null), "Coba data yang lain", deliveryOutcome(deliveries), {
      kind: "right",
      label: "Semua pesanan datang dengan jumlah yang pas.",
      whyText: "Dua standar sudah ada di katalog, walaupun namanya bisa lain. Yang satu belum ada, jadi kamu bertanya.",
      term: {
        lead: "Diskominfo di sini bertugas sebagai",
        name: "Walidata",
        note: "Kalau Diskominfo belum tahu, pertanyaanmu diteruskan ke BPS.",
      },
    });
    screen = sent ? (
      <Deliveries deliveries={deliveries} />
    ) : (
      <Needs
        key={round}
        needs={needs}
        answers={answers}
        onAnswer={(at, answer) => change({ answers: replaceAt(answers, at, answer) })}
      />
    );
  } else if (step === 2) {
    const pairs = pairsOf(round);
    const outcome = sent ? recountOutcome(pairs, pairs.map((pair, i) => recount(pair, parts[i]!))) : null;
    const sheet = <StandardSheet name="luas panen" fields={BPS_STANDARDS["luas panen"]} uses={sent} />;
    instruction = {
      task: "Buat laporan kedua petugas sama.",
      how: "Wati dan Dodi melihat kebun yang sama, tetapi laporannya berbeda. Tiap kali, pilih satu bagian standar yang harus mereka sepakati.",
    };
    hint = {
      explain: "Konsep menyebut datanya tentang apa, Definisi mana yang dihitung. Klasifikasi mengatur cara membaginya, Ukuran apa yang diukur, Satuan angkanya dalam apa. Baca ucapan Wati dan Dodi, lalu bandingkan gambarnya.",
      ask: "Apa yang mereka kerjakan dengan cara berbeda?",
    };
    judge("Hitung sekali lagi", !parts.includes(null), "Coba kebun yang lain", outcome, {
      kind: "right",
      label: "Laporan Wati dan Dodi sekarang sama.",
      whyText: "Tiap bagian standar menjaga satu hal. Kalau satu saja tidak disepakati, angkanya bisa berbeda.",
      term: {
        lead: "Bagian yang tidak kamu pakai tadi",
        name: "Konsep",
        note: "Isinya: datanya tentang apa, dan untuk apa dibuat.",
      },
    });
    screen = (
      <>
        {sent ? null : sheet}
        {pairs.map((pair, i) => (
          <PairCard
            key={`${round} ${pair.differsIn}`}
            pair={pair}
            part={parts[i]}
            sent={sent}
            number={i + 1}
            onChoose={(part) => change({ parts: replaceAt(parts, i, part) })}
          />
        ))}
        {sent ? sheet : null}
      </>
    );
  } else {
    const started = PARTS.some(({ id }) => own[id].trim() !== "");
    instruction = {
      task: "Isi Standar Data untuk datamu.",
      how: "Cari dulu di katalog. Kalau tidak ada yang cocok, tulis sendiri kelima bagiannya.",
    };
    if (view === "search") {
      primaryLabel = started ? "Lihat isianku" : "Tulis sendiri";
      onPrimary = () => show("fields");
      screen = (
        <>
          <StandardSearch
            label={`Cari di katalog BPS untuk “${dataku.name}”`}
            useLabel={started ? "Ganti isianku dengan ini" : "Pakai standar ini"}
            onUse={(name) => {
              setDraft(BPS_STANDARDS[name]);
              show("fields");
            }}
          />
          <p className="l53-real">
            Pencarian di sini hanya memuat sebagian kecil dari 1.182 standar BPS.{" "}
            <a href={CATALOGUE_URL} target="_blank" rel="noreferrer">
              Buka katalog lengkapnya
            </a>
          </p>
        </>
      );
    } else if (view === "fields") {
      primaryLabel = "Simpan ke Dataku";
      primaryDisabled = !canSaveStandard(own);
      onPrimary = () => {
        const { konsep, definisi, klasifikasi, ukuran, satuan } = own;
        updateDataku({
          ...dataku,
          standarData: {
            konsep: konsep.trim(),
            definisi: definisi.trim(),
            klasifikasi: klasifikasi.trim(),
            ukuran: ukuran.trim(),
            satuan: satuan.trim(),
          },
        });
        setDraft(null);
        show("saved");
      };
      screen = <OwnFields name={dataku.name} fields={own} onChange={setDraft} />;
    } else {
      const { label, why } = savedFeedback(dataku, own);
      feedback = { kind: "info", label, whyText: why };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
      screen = (
        <>
          <TableHead name={dataku.name} fields={own} />
          <StandardSheet name={dataku.name} fields={own} uses={false} />
        </>
      );
    }
  }

  const goBack = () => {
    if (step === 3 && view !== "search") show(view === "saved" ? "fields" : "search");
    else setStep(step - 1);
  };

  return (
    <IlaShell
      title={title}
      stepId="5.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_53_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      howToCount="Ketuk angka pertama, tandanya, lalu angka berikutnya. Ketuk kotak isian untuk menulis hasilnya."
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
          conceptTitle="Standar Data"
          visual={<SummaryArt />}
          ruleText="Cari dulu di katalog BPS, juga dengan kata lain, lalu baca artinya. Kalau standarnya belum ada, tanya Diskominfo."
          conceptNote={
            <>
              Kalau satuan di templat lain dari standarnya, ikuti templatnya. Kalau sebuah standar tidak cocok dengan
              keadaan di lapangan, sampaikan masukanmu lewat <strong>Diskominfo</strong>.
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
        <section className="ila-card l53-stage" aria-label="Standar Data">
          {step === 3 ? <DatakuNotice /> : null}
          {screen}
        </section>
      )}
    </IlaShell>
  );
}
