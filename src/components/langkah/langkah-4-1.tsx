"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { writeNumber } from "@/domain/learning/calculator";
import {
  COUNTED,
  COUNTED_WORDS,
  DECISIONS,
  DECISION_WORDS,
  DESTINATIONS,
  DESTINATION_NAMES,
  EMPTY_ANSWER,
  EMPTY_REPAIR,
  FIXERS,
  FIXER_NAMES,
  LESSON_41_TOTAL_STEPS,
  PLACES,
  RECEIVERS,
  RECEIVER_NAMES,
  REGISTER_RULE,
  SHEET_NAMES,
  SPOTS,
  SPOT_NAMES,
  canSendRepair,
  complaintResult,
  complaintsMissed,
  complaintsOf,
  deskOf,
  deskOutcome,
  deskResult,
  isDecided,
  receiverWords,
  repairOutcome,
  returnedCaseOf,
  shareCaseOf,
  shareOutcome,
  spotWords,
  truckLoad,
  type Complaint,
  type ComplaintResult,
  type DeskAnswer,
  type DeskPicture,
  type DeskResult,
  type DeskTable,
  type Fixer,
  type Goods,
  type Outcome,
  type Receiver,
  type Repair,
  type RepairOutcome,
  type ReturnedCase,
  type SharePhase,
  type Spot,
} from "@/domain/learning/kelas-4-1";
import "./langkah-4-1.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- Drawings, all on 104 by 94 ---------- */

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95"];
const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

function BuildingShape({ light, dark }: { readonly light: string; readonly dark: string }) {
  return (
    <>
      <path d="M14 42 52 61v28L14 70Z" fill="#FFFFFF" />
      <path d="M90 42 52 61v28l38-19Z" fill="#EEF3F8" />
      <path d="M20 52l10 5v9l-10-5ZM35 59.5l10 5v9l-10-5Z" fill="#BAE6FD" />
      <path d="M60 67l12-6v18l-12 6Z" fill="#7B8CA0" />
      <path d="M10 38v5l42 21v-5Z" fill={light} />
      <path d="M94 38v5L52 64v-5Z" fill={dark} />
      <path d="M10 38 52 17l42 21-42 21Z" fill={light} />
    </>
  );
}

function MonitorShape() {
  return (
    <>
      <path d="M40 74 58 65l18 9-18 9Z" fill="#7B8CA0" />
      <path d="M55 56h6v18h-6Z" fill="#B8C6D6" />
      <path d="M22 12l7-3 58 29-7 3Z" fill="#B8C6D6" />
      <path d="M80 41l7-3v31l-7 3Z" fill="#4A5B70" />
      <path d="M22 12 80 41v31L22 43Z" fill="#0073A8" />
      <path d="M27 20 75 44v20L27 40Z" fill="#EBF8FE" />
      <path d="M36 40v-9M46 45V31M56 50v-9M66 55V41" fill="none" stroke="#009FE3" strokeWidth="5" strokeLinecap="butt" />
    </>
  );
}

function WheelchairShape() {
  return (
    <>
      <path d="M4 1v11h10l3 8h4" fill="none" strokeWidth="2.6" />
      <circle cx="9" cy="16" r="6.5" fill="#EBF8FE" />
      <circle cx="9" cy="16" r="1.2" fill="#0E1A2B" />
    </>
  );
}

function TruckShape({ loaded = false }: { readonly loaded?: boolean }) {
  return (
    <>
      <ellipse cx="22" cy="66" rx="6.5" ry="8" fill="#0E1A2B" />
      <ellipse cx="53" cy="81" rx="6.5" ry="8" fill="#0E1A2B" />
      <path d="M8 42 42 25l36 18-34 17Z" fill="#D9A05B" />
      {loaded ? (
        <>
          <g transform="translate(32 18)">
            <WheelchairShape />
          </g>
          <g transform="translate(16 26)">
            <WheelchairShape />
          </g>
        </>
      ) : null}
      <path d="M8 42 44 60v13L8 55Z" fill="#FFC857" />
      <path d="M44 42 62 51v31L44 73Z" fill="#009FE3" />
      <path d="M62 51 96 34v29L62 82Z" fill="#0073A8" />
      <path d="M44 42 78 25l18 9-34 17Z" fill="#BAE6FD" />
      <path d="M67 54.5 91 42.5v10L67 64.5Z" fill="#EBF8FE" />
      <path d="M48 49l10 5v9l-10-5Z" fill="#EBF8FE" />
      <path d="M66 74l5-2.5M87 63.5l5-2.5" stroke="#FFC857" strokeWidth="3.4" />
    </>
  );
}

function PaperShape() {
  return (
    <>
      <path d="M22 52 50 38l28 16-28 15Z" fill="#FFFFFF" />
      <path d="M34 52l12-6M39 55.5l18-9M45 59l12-6" fill="none" stroke="#7B8CA0" strokeWidth="2.2" />
    </>
  );
}

function DeskShape() {
  return (
    <>
      <path d="M12 62v20M92 62v20M52 80v12" strokeWidth="4" />
      <path d="M4 58v6l48 24v-6Z" fill="#D9A05B" />
      <path d="M100 58v6L52 88v-6Z" fill="#B9803F" />
      <path d="M4 58 52 34l48 24-48 24Z" fill="#F0C48A" />
    </>
  );
}

function Someone({ x, y, look }: { readonly x: number; readonly y: number; readonly look: number }) {
  const cloth = SHIRTS[(look + 2) % SHIRTS.length];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 28V15a6 6 0 0 1 12 0v13Z" fill={SHIRTS[look % SHIRTS.length]} />
      {look % 2 === 0 ? <path d="M-.6 14C-1.6 4 1.6-1 6-1s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={cloth} /> : null}
      <circle cx="6" cy="6.5" r={look % 2 === 0 ? 3.7 : 4.6} fill={SKINS[look % SKINS.length]} />
      {look % 2 === 1 ? <path d="M1.4 5V1.4c3-1.6 6.2-1.6 9.2 0V5c-3-1.2-6.2-1.2-9.2 0Z" fill="#0E1A2B" /> : null}
    </g>
  );
}

function Boxes() {
  const places = [[10, 50], [38, 50], [66, 50], [24, 34], [52, 34], [38, 18]];
  return places.map(([x, y], i) => (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
      <path d="M0 8v14l14 7V15Z" fill={["#F0C48A", "#BAE6FD"][i % 2]} />
      <path d="M28 8v14l-14 7V15Z" fill={["#D9A05B", "#009FE3"][i % 2]} />
      <path d="M0 8 14 1l14 7-14 7Z" fill="#FFF8E6" />
    </g>
  ));
}

const FISH = 40;

/** Far too little of something. */
const TINY_ART: Readonly<Record<Goods, ReactNode>> = {
  fish: (
    <>
      <path d="M2 54 52 28l50 26-50 27Z" fill="#BFE9DE" />
      <ellipse cx="52" cy="54" rx="40" ry="19" fill="#62D3E8" />
      {Array.from({ length: FISH }, (_, i) => {
        // Spread evenly, each one turned a little further than the last
        const away = Math.sqrt((i + 0.5) / FISH);
        const x = (52 + 35 * away * Math.cos(i * 2.4)).toFixed(1);
        const y = (54 + 15 * away * Math.sin(i * 2.4)).toFixed(1);
        return <path key={i} d={`M${x} ${y}l2.6-1.3 1.8 1.3-1.8 1.3Zl-1.3-1v2Z`} fill="#F59E0B" stroke="none" />;
      })}
    </>
  ),
  asphalt: (
    <>
      <path d="M2 68 82 20l20 11-80 50Z" fill="#B8C6D6" />
      <path d="M16 71l10-6M34 60l10-6M66 41l10-6M84 30l6-3.6" stroke="#FFFFFF" strokeWidth="2.6" />
      <ellipse cx="55" cy="49" rx="6" ry="3.4" fill="#0E1A2B" />
      <Someone x={40} y={14} look={1} />
    </>
  ),
  rice: (
    <>
      <path d="M2 62 52 36l50 26-50 26Z" fill="#DCE5EE" />
      {[[10, 34], [26, 26], [66, 26], [82, 34]].map(([x, y], i) => (
        <Someone key={x} x={x} y={y} look={i} />
      ))}
      <path d="M47 60c-3 4-3 9 0 11h10c3-2 3-7 0-11Z" fill="#FFF8E6" />
      <path d="M48 60l4-4 4 4Z" fill="#F0C48A" />
    </>
  ),
  water: (
    <>
      <path d="M2 62 52 36l50 26-50 26Z" fill="#DCE5EE" />
      {[[14, 18], [30, 26], [46, 34], [62, 42]].map(([x, y], i) => (
        <Someone key={x} x={x} y={y} look={i} />
      ))}
      <path d="M80 64l2 12h10l2-12Z" fill="#009FE3" />
      <ellipse cx="87" cy="64" rx="7" ry="2.6" fill="#BAE6FD" />
    </>
  ),
};

const DESK_ART: Readonly<Record<Exclude<DeskPicture, "tiny">, ReactNode>> = {
  returned: (
    <>
      <path d="M4 62 50 39l46 23-46 23Z" fill="#DCE5EE" />
      <PaperShape />
      <path d="M86 34C82 14 58 10 46 26" fill="none" stroke="#009FE3" strokeWidth="4" />
      <path d="M44 14v14h14" fill="none" stroke="#009FE3" strokeWidth="4" />
    </>
  ),
  published: <MonitorShape />,
  "two-figures": (
    <>
      <g transform="translate(-20 -18)">
        <PaperShape />
      </g>
      <g transform="translate(24 16)">
        <PaperShape />
      </g>
      <path d="M62 24h26M62 34h26M82 14 68 44" fill="none" stroke="#F59E0B" strokeWidth="4.4" />
    </>
  ),
  short: (
    <>
      <path d="M2 62 52 36l50 26-50 26Z" fill="#DCE5EE" />
      {[[20, 30], [46, 40], [72, 30]].map(([x, y], i) => (
        <Someone key={x} x={x} y={y} look={i + 1} />
      ))}
    </>
  ),
  pile: <Boxes />,
  waiting: (
    <>
      <path d="M2 64 52 38l50 26-50 26Z" fill="#BFE9DE" />
      <path d="M24 66V28" strokeWidth="4" />
      <circle cx="24" cy="18" r="13" fill="#FFFFFF" />
      <path d="M24 10v8l6 4" fill="none" strokeWidth="2.4" />
      <Someone x={44} y={40} look={2} />
      <Someone x={64} y={36} look={3} />
    </>
  ),
};

type RepairPicture = RepairOutcome["picture"] | "arrived";

const REPAIR_ART: Readonly<Record<RepairPicture, ReactNode>> = {
  returned: DESK_ART.returned,
  short: DESK_ART.short,
  pile: DESK_ART.pile,
  parked: (
    <>
      <path d="M2 62 52 36l50 26-50 28Z" fill="#DCE5EE" />
      <TruckShape />
    </>
  ),
  arrived: <TruckShape loaded />,
};

const RECEIVER_ART: Readonly<Record<Receiver, ReactNode>> = {
  bappeda: <BuildingShape light="#8F83F2" dark="#4C3EC4" />,
  camat: (
    <>
      <BuildingShape light="#36B9A0" dark="#0F766E" />
      <path d="M52 38V4" strokeWidth="2" />
      <path d="M52 4h20v7H52Z" fill="#E5484D" />
      <path d="M52 11h20v7H52Z" fill="#FFFFFF" />
    </>
  ),
  yayasan: <TruckShape />,
  diskominfo: <MonitorShape />,
};

const SPOT_ART: Readonly<Record<Spot, ReactNode>> = {
  register: (
    <>
      <path d="M10 50v10l40 22V72Z" fill="#0073A8" />
      <path d="M50 72v10l44-24V48Z" fill="#FFFFFF" />
      <path d="M10 50 54 26l40 22-44 24Z" fill="#009FE3" />
      <path d="M36 47l18-10 16 9-18 10Z" fill="#FFF8E6" />
    </>
  ),
  sent: (
    <>
      <path d="M4 62 50 39l46 23-46 23Z" fill="#DCE5EE" />
      <PaperShape />
    </>
  ),
  portal: <MonitorShape />,
  template: <BuildingShape light="#FFC857" dark="#F59E0B" />,
};

const DESK_OF_THE_OFFICE = (
  <>
    <DeskShape />
    <g transform="translate(-6 -2)">
      <PaperShape />
    </g>
    <g transform="translate(62 24) scale(1.2)">
      <WheelchairShape />
    </g>
  </>
);
const DESK_OF_DISKOMINFO = (
  <>
    <DeskShape />
    <g transform="translate(12 -5) scale(.8)">
      <MonitorShape />
    </g>
  </>
);
const PHONE = (
  <>
    <path d="M14 58v7l28 14v-7Z" fill="#0073A8" />
    <path d="M90 48v7L42 79v-7Z" fill="#005A85" />
    <path d="M14 58 62 34l28 14-48 24Z" fill="#009FE3" />
    <path d="M24 57 61 38.5 80 48 43 67Z" fill="#EBF8FE" />
    <path d="M66 24c7 0 12 5 12 11M67 13c13 0 22 9 22 21" fill="none" stroke="#F59E0B" strokeWidth="4" />
  </>
);
const LETTER = (
  <>
    <path d="M14 16l6-3 76 38-6 3Z" fill="#FFC857" />
    <path d="M90 54l6-3v32l-6 3Z" fill="#F59E0B" />
    <path d="M14 16 90 54v32L14 48Z" fill="#FFF8E6" />
    <path d="M14 48 42 46M90 86 62 56" fill="none" />
    <path d="M14 16 52 57l38-3Z" fill="#FFFFFF" />
  </>
);

function Art({ children }: { readonly children: ReactNode }) {
  return (
    <svg className="l41-art" viewBox="0 0 104 94" aria-hidden="true">
      <g {...INK}>{children}</g>
    </svg>
  );
}

/** Someone who waits for a wheelchair: in it, or still on a stool. */
function Waiting({ look, served }: { readonly look: number; readonly served: boolean }) {
  const covered = look % 2 === 0;
  const shirt = served ? SHIRTS[look % SHIRTS.length] : "#B8C6D6";
  const cloth = served ? SHIRTS[(look + 2) % SHIRTS.length] : "#7B8CA0";
  return (
    <svg className="l41-person" viewBox="0 0 28 38" style={{ animationDelay: `${look * 40}ms` }} aria-hidden="true">
      <g {...INK}>
        {served ? <path d="M4.5 15v13h14l2.5 7h4" fill="none" strokeWidth="2.2" /> : <path d="M4 27h15v3H4ZM6 30v7M17 30v7" fill="#D9A05B" />}
        <path d="M6 27v-9a6 6 0 0 1 12 0v4h4v5Z" fill={shirt} />
        {covered ? <path d="M5.6 17c-1-10 2-15 6.4-15s7.4 5 6.4 15c-4 2.6-8.8 2.6-12.8 0Z" fill={cloth} /> : null}
        <circle cx="12" cy="9" r={covered ? 3.7 : 4.6} fill={SKINS[look % SKINS.length]} />
        {covered ? null : <path d="M7.2 9c-.6-9 10.2-9 9.6 0-1.6-1.2-2.6-2.6-3-3.6-1.6 1.6-4 2.6-6.6 3.6Z" fill={look % 4 === 1 ? "#4A3426" : "#DCE5EE"} />}
        {served ? <circle cx="11" cy="29" r="6.5" fill="#EBF8FE" /> : null}
      </g>
    </svg>
  );
}

/* ---------- Shared parts of the stage ---------- */

/** Where the learner sits and what is going on there; after sending, what happened. */
function Strip({
  art,
  title,
  wrong = false,
  children,
}: {
  readonly art: ReactNode;
  readonly title?: string;
  readonly wrong?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div className={`l41-strip ${wrong ? "l41-strip--wrong" : ""}`}>
      <Art>{art}</Art>
      <div aria-live="polite">
        {title ? <h2>{title}</h2> : null}
        <p>{children}</p>
      </div>
    </div>
  );
}

/** One figure for every place; `cell` replaces the figure of a single place. */
function PlaceTable({
  caption,
  figures,
  cell,
}: {
  readonly caption: string;
  readonly figures: readonly number[];
  readonly cell?: { readonly at: number; readonly content: ReactNode };
}) {
  return (
    <table className="l41-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {PLACES.map((place) => (
            <th key={place} scope="col">
              {place}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {figures.map((figure, i) => (
            <td key={PLACES[i]}>{cell?.at === i ? cell.content : writeNumber(figure)}</td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

function Choices<T extends string>({
  name,
  options,
  words,
  value,
  locked,
  framed = false,
  onChange,
}: {
  readonly name: string;
  readonly options: readonly T[];
  readonly words: Readonly<Record<T, string>>;
  readonly value: T | null;
  readonly locked: boolean;
  /** The place the result card is about */
  readonly framed?: boolean;
  readonly onChange: (value: T) => void;
}) {
  return (
    <div className={`l41-choices ${framed ? "l41-here" : ""}`} role="group" aria-label={name}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          disabled={locked}
          onClick={() => onChange(option)}
        >
          {words[option]}
        </button>
      ))}
    </div>
  );
}

/* ---------- Screen 1 ---------- */

function receiverAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l41-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-receiver]"), info);
}

/** Tap it and then a receiver, or drag it there. There is always another copy. */
function CopyPile({
  held,
  onTap,
  onHover,
  onDrop,
}: {
  readonly held: boolean;
  readonly onTap: () => void;
  readonly onHover: (receiver: number | null) => void;
  readonly onDrop: (receiver: number | null) => void;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className="l41-pile"
      aria-label="Pegang salinan tabel"
      aria-pressed={held}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(receiverAt(event, info))}
      onDragEnd={(event, info) => onDrop(receiverAt(event, info))}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      <Art>
        <PaperShape />
      </Art>
      <span>Salinan tabel</span>
    </motion.button>
  );
}

function ShareScene({
  round,
  to,
  phase,
  onChange,
}: {
  readonly round: number;
  readonly to: readonly Receiver[];
  readonly phase: SharePhase;
  readonly onChange: (to: readonly Receiver[]) => void;
}) {
  const [held, setHeld] = useState(false);
  const [over, setOver] = useState<number | null>(null);
  const current = shareCaseOf(round);
  const { figures, late, real } = current;
  const place = PLACES[late];
  const load = truckLoad(current, to);
  const asking = phase === "asking";

  const give = (receiver: Receiver) => {
    if (!to.includes(receiver)) onChange([...to, receiver]);
    setHeld(false);
  };
  /** Askers with a copy of their own, or with nothing at all, did not get the correction in time. */
  const behind = (receiver: Receiver) =>
    phase === "done" && receiver !== "diskominfo" && (to.includes(receiver) || !to.includes("diskominfo"));

  return (
    <>
      {asking ? (
        <Strip key="asking" art={DESK_OF_THE_OFFICE} title="Kamu di Dinas Sosial">
          Bappeda, camat, dan yayasan meminta tabelmu. Mereka juga bisa membuka portal Diskominfo.
        </Strip>
      ) : null}
      {phase === "late" ? (
        <Strip key="late" art={PHONE} title={`Besoknya, telepon dari ${place}`}>
          Ternyata yang butuh kursi roda {real} orang, bukan {figures[late]}. Tabelmu sudah kamu perbaiki.
        </Strip>
      ) : null}
      {phase === "done" ? (
        <div className="l41-arrival" aria-live="polite">
          <Art>{load === null ? REPAIR_ART.parked : <TruckShape loaded />}</Art>
          <div className="l41-crowd">
            {Array.from({ length: real }, (_, i) => (
              <Waiting key={i} look={i} served={i < (load ?? 0)} />
            ))}
          </div>
          <p>
            {load === null
              ? `Truk ke ${place} belum berangkat.`
              : `Truk sampai di ${place} dengan ${load} kursi roda untuk ${real} orang.`}
          </p>
        </div>
      ) : null}
      <div className="l41-own">
        <PlaceTable
          caption="Kebutuhan kursi roda (buah)"
          figures={figures}
          cell={
            asking
              ? undefined
              : {
                  at: late,
                  content: (
                    <>
                      <s>{figures[late]}</s> {real}
                    </>
                  ),
                }
          }
        />
        {asking ? (
          <CopyPile
            held={held}
            onTap={() => setHeld(!held)}
            onHover={setOver}
            onDrop={(receiver) => {
              if (receiver !== null) give(RECEIVERS[receiver]);
              setOver(null);
            }}
          />
        ) : null}
      </div>
      <div className={`l41-receivers ${held ? "l41-receivers--open" : ""}`}>
        {RECEIVERS.map((receiver, i) => {
          const has = to.includes(receiver);
          const name = RECEIVER_NAMES[receiver];
          const words = receiverWords(current, to, receiver, phase);
          const action = has ? `Ambil kembali salinan dari ${name}` : `Beri salinan ke ${name}`;
          return (
            <button
              key={receiver}
              type="button"
              data-receiver={i}
              className={`l41-receiver ${over === i ? "l41-receiver--over" : ""} ${behind(receiver) ? "l41-here" : ""}`}
              aria-label={`${asking ? action : name}. ${words}`}
              disabled={!asking}
              onClick={() => (has && !held ? onChange(to.filter((one) => one !== receiver)) : give(receiver))}
            >
              <span className="l41-receiver-art">
                <Art>{RECEIVER_ART[receiver]}</Art>
                {has ? (
                  <span className="l41-copy">
                    <Art>
                      <PaperShape />
                    </Art>
                  </span>
                ) : null}
              </span>
              <strong>{name}</strong>
              <span>{words}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ---------- Screen 2 ---------- */

function DeskRow({
  table,
  answer,
  onChange,
}: {
  readonly table: DeskTable;
  readonly answer: DeskAnswer;
  readonly onChange: (next: Partial<DeskAnswer>) => void;
}) {
  const { office, title, figures, at } = table;
  return (
    <div className="l41-desk-row" role="group" aria-label={`Tabel dari ${office}`}>
      <div>
        <h2>{office}</h2>
        <PlaceTable caption={table.kind === "unitless" ? title : `${title} (${table.unit})`} figures={figures} />
        {table.kind === "explained" ? <p className="l41-note">{table.note}</p> : null}
      </div>
      <div>
        <Choices
          name={`Tindakan untuk tabel ${office}`}
          options={DECISIONS}
          words={DECISION_WORDS}
          value={answer.decision}
          locked={false}
          onChange={(decision) => onChange({ decision })}
        />
        {answer.decision === "fix" ? (
          <div className="l41-fix">
            <p>
              {PLACES[at]} jadi
              <AmountInput
                name={`Angka baru untuk ${PLACES[at]}, tabel ${office}`}
                value={answer.figure}
                locked={false}
                onChange={(figure) => onChange({ figure })}
              />
              {table.kind === "unitless" ? null : table.unit}
            </p>
            {table.kind === "unitless" ? (
              <Choices
                name={`Satuan untuk tabel ${office}`}
                options={["small", "large"]}
                words={table}
                value={answer.unit}
                locked={false}
                onChange={(unit) => onChange({ unit })}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DeskScene({
  tables,
  answers,
  results,
  onChange,
}: {
  readonly tables: readonly DeskTable[];
  readonly answers: readonly DeskAnswer[];
  /** Null until everything has been sent. */
  readonly results: readonly DeskResult[] | null;
  readonly onChange: (answers: readonly DeskAnswer[]) => void;
}) {
  if (results) {
    return results.map(({ right, picture, label }, i) => {
      const table = tables[i];
      const art = picture === "tiny" ? table.kind === "unitless" && TINY_ART[table.goods] : DESK_ART[picture];
      return (
        <Strip key={table.office} art={art} wrong={!right}>
          {label}
        </Strip>
      );
    });
  }
  return (
    <>
      <Strip art={DESK_OF_DISKOMINFO} title="Sekarang kamu duduk di Diskominfo">
        Tiga kantor mengirim tabel baru. Yang kamu terbitkan langsung dipakai orang.
      </Strip>
      {tables.map((table, i) => (
        <DeskRow
          key={table.office}
          table={table}
          answer={answers[i]}
          onChange={(next) => onChange(answers.map((answer, j) => (j === i ? { ...answer, ...next } : answer)))}
        />
      ))}
    </>
  );
}

/* ---------- Screen 3 ---------- */

const REPAIR_WORDS: Readonly<Record<RepairPicture, string>> = {
  returned: "Tabelnya ada di mejamu lagi.",
  short: "Di halaman masih ada yang menunggu.",
  pile: "Kursi roda berderet sampai ke jalan.",
  parked: "Truknya masih di garasi.",
  arrived: "Semua membawa pulang satu kursi roda.",
};

/** Five strokes at a time, as one counts on paper. */
function Tally({ count }: { readonly count: number }) {
  return (
    <svg className="l41-tally" viewBox="0 0 128 22" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const x = 4 + Math.floor(i / 5) * 30 + (i % 5) * 5;
        return (
          <path
            key={i}
            d={i % 5 === 4 ? `M${x - 23} 16 ${x + 1} 6` : `M${x} 3v16`}
            stroke="#0073A8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function Drawer({ sheets }: { readonly sheets: readonly [number, number] }) {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState<0 | 1>(0);
  const behind = front === 0 ? 1 : 0;
  return (
    <div className="l41-drawer">
      <button type="button" className="l41-button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Tutup laci" : "Buka laci"}
      </button>
      {open ? (
        <div className="l41-sheets">
          <button type="button" className="l41-sheet-behind" onClick={() => setFront(behind)}>
            {SHEET_NAMES[behind]}
          </button>
          <div className="l41-sheet" aria-live="polite">
            <h2>{SHEET_NAMES[front]}</h2>
            <p>{REGISTER_RULE}</p>
            <p className="l41-sheet-count">
              <Tally count={sheets[front]} />
              <strong>{sheets[front]} orang</strong>
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RepairScene({
  current,
  repair,
  sent,
  outcome,
  onChange,
}: {
  readonly current: ReturnedCase;
  readonly repair: Repair;
  readonly sent: boolean;
  readonly outcome: RepairOutcome | null;
  readonly onChange: (next: Partial<Repair>) => void;
}) {
  const { figures, at, sheets } = current;
  const picture = outcome?.picture ?? "arrived";
  return (
    <>
      {sent ? (
        <Strip key={picture} art={REPAIR_ART[picture]} wrong={outcome !== null}>
          {REPAIR_WORDS[picture]}
        </Strip>
      ) : (
        <Strip key="returned" art={DESK_OF_THE_OFFICE} title="Kamu kembali di Dinas Sosial">
          Tabelmu dikembalikan dengan dua catatan. Buku catatanmu ada di laci.
        </Strip>
      )}
      <PlaceTable
        caption="Kebutuhan kursi roda (buah)"
        figures={figures}
        cell={{
          at,
          content: (
            <span className="l41-correction">
              <s>{figures[at]}</s>
              <AmountInput
                name={`Angka baru untuk ${PLACES[at]}`}
                value={repair.figure}
                locked={sent}
                framed={outcome?.part === "figure"}
                onChange={(figure) => onChange({ figure })}
              />
            </span>
          ),
        }}
      />
      <div className="l41-notes">
        <p>
          <strong>{figures[at]} ini benar?</strong> Diskominfo
        </p>
        <p>
          <strong>Siapa saja yang dihitung?</strong> BPS, lewat Diskominfo
        </p>
      </div>
      <Drawer sheets={sheets} />
      <div className="l41-question">
        <p>Yang dihitung di tabel ini</p>
        <Choices
          name="Yang dihitung di tabel ini"
          options={COUNTED}
          words={COUNTED_WORDS}
          value={repair.counted}
          locked={sent}
          framed={outcome?.part === "counted"}
          onChange={(counted) => onChange({ counted })}
        />
      </div>
      <div className="l41-question">
        <p>Kirim tabelnya ke</p>
        <Choices
          name="Kirim tabelnya ke"
          options={DESTINATIONS}
          words={DESTINATION_NAMES}
          value={repair.to}
          locked={sent}
          framed={outcome?.part === "to"}
          onChange={(to) => onChange({ to })}
        />
      </div>
    </>
  );
}

/* ---------- Screen 4 ---------- */

function ComplaintScene({
  complaints,
  view,
  fixers,
  onView,
  onChoose,
}: {
  readonly complaints: readonly Complaint[];
  readonly view: number;
  readonly fixers: readonly (Fixer | null)[];
  readonly onView: (view: number) => void;
  readonly onChoose: (fixer: Fixer) => void;
}) {
  const [opened, setOpened] = useState<readonly string[]>([]);
  const complaint = complaints[view];
  return (
    <>
      <div className="l41-tabs" role="group" aria-label="Pilih keluhan">
        {complaints.map(({ topic }, i) => {
          const fixer = fixers[i];
          return (
            <button key={topic.name} type="button" className="l41-tab" aria-pressed={i === view} onClick={() => onView(i)}>
              {topic.name}
              <span>{fixer ? `ke ${FIXER_NAMES[fixer]}` : "belum dipilih"}</span>
            </button>
          );
        })}
      </div>
      <Strip art={LETTER}>“{complaint.topic.letter(String(complaint.portal))}”</Strip>
      <div className="l41-spots">
        {SPOTS.map((spot) => {
          const key = `${view} ${spot}`;
          const open = opened.includes(key);
          const { figure, words } = spotWords(complaint, spot);
          return (
            <button
              key={key}
              type="button"
              className="l41-spot"
              aria-expanded={open}
              onClick={() => setOpened(open ? opened.filter((one) => one !== key) : [...opened, key])}
            >
              <strong>{SPOT_NAMES[spot]}</strong>
              {open ? (
                <>
                  {figure === undefined ? null : <b>{figure}</b>}
                  <span>{words}</span>
                </>
              ) : (
                <Art>{SPOT_ART[spot]}</Art>
              )}
            </button>
          );
        })}
      </div>
      <div className="l41-question">
        <p>Yang harus membetulkan</p>
        <Choices
          name="Yang harus membetulkan"
          options={FIXERS}
          words={FIXER_NAMES}
          value={fixers[view]}
          locked={false}
          onChange={onChoose}
        />
      </div>
    </>
  );
}

function Results({
  complaints,
  results,
}: {
  readonly complaints: readonly Complaint[];
  readonly results: readonly ComplaintResult[];
}) {
  return (
    <section className="ila-card" aria-label="Balasan suratmu">
      <ul className="l41-outcomes">
        {results.map(({ right, label, why, yours, real }, i) => (
          <li key={complaints[i].topic.name} className={right ? "l41-outcome--right" : "l41-outcome--wrong"}>
            <h2>{complaints[i].topic.name}</h2>
            <p>{label}</p>
            {yours ? (
              <dl>
                <dt>Suratmu ke</dt>
                <dd>{yours}</dd>
                <dt>Yang bisa membetulkan</dt>
                <dd>{real}</dd>
              </dl>
            ) : null}
            {why ? <p>{why}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** The table goes to Diskominfo and comes back the same way, also when BPS found something. */
function SummaryArt() {
  const offices = [
    { x: 12, name: "Kantormu", role: "Produsen Data", art: <BuildingShape light="#009FE3" dark="#0073A8" /> },
    { x: 168, name: "Diskominfo", role: "Walidata", art: <MonitorShape /> },
    { x: 324, name: "BPS", role: "Pembina Data", art: <BuildingShape light="#FFC857" dark="#F59E0B" /> },
  ];
  return (
    <svg
      className="l41-summary-art"
      viewBox="0 0 440 190"
      role="img"
      aria-label="Kantormu, Produsen Data, mengirim tabel ke Diskominfo, Walidata. Yang perlu diperbaiki kembali lewat jalan yang sama, juga yang datang dari BPS, Pembina Data."
    >
      <g {...INK}>
        {offices.map(({ x, name, art }) => (
          <g key={name} transform={`translate(${x} 24)`}>
            {art}
          </g>
        ))}
      </g>
      <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M126 60h34M151 51l9 9-9 9M282 60h34M307 51l9 9-9 9" stroke="#009FE3" />
        <path d="M160 88h-34M135 79l-9 9 9 9M316 88h-34M291 79l-9 9 9 9" stroke="#F59E0B" />
      </g>
      <g fill="#0E1A2B" textAnchor="middle">
        {offices.map(({ x, name, role }) => (
          <text key={name} x={x + 52} y="142" fontSize="17" fontWeight="700">
            {name}
            <tspan x={x + 52} dy="23" fontSize="16" fontWeight="500">
              {role}
            </tspan>
          </text>
        ))}
      </g>
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was chosen, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly to: readonly Receiver[];
  /** On screen 1 the table is sent twice; this is the second time. */
  readonly corrected: boolean;
  readonly answers: readonly DeskAnswer[];
  readonly repair: Repair;
  readonly fixers: readonly (Fixer | null)[];
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({
  round,
  to: [],
  corrected: false,
  answers: [EMPTY_ANSWER, EMPTY_ANSWER, EMPTY_ANSWER],
  repair: EMPTY_REPAIR,
  fixers: [null, null, null],
  sent: false,
});
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_41_TOTAL_STEPS }, () => newWork(0));

export function Langkah41({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-4-1", LESSON_41_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);
  /** Which complaint of screen 4 is open. */
  const [view, setView] = useState(0);

  const save = () => {
    completeLangkah(4, 1)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const { round, sent } = work;
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const changeAndLook = (next: Partial<Work>) => {
    change(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const nextRound = () => {
    setView(0);
    changeAndLook(newWork(round + 1));
  };
  const showView = (next: number) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setView(0);
    setWorks(works.map((one) => newWork(one.round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = () => changeAndLook({ sent: true });
  let screen: ReactNode = null;

  /** The result card and the button after sending, on the first three screens. */
  const judge = (outcome: Outcome | null, retryLabel: string, retry: () => void, right: IlaDockFeedback) => {
    if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = retryLabel;
      onPrimary = retry;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const current = shareCaseOf(round);
    const phase: SharePhase = !sent ? "asking" : work.corrected ? "done" : "late";
    instruction = {
      task: "Bagikan tabel kursi rodamu.",
      how: "Kamu di Dinas Sosial, dan tiga orang meminta tabelmu. Seret salinannya ke satu penerima atau lebih, atau ketuk penerimanya.",
    };
    if (phase === "asking") {
      primaryLabel = "Kirim tabelnya";
      primaryDisabled = work.to.length === 0;
    } else if (phase === "late") {
      primaryLabel = "Kirim perbaikannya";
      onPrimary = () => changeAndLook({ corrected: true });
    } else {
      hint = {
        explain: "Salinan yang sudah di tangan orang tidak ikut berubah saat tabelmu diperbaiki. Baca lagi tulisan di atas tabelmu: mereka punya cara lain untuk melihat angkanya.",
        ask: "Kalau besok angkanya berubah, siapa yang masih memegang angka lama?",
      };
      judge(shareOutcome(current, work.to), "Coba dengan angka baru", nextRound, {
        kind: "right",
        label: `Semua memakai angka ${current.real}.`,
        whyText:
          "Bappeda, camat, dan yayasan membuka portal waktu mereka perlu. Di sana tabelmu sudah yang baru.",
        term: {
          lead: "Kantor yang memeriksa dan menayangkan data semua kantor namanya",
          name: "Walidata",
          note: "Tiap daerah punya satu. Di sini Diskominfo.",
        },
      });
    }
    screen = (
      <section className="ila-card l41-stage" aria-label="Meja kerjamu di Dinas Sosial">
        <ShareScene round={round} to={work.to} phase={phase} onChange={(to) => change({ to })} />
      </section>
    );
  } else if (step === 1) {
    const tables = deskOf(round);
    const { answers } = work;
    const results = sent ? tables.map((table, i) => deskResult(table, answers[i])) : null;
    instruction = {
      task: "Periksa tiga tabel yang masuk.",
      how: "Sekarang kamu duduk di Diskominfo. Pilih satu tindakan untuk tiap tabel, lalu kirim ketiganya sekaligus.",
    };
    if (results) {
      hint = {
        explain: "Di meja ini kamu hanya punya tabelnya, bukan catatan kantor pengirimnya. Cek satuannya, dan baca tulisan di bawah tabelnya kalau ada.",
        ask: "Yang aneh di tabel ini sudah dijelaskan di situ, atau hanya pengirimnya yang tahu?",
      };
      judge(deskOutcome(results), "Terima tabel baru", nextRound, {
        kind: "right",
        label: "Dua tabel kembali, satu tayang.",
        whyText:
          "Catatannya ada di kantor pengirim, jadi mereka yang membetulkan. Angka yang aneh tetapi sudah dijelaskan boleh tayang.",
        term: {
          lead: "Melihat dulu apakah data dari kantor lain sudah sesuai namanya",
          name: "Pemeriksaan data",
          note: "Yang belum sesuai dikembalikan untuk diperbaiki.",
        },
      });
    } else {
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = !tables.every((table, i) => isDecided(table, answers[i]));
    }
    screen = (
      <section className="ila-card l41-stage" aria-label="Meja kerjamu di Diskominfo">
        <DeskScene tables={tables} answers={answers} results={results} onChange={(next) => change({ answers: next })} />
      </section>
    );
  } else if (step === 2) {
    const current = returnedCaseOf(round);
    const [first, second] = current.sheets;
    const outcome = sent ? repairOutcome(current, work.repair) : null;
    instruction = {
      task: "Bereskan tabel yang kembali.",
      how: "Kamu kembali di Dinas Sosial. Jawab kedua catatan di tabelmu, lalu pilih ke mana kamu mengirimnya.",
    };
    if (sent) {
      hint = outcome?.part === "to"
        ? {
          explain: "Tabel yang baru harus menggantikan yang lama. Kalau dikirim ke tempat lain, angka di portal tetap seperti semula.",
          ask: "Siapa yang menayangkan tabelmu di portal?",
        }
        : {
          explain: "Ketuk “Buka laci”, lalu ketuk juga lembar yang di belakang. Tulisan “Yang dicatat” di tiap lembar menjelaskan siapa yang masuk hitungan.",
          ask: "Kalau semua lembar dihitung, berapa orang yang tercatat?",
        };
      judge(outcome, "Perbaiki lagi", () => changeAndLook({ sent: false }), {
        kind: "right",
        label: `${first + second} orang pulang dengan kursi roda.`,
        whyText: `Di catatanmu ada ${first} dan ${second} orang. Diskominfo menayangkan tabel barumu dan meneruskan jawabanmu ke BPS.`,
        term: {
          lead: "Kantor yang menghasilkan dan memperbaiki datanya namanya",
          name: "Produsen Data",
          note: "Untuk tabel ini, Dinas Sosial.",
        },
      });
    } else {
      primaryLabel = "Kirim tabelnya";
      primaryDisabled = !canSendRepair(work.repair);
    }
    screen = (
      <section className="ila-card l41-stage" aria-label="Tabelmu yang dikembalikan">
        <RepairScene
          current={current}
          repair={work.repair}
          sent={sent}
          outcome={outcome}
          onChange={(next) => change({ repair: { ...work.repair, ...next } })}
        />
      </section>
    );
  } else {
    const complaints = complaintsOf(round);
    const { fixers } = work;
    if (!sent) {
      instruction = {
        task: "Selesaikan tiga keluhan.",
        how: "Tiga angka kantormu di portal diprotes. Lihat angkanya di empat tempat, lalu tentukan siapa yang harus membetulkan.",
      };
      if (view + 1 < complaints.length) {
        primaryLabel = "Keluhan berikutnya";
        onPrimary = () => showView(view + 1);
      } else {
        primaryLabel = "Kirim ketiganya";
        primaryDisabled = fixers.includes(null);
      }
      screen = (
        <section className="ila-card l41-stage" aria-label="Tiga keluhan">
          <ComplaintScene
            key={round}
            complaints={complaints}
            view={view}
            fixers={fixers}
            onView={showView}
            onChoose={(fixer) => change({ fixers: fixers.map((one, i) => (i === view ? fixer : one)) })}
          />
        </section>
      );
    } else {
      const results = complaints.flatMap((complaint, i) => {
        const chosen = fixers[i];
        return chosen ? [complaintResult(complaint, chosen)] : [];
      });
      const missed = complaintsMissed(results);
      if (missed) {
        hint = {
          explain: "Ketuk keempat tempatnya, lalu ikuti angkanya dari “Catatanmu” sampai “Portal”. Kalau angkanya sama semua, lihat apakah “Templat BPS” menjelaskan siapa yang dihitung.",
          ask: "Di mana angkanya mulai berubah, atau penjelasannya kurang jelas?",
        };
        feedback = { kind: "wrong", label: missed };
        primaryLabel = "Terima keluhan baru";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Ketiga keluhan beres.",
          whyText: "Kamu mencari di mana angkanya mulai berbeda. Di situ pula ia dibetulkan.",
          term: {
            lead: "BPS membina kantor lain dan menjelaskan arti kolom. Perannya disebut",
            name: "Pembina Data",
          },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <Results complaints={complaints} results={results} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="4.1"
      howToCount="Ketuk angka pertama, tandanya, lalu angka berikutnya. Ketuk kotak isian untuk menulis hasilnya."
      resultCard
      currentStep={step}
      totalSteps={LESSON_41_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini balasan untuk suratmu."}
      canGoBack={step > 0}
      onBack={() => (instruction && step === 3 && view > 0 ? showView(view - 1) : setStep(step - 1))}
      feedback={feedback}
      hint={hint}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Produsen Data dan Walidata"
          visual={<SummaryArt />}
          ruleText="Kirim datamu lewat Walidata. Kalau kembali, perbaiki dari catatanmu, lalu kirim lewat Walidata lagi."
          conceptNote={
            <>
              <strong>Data Prioritas</strong> diperiksa sekali lagi oleh BPS, dan temuannya sampai kepadamu lewat Diskominfo.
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
        screen
      )}
    </IlaShell>
  );
}
