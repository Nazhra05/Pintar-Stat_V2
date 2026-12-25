"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { IlaNumberAnswer, type AnswerStatus } from "@/components/langkah/ila/ila-answer";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  COUNTED_NAMES,
  EMPTY_COUNTS,
  FIRST_REQUESTS,
  KECAMATAN,
  LESSON_02_TOTAL_STEPS,
  PER_NAMES,
  PILE_CHOICES,
  TOOLS,
  TRUCKS,
  answers,
  areTrucksReady,
  countProblem,
  deliver,
  destinationOf,
  fertilizerOf,
  isBestTool,
  isCountInputReady,
  missedRequests,
  nextRequests,
  outcomeOf,
  parkTruck,
  pileUp,
  recapRows,
  repairedWith,
  reportsOf,
  sendTruck,
  trainingsOf,
  type CountInput,
  type Counted,
  type Destinations,
  type Fertilizer,
  type Kecamatan,
  type Per,
  type PileBy,
  type RecapRequest,
  type Recipe,
  type Report,
  type Tool,
  type Training,
  type Truck,
} from "@/domain/learning/kelas-0-2";
import "./langkah-0-2.css";

/* ---------- Isometric drawing: x runs to the lower right, y to the lower left, z up ---------- */

function iso(x: number, y: number, z: number): string {
  return `${((x - y) * 0.866).toFixed(1)},${((x + y) * 0.5 - z).toFixed(1)}`;
}

function Box({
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

const SACK_FILL = ["#FFF1CC", "#FFC857", "#F59E0B"] as const;
const BED_LENGTH: Readonly<Record<Truck, number>> = { 10: 20, 20: 34, 40: 56 };

/** The length shows how much fits; `fill` (0 to 1) is how full it leaves. */
function TruckArt({ truck, fill }: { readonly truck: Truck; readonly fill: number }) {
  const bed = BED_LENGTH[truck];
  const start = (56 - bed) / 2;
  const wheels = [start + 6, start + bed + 8];
  return (
    <svg className="l02-truck-art" viewBox="-24 -28 90 80" aria-hidden="true">
      <g stroke="#0E1A2B" strokeWidth="1.3" strokeLinejoin="round">
        <Box at={[start, 0, 4]} size={[bed, 24, 7]} fill={["#DCE5EE", "#009FE3", "#0073A8"]} />
        {fill > 0 ? <Box at={[start + 2, 2, 11]} size={[bed - 4, 20, 3 + 15 * fill]} fill={SACK_FILL} /> : null}
        <Box at={[start + bed + 1, 0, 4]} size={[13, 24, 20]} fill={["#BAE6FD", "#009FE3", "#0073A8"]} />
        <polygon
          fill="#FFFFFF"
          points={[
            iso(start + bed + 14, 3, 21),
            iso(start + bed + 14, 21, 21),
            iso(start + bed + 14, 21, 13),
            iso(start + bed + 14, 3, 13),
          ].join(" ")}
        />
        {wheels.map((x) => {
          const [cx, cy] = iso(x, 24, 3).split(",");
          return (
            <g key={x}>
              <ellipse cx={cx} cy={cy} rx="4.6" ry="5.4" fill="#0E1A2B" />
              <ellipse cx={cx} cy={cy} rx="1.7" ry="2" fill="#FFFFFF" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

const SACKS_PER_ROW = 6;

/** Every sack that stayed in the warehouse, to be counted at a glance. */
function Sacks({ count }: { readonly count: number }) {
  const rows = Math.ceil(count / SACKS_PER_ROW);
  return (
    <svg
      className="l02-sacks"
      viewBox={`0 0 98 ${rows * 11 + 8}`}
      style={{ aspectRatio: `98 / ${rows * 11 + 8}` }}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => {
        const x = 2 + (i % SACKS_PER_ROW) * 16;
        const y = (rows - 1 - Math.floor(i / SACKS_PER_ROW)) * 11 + 1;
        return (
          <g
            key={i}
            className="l02-sack"
            style={{ "--l02-delay": `${i * 18}ms` } as CSSProperties}
            stroke="#0E1A2B"
            strokeWidth="1"
            strokeLinejoin="round"
          >
            <path d={`M${x} ${y + 7}l7-3.5 7 3.5-7 3.5Z`} fill="#FFF1CC" />
            <path d={`M${x} ${y + 7}l7 3.5v6l-7-3.5Z`} fill="#FFC857" />
            <path d={`M${x + 14} ${y + 7}l-7 3.5v6l7-3.5Z`} fill="#F59E0B" />
          </g>
        );
      })}
    </svg>
  );
}

function ToolArt({ tool }: { readonly tool: Tool }) {
  return (
    <svg className="l02-tool-art" viewBox="0 0 56 48" aria-hidden="true">
      <g stroke="#0E1A2B" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        {tool === "Sekop" ? (
          <>
            <path d="M43 5 25 25.5l3 2.6L46 7.7Z" fill="#FFC857" />
            <path d="M39.5 3.6 48 11" strokeWidth="4.4" />
            <path d="M39.5 3.6 48 11" stroke="#FFC857" strokeWidth="2" />
            <path d="m19 22 13 11.4-7.6 8.4C19 46 11.5 45 9 43c-2.4-2.2-3-9 1.4-13Z" fill="#BAE6FD" />
            <path d="M25.5 27.7 9 43c2.5 2 10 3 15.4-1.2L32 33.4Z" fill="#009FE3" />
          </>
        ) : null}
        {tool === "Semen" ? (
          <>
            <path d="M10 17 28 26v19L10 36Z" fill="#FFFFFF" />
            <path d="M46 17 28 26v19l18-9Z" fill="#DCE5EE" />
            <path d="M10 17 28 8l18 9-18 9Z" fill="#EEF3F8" />
            <path d="m10 24 18 9 18-9v6l-18 9-18-9Z" fill="#009FE3" />
            <path d="M28 33v6l18-9v-6Z" fill="#0073A8" />
            <path d="m19 12.5 18 9" />
          </>
        ) : null}
        {tool === "Kunci pintu air" ? (
          <>
            <path d="m10 34 18 9 18-9-18-9Z" fill="#DCE5EE" />
            <path d="M10 34v3l18 9v-3Z" fill="#FFFFFF" />
            <path d="M46 34v3l-18 9v-3Z" fill="#B8C6D6" />
            <path d="M25.5 15h5v20c-1.4 1-3.6 1-5 0Z" fill="#0073A8" />
            <ellipse cx="28" cy="13" rx="17" ry="8.5" fill="#FFC857" />
            <ellipse cx="28" cy="13" rx="11.5" ry="5.2" fill="#FFFFFF" />
            <path d="M17 11.5 39 14.5M34 8.5 22 17.5" stroke="#0E1A2B" strokeWidth="4" />
            <path d="M17 11.5 39 14.5M34 8.5 22 17.5" stroke="#FFC857" strokeWidth="1.8" />
            <ellipse cx="28" cy="13" rx="3.4" ry="2" fill="#F59E0B" />
          </>
        ) : null}
      </g>
    </svg>
  );
}

/* ---------- Screens 1 and 2: the reports, loose on the table or in piles ---------- */

type SlipLook = "plain" | "marked" | "done" | "waiting";

function Reports({
  reports,
  by,
  onTop = null,
  lines,
  lookOf,
  stateOf,
  onTap,
}: {
  readonly reports: readonly Report[];
  /** Null: loose on the table, not in piles yet */
  readonly by: PileBy | null;
  readonly onTop?: string | null;
  /** The damage is the third line of a slip */
  readonly lines: 2 | 3;
  readonly lookOf: (report: Report) => SlipLook;
  readonly stateOf: (report: Report) => string;
  readonly onTap?: (reporter: string) => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const piles = by ? pileUp(reports, by, onTop) : null;
  const columns = by === "pelapor" ? 4 : 3;
  // A pile shows one line of every slip below the top one, so its height is the number of reports
  const bandRows = piles ? Math.max(...piles.map((pile) => pile.reports.length)) + lines : 0;
  const placed = piles
    ? piles.flatMap((pile, p) =>
        pile.reports.map((report, i) => ({
          report,
          covered: i < pile.reports.length - 1,
          style: {
            gridColumn: (p % columns) + 1,
            gridRow: `${Math.floor(p / columns) * bandRows + 2 + i} / span ${lines}`,
            zIndex: i + 1,
          },
        }))
      )
    : reports.map((report) => ({ report, covered: false, style: { gridRow: `span ${lines}` } }));

  return (
    <div
      className={`l02-reports l02-reports--lines-${lines} ${piles ? "" : "l02-reports--loose"} ${columns === 4 ? "l02-reports--narrow" : ""}`}
      style={piles ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
      role="group"
      aria-label="Laporan irigasi"
    >
      {piles?.map((pile, p) => (
        <p
          key={pile.name}
          className="l02-pile-name"
          style={{ gridColumn: (p % columns) + 1, gridRow: Math.floor(p / columns) * bandRows + 1 }}
        >
          <span>{pile.name}</span> <strong>{pile.reports.length}</strong>
        </p>
      ))}
      {placed.map(({ report, covered, style }) => (
        <motion.button
          key={report.reporter}
          type="button"
          layout="position"
          transition={resolveMotionTransition("springLayout", prefersReduced)}
          className="l02-slip"
          style={style}
          aria-label={[
            `Laporan ${report.reporter}`,
            report.kecamatan,
            ...(lines === 3 ? [report.damage.toLowerCase()] : []),
            stateOf(report),
          ].join(", ")}
          aria-disabled={onTap === undefined}
          onClick={() => onTap?.(report.reporter)}
        >
          <span className={`l02-paper l02-paper--${lookOf(report)} ${covered ? "l02-paper--covered" : ""}`}>
            <span className="l02-paper-place">{report.kecamatan}</span>
            <span>{report.reporter}</span>
            {lines === 3 ? <strong>{report.damage}</strong> : null}
          </span>
        </motion.button>
      ))}
    </div>
  );
}

function CountScreen({
  marked,
  input,
  status,
  onMark,
  onInput,
}: {
  readonly marked: readonly string[];
  readonly input: CountInput;
  readonly status: AnswerStatus;
  readonly onMark: (reporter: string) => void;
  readonly onInput: (input: CountInput) => void;
}) {
  const solved = status === "right";
  return (
    <section className="ila-card l02-stage" aria-label="Laporan irigasi yang masuk">
      <Reports
        reports={reportsOf(0)}
        by={solved ? "kecamatan" : null}
        lines={2}
        lookOf={(report) => (!solved && marked.includes(report.reporter) ? "marked" : "plain")}
        stateOf={(report) =>
          solved ? "sudah ditumpuk" : marked.includes(report.reporter) ? "sudah ditandai" : "belum ditandai"
        }
        onTap={status === "idle" ? onMark : undefined}
      />
      <div className="l02-counts" role="group" aria-label="Jumlah laporan tiap kecamatan">
        {KECAMATAN.map((name, i) => (
          <IlaNumberAnswer
            key={name}
            id={`l02-count-${i}`}
            label={name}
            unit="laporan"
            value={input[i]}
            status={status}
            onChange={(value) => onInput(input.map((old, j) => (i === j ? value : old)))}
          />
        ))}
      </div>
    </section>
  );
}

function Choices<T extends string>({
  label,
  options,
  chosen,
  onChoose,
}: {
  readonly label: string;
  readonly options: readonly { readonly id: T; readonly name: string }[];
  readonly chosen: T | null;
  readonly onChoose: (id: T) => void;
}) {
  return (
    <div className="l02-choices" role="radiogroup" aria-label={label}>
      {options.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={chosen === id}
          className="ila-choice-card l02-choice"
          onClick={() => onChoose(id)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function ToolScreen({
  reports,
  by,
  onTop,
  tool,
  sent,
  onPile,
  onPull,
  onTool,
}: {
  readonly reports: readonly Report[];
  readonly by: PileBy;
  readonly onTop: string | null;
  readonly tool: Tool | null;
  readonly sent: boolean;
  readonly onPile: (by: PileBy) => void;
  readonly onPull: (reporter: string) => void;
  readonly onTool: (tool: Tool) => void;
}) {
  const repaired = sent && tool ? repairedWith(reports, tool) : [];
  return (
    <section className="ila-card l02-stage" aria-label="Laporan irigasi dan alat regu">
      <Choices
        label="Cara menumpuk laporan"
        options={PILE_CHOICES.map((id) => ({ id, name: `Per ${id}` }))}
        chosen={by}
        onChoose={onPile}
      />
      <Reports
        reports={reports}
        by={by}
        onTop={onTop}
        lines={3}
        lookOf={(report) => (!sent ? "plain" : repaired.includes(report) ? "done" : "waiting")}
        stateOf={(report) => (!sent ? "belum diperbaiki" : repaired.includes(report) ? "selesai" : "masih menunggu")}
        onTap={onPull}
      />
      <div className="l02-tools" role="radiogroup" aria-label="Alat yang dibawa regu">
        {TOOLS.map(({ name, use }) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={tool === name}
            aria-label={`${name}, untuk ${use}`}
            disabled={sent}
            className={`ila-choice-card l02-tool ${tool === name ? "ila-choice-card--selected" : ""}`}
            onClick={() => onTool(name)}
          >
            <ToolArt tool={name} />
            <span>{name}</span>
            <span className="l02-tool-use">untuk {use}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

function TruckScreen({
  fertilizer,
  destinations,
  held,
  sent,
  onTruck,
  onPlace,
  onWarehouse,
  onLift,
  onDrop,
}: {
  readonly fertilizer: Fertilizer;
  readonly destinations: Destinations;
  readonly held: Truck | null;
  readonly sent: boolean;
  readonly onTruck: (truck: Truck) => void;
  readonly onPlace: (kecamatan: Kecamatan) => void;
  readonly onWarehouse: () => void;
  readonly onLift: (truck: Truck) => void;
  /** Null beside the places and the warehouse: the truck returns to where it stood. */
  readonly onDrop: (truck: Truck, to: Kecamatan | "gudang" | null) => void;
}) {
  const yard = useRef<HTMLElement>(null);
  const dragged = useRef(false);
  const [over, setOver] = useState<Kecamatan | "gudang" | null>(null);
  const targetAt = (info: PanInfo) => {
    const at = dropTargetAt(yard.current?.querySelectorAll(".l02-place, .l02-warehouse"), info);
    return at === null ? null : (KECAMATAN[at] ?? "gudang");
  };
  const prefersReduced = Boolean(useReducedMotion());
  const canReturn = held !== null && destinationOf(destinations, held) !== undefined;
  const deliveries = deliver(fertilizer, destinations);
  return (
    <section ref={yard} className="ila-card l02-yard" aria-label="Pengajuan pupuk dan tiga truk">
      {deliveries.map(({ kecamatan, left }, column) => {
        const slips = fertilizer[kecamatan];
        const truck = destinations[kecamatan];
        const state = truck ? `truk muatan ${truck} karung` : "belum ada truk";
        return (
          <button
            key={kecamatan}
            type="button"
            className={`l02-place ${held ? "l02-place--open" : ""} ${over === kecamatan ? "l02-place--over" : ""} ${sent && left > 0 ? "l02-place--short" : ""}`}
            style={{ gridColumn: column + 1 }}
            aria-label={`${kecamatan}, pengajuan ${slips.join(", ")} karung, ${state}`}
            aria-disabled={sent || held === null}
            onClick={() => onPlace(kecamatan)}
          >
            <span className="l02-place-slips">
              {slips.map((sacks, i) => (
                <span key={i} className="l02-request-slip">
                  {sacks} karung
                </span>
              ))}
            </span>
            <span className="l02-place-name">{kecamatan}</span>
          </button>
        );
      })}

      <button
        type="button"
        className={`l02-warehouse ${canReturn ? "l02-warehouse--open" : ""} ${canReturn && over === "gudang" ? "l02-warehouse--over" : ""}`}
        aria-label={canReturn ? `Gudang, taruh kembali truk muatan ${held} karung` : "Gudang"}
        aria-disabled={!canReturn}
        onClick={onWarehouse}
      >
        {canReturn ? (
          <span style={{ gridColumn: TRUCKS.indexOf(held) + 1 }}>Taruh kembali di sini</span>
        ) : null}
      </button>

      {TRUCKS.map((truck, own) => {
        const destination = destinationOf(destinations, truck);
        const delivery = deliveries.find((d) => d.kecamatan === destination);
        const state = !destination
          ? "di gudang"
          : sent
            ? `membawa ${delivery?.loaded} karung ke ${destination}`
            : `menuju ${destination}`;
        return (
          <motion.button
            key={truck}
            type="button"
            layout="position"
            transition={resolveMotionTransition("springLayout", prefersReduced)}
            className="l02-truck"
            style={{
              gridColumn: (destination ? KECAMATAN.indexOf(destination) : own) + 1,
              gridRow: destination ? 1 : 2,
            }}
            aria-label={`Truk muatan ${truck} karung, ${held === truck ? "dipilih" : state}`}
            aria-disabled={sent}
            drag={!sent}
            dragSnapToOrigin
            dragMomentum={false}
            whileDrag={{ zIndex: 20 }}
            onPointerDown={() => {
              dragged.current = false;
            }}
            onDragStart={() => {
              dragged.current = true;
              onLift(truck);
            }}
            onDrag={(_: unknown, info: PanInfo) => setOver(targetAt(info))}
            onDragEnd={(_: unknown, info: PanInfo) => {
              setOver(null);
              onDrop(truck, targetAt(info));
            }}
            // The click that follows a drag is not a tap
            onClick={() => !dragged.current && onTruck(truck)}
          >
            <span className={`l02-truck-body ${held === truck ? "l02-truck-body--held" : ""}`}>
              <TruckArt truck={truck} fill={sent && delivery ? delivery.loaded / truck : 0} />
              <span className="l02-truck-size">muat {truck} karung</span>
            </span>
          </motion.button>
        );
      })}

      {sent
        ? deliveries.map(({ kecamatan, left }, column) => (
            <div key={kecamatan} className="l02-left" style={{ gridColumn: column + 1 }}>
              {left > 0 ? (
                <>
                  <Sacks count={left} />
                  <p>{left} karung tertinggal</p>
                </>
              ) : (
                <p>Terangkut semua</p>
              )}
            </div>
          ))
        : null}
    </section>
  );
}

/* ---------- Screen 4 ---------- */

const PER_OPTIONS = (Object.keys(PER_NAMES) as Per[]).map((id) => ({ id, name: PER_NAMES[id] }));
const COUNTED_OPTIONS = (Object.keys(COUNTED_NAMES) as Counted[]).map((id) => ({ id, name: COUNTED_NAMES[id] }));
const SHIRTS = ["#6758E8", "#FFC857", "#009FE3"];

function RequestScreen({
  request,
  shirt,
  trainings,
  per,
  counted,
  onPer,
  onCounted,
}: {
  readonly request: RecapRequest;
  readonly shirt: string;
  readonly trainings: readonly Training[];
  readonly per: Per | null;
  readonly counted: Counted | null;
  readonly onPer: (per: Per) => void;
  readonly onCounted: (counted: Counted) => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  return (
    <section className="ila-card l02-desk" aria-label="Permintaan rekap">
      <motion.div
        key={request.id}
        className="l02-request"
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={resolveMotionTransition("springLayout", prefersReduced)}
      >
        <svg viewBox="0 0 40 44" aria-hidden="true">
          <g stroke="#0E1A2B" strokeWidth="1.6">
            <circle cx="20" cy="12" r="9" fill="#FFFFFF" />
            <path d="M4 42c0-12 7-18 16-18s16 6 16 18Z" fill={shirt} />
          </g>
        </svg>
        <p>
          <strong>{request.from}:</strong> {request.text}
        </p>
      </motion.div>

      <div className="l02-records">
        <div className="ila-table-wrap">
          <table className="ila-table">
            <thead>
              <tr>
                <th scope="col">Kecamatan</th>
                <th scope="col">Materi</th>
                <th scope="col" className="ila-num-col">
                  Peserta
                </th>
              </tr>
            </thead>
            <tbody>
              {trainings.map((training, i) => (
                <tr key={i}>
                  <td>{training.kecamatan}</td>
                  <td>{training.materi}</td>
                  <td className="ila-num-col">{training.peserta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="ila-table-note">Satu baris adalah satu pertemuan.</p>
      </div>

      <div className="l02-compose">
        <Choices label="Dikelompokkan per apa" options={PER_OPTIONS} chosen={per} onChoose={onPer} />
        <Choices label="Apa yang dihitung" options={COUNTED_OPTIONS} chosen={counted} onChoose={onCounted} />
        <div className="l02-recap" aria-live="polite">
          {per ? (
            <dl key={`${per}-${counted}`}>
              {recapRows(trainings, per).map((row) => (
                <div key={row.name}>
                  <dt>{row.name}</dt>
                  <dd>{counted ? `${row[counted]} ${counted}` : ""}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>Rekapmu muncul di sini.</p>
          )}
        </div>
      </div>
    </section>
  );
}

/** A recap as a small paper: what is counted, per what, and the numbers. */
function RecapPaper({
  title,
  recipe,
  trainings,
  needed = false,
}: {
  readonly title: string;
  readonly recipe: Recipe;
  readonly trainings: readonly Training[];
  readonly needed?: boolean;
}) {
  return (
    <div className={`l02-recap-paper ${needed ? "l02-recap-paper--needed" : ""}`}>
      <h3>{title}</h3>
      <p>
        {COUNTED_NAMES[recipe.counted]} {PER_NAMES[recipe.per].toLowerCase()}
      </p>
      <dl>
        {recapRows(trainings, recipe.per).map((row) => (
          <div key={row.name}>
            <dt>{row.name}</dt>
            <dd>{row[recipe.counted]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Outcomes({
  requests,
  sent,
  trainings,
}: {
  readonly requests: readonly RecapRequest[];
  readonly sent: readonly Recipe[];
  readonly trainings: readonly Training[];
}) {
  return (
    <section className="ila-card" aria-label="Hasil dari rekapmu">
      <ul className="l02-outcomes">
        {requests.map((request, i) => {
          const right = answers(request, sent[i]);
          return (
            <li key={request.id} className={right ? "l02-outcome--right" : "l02-outcome--wrong"}>
              <p>
                <strong>{request.from}:</strong> {request.text}
              </p>
              <div className="l02-recap-papers">
                <RecapPaper title="Rekapmu" recipe={sent[i]} trainings={trainings} needed={right} />
                {right ? null : (
                  <RecapPaper title="Yang dibutuhkan" recipe={request.needs} trainings={trainings} needed />
                )}
              </div>
              <p>{outcomeOf(request, sent[i], trainings)}</p>
            </li>
          );
        })}
      </ul>
    </section>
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
      className="l02-summary-svg"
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

const AMOUNT_WORDS = ["", "Satu", "Dua", "Tiga"];

export function Langkah02({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-0-2", LESSON_02_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const [marked, setMarked] = useState<readonly string[]>([]);
  const [counts, setCounts] = useState<CountInput>(EMPTY_COUNTS);
  const [countsSent, setCountsSent] = useState(false);

  const [toolRound, setToolRound] = useState(0);
  const [pileBy, setPileBy] = useState<PileBy>("kecamatan");
  const [onTop, setOnTop] = useState<string | null>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [toolSent, setToolSent] = useState(false);

  const [truckRound, setTruckRound] = useState(0);
  const [destinations, setDestinations] = useState<Destinations>({});
  const [held, setHeld] = useState<Truck | null>(null);
  const [trucksSent, setTrucksSent] = useState(false);

  const [requestRound, setRequestRound] = useState(0);
  const [requests, setRequests] = useState(FIRST_REQUESTS);
  const [usedIds, setUsedIds] = useState<readonly string[]>([]);
  const [per, setPer] = useState<Per | null>(null);
  const [counted, setCounted] = useState<Counted | null>(null);
  const [sentRecipes, setSentRecipes] = useState<readonly Recipe[]>([]);

  const save = () => {
    completeLangkah(0, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const startTools = (round: number) => {
    setToolRound(round);
    setPileBy("kecamatan");
    setOnTop(null);
    setTool(null);
    setToolSent(false);
  };

  const startTrucks = (round: number) => {
    setTruckRound(round);
    setDestinations({});
    setHeld(null);
    setTrucksSent(false);
  };

  const startRequests = (round: number, next: readonly RecapRequest[], used: readonly string[]) => {
    setRequestRound(round);
    setRequests(next);
    setUsedIds(used);
    setPer(null);
    setCounted(null);
    setSentRecipes([]);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setMarked([]);
    setCounts(EMPTY_COUNTS);
    setCountsSent(false);
    startTools(0);
    startTrucks(0);
    startRequests(0, FIRST_REQUESTS, []);
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => setStep(step + 1);
  let screen: ReactNode = null;

  if (step === 0) {
    instruction = {
      task: "Regu perbaikan irigasi cuma satu. Kecamatan mana yang paling banyak melapor?",
      how: "Ketik jumlah laporan dari tiap kecamatan. Kertas yang sudah kamu hitung boleh diketuk supaya bertanda.",
    };
    const problem = countsSent ? countProblem(counts) : null;
    if (!countsSent) {
      primaryLabel = "Kirim hitungan";
      primaryDisabled = !isCountInputReady(counts);
      onPrimary = () => setCountsSent(true);
    } else if (problem) {
      hint = {
        explain: "Satu kertas adalah satu laporan. Hitung satu kecamatan sampai habis, baru pindah ke kecamatan berikutnya. Ketuk kertas yang sudah dihitung supaya tidak ada yang terlewat.",
        ask: "Kalau ketiga angkamu dijumlahkan, apakah sama dengan banyaknya kertas?",
      };
      feedback = { kind: "wrong", label: problem.label, whyText: problem.why };
      primaryLabel = "Hitung lagi";
      onPrimary = () => setCountsSent(false);
    } else {
      feedback = {
        kind: "right",
        label: "Regu berangkat ke Sangir.",
        whyText:
          "Tujuh catatan kini menjadi tiga angka. Kalau setahun masuk 360 laporan dari tiga kecamatan ini, barisnya tetap tiga.",
        term: { lead: "Tiga angka ini namanya", name: "Rekap (tabulasi)" },
      };
    }
    screen = (
      <CountScreen
        marked={marked}
        input={counts}
        status={!countsSent ? "idle" : problem ? "wrong" : "right"}
        onMark={(reporter) =>
          setMarked(marked.includes(reporter) ? marked.filter((name) => name !== reporter) : [...marked, reporter])
        }
        onInput={setCounts}
      />
    );
  } else if (step === 1) {
    const reports = reportsOf(toolRound);
    instruction = {
      task: "Mobil regu hanya muat satu jenis alat. Alat mana yang menyelesaikan paling banyak laporan?",
      how: "Besok regu mendatangi ketiga kecamatan. Laporannya boleh kamu tumpuk ulang sebelum memilih alat.",
    };
    primaryLabel = "Berangkatkan regu";
    primaryDisabled = tool === null;
    onPrimary = () => setToolSent(true);
    if (toolSent && tool) {
      const repaired = repairedWith(reports, tool).length;
      if (isBestTool(reports, tool)) {
        feedback = {
          kind: "right",
          label: `${tool} menyelesaikan ${repaired} dari ${reports.length} laporan.`,
          whyText: "Untuk memilih alat, yang dihitung adalah kerusakannya, bukan kecamatannya. Laporan yang sama bisa ditumpuk dengan cara lain.",
        };
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(2);
      } else {
        hint = {
          explain: "Satu alat hanya cocok untuk satu jenis kerusakan. Tumpukan per kecamatan menunjukkan dari mana laporannya, bukan apa yang rusak.",
          ask: "Ditumpuk per apa, supaya kelihatan alat mana yang paling dibutuhkan?",
        };
        feedback = {
          kind: "wrong",
          label: `${tool} hanya menyelesaikan ${repaired} dari ${reports.length} laporan.`,
          whyText: `${reports.length - repaired} warga masih menunggu, karena kerusakan di tempat mereka butuh alat lain.`,
        };
        primaryLabel = "Terima laporan baru";
        onPrimary = () => startTools(toolRound + 1);
      }
    }
    screen = (
      <ToolScreen
        reports={reports}
        by={pileBy}
        onTop={onTop}
        tool={tool}
        sent={toolSent}
        onPile={setPileBy}
        onPull={setOnTop}
        onTool={setTool}
      />
    );
  } else if (step === 2) {
    const fertilizer = fertilizerOf(truckRound);
    const sendHeldTo = (kecamatan: Kecamatan) => {
      if (trucksSent || held === null) return;
      setDestinations(sendTruck(destinations, held, kecamatan));
      setHeld(null);
    };
    instruction = {
      task: "Pupuk harus sampai di tiga kecamatan. Truk mana untuk kecamatan mana?",
      how: "Seret truk ke kecamatan tujuannya, atau ketuk truk lalu ketuk kecamatannya. Satu kertas adalah satu pengajuan petani.",
    };
    primaryLabel = "Berangkatkan truk";
    primaryDisabled = !areTrucksReady(destinations);
    onPrimary = () => {
      setHeld(null);
      setTrucksSent(true);
    };
    if (trucksSent) {
      const deliveries = deliver(fertilizer, destinations);
      const left = deliveries.reduce((total, delivery) => total + delivery.left, 0);
      if (left > 0) {
        const worst = deliveries.reduce((most, delivery) => (delivery.left > most.left ? delivery : most));
        hint = {
          explain: "Satu kertas bisa berisi dua karung, bisa juga belasan. Jadi kertas yang banyak belum tentu berarti karung yang banyak.",
          ask: "Berapa karung yang diminta tiap kecamatan, kalau semua kertasnya dijumlahkan?",
        };
        feedback = {
          kind: "wrong",
          label: `${left} karung tertinggal di gudang.`,
          whyText: `Petani di ${worst.kecamatan} meminta ${worst.asked} karung, tetapi truknya hanya memuat ${worst.loaded}. Sebagian dari mereka terlambat memupuk.`,
        };
        primaryLabel = "Coba pengiriman lain";
        onPrimary = () => startTrucks(truckRound + 1);
      } else {
        const tallest = KECAMATAN.reduce((a, b) => (fertilizer[b].length > fertilizer[a].length ? b : a));
        const largest = deliveries.reduce((most, delivery) => (delivery.asked > most.asked ? delivery : most));
        feedback = {
          kind: "right",
          label: "Semua karung terangkut.",
          whyText: `Lembar terbanyak dari ${tallest}, tetapi karung terbanyak untuk ${largest.kecamatan}. Kali ini isinya yang dijumlah, bukan lembarnya yang dihitung.`,
        };
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(3);
      }
    }
    screen = (
      <TruckScreen
        fertilizer={fertilizer}
        destinations={destinations}
        held={held}
        sent={trucksSent}
        onTruck={(truck) => {
          if (trucksSent) return;
          // A parked truck covers its place: with another truck in hand, a tap on it means that place
          const place = destinationOf(destinations, truck);
          if (held !== null && held !== truck && place) sendHeldTo(place);
          else setHeld(held === truck ? null : truck);
        }}
        onPlace={sendHeldTo}
        onLift={setHeld}
        onDrop={(truck, to) => {
          if (to === "gudang") setDestinations(parkTruck(destinations, truck));
          else if (to) setDestinations(sendTruck(destinations, truck, to));
          setHeld(null);
        }}
        onWarehouse={() => {
          if (trucksSent || held === null) return;
          setDestinations(parkTruck(destinations, held));
          setHeld(null);
        }}
      />
    );
  } else {
    const trainings = trainingsOf(requestRound);
    const current = requests[sentRecipes.length];
    if (current) {
      instruction = {
        task:
          requestRound === 0
            ? "Tiga pihak butuh rekap dari catatan pelatihan yang sama."
            : `${AMOUNT_WORDS[requests.length]} permintaan baru masuk, dengan catatan pelatihan yang baru.`,
        how: "Pilih dikelompokkan per apa dan apa yang dihitung. Akibatnya terlihat setelah semuanya dikirim.",
      };
      primaryLabel = "Kirim rekap";
      primaryDisabled = per === null || counted === null;
      onPrimary = () => {
        if (per === null || counted === null) return;
        setSentRecipes([...sentRecipes, { per, counted }]);
        setPer(null);
        setCounted(null);
      };
      screen = (
        <RequestScreen
          request={current}
          shirt={SHIRTS[sentRecipes.length]}
          trainings={trainings}
          per={per}
          counted={counted}
          onPer={setPer}
          onCounted={setCounted}
        />
      );
    } else {
      const missed = missedRequests(requests, sentRecipes);
      if (missed.length > 0) {
        hint = {
          explain: "Cari kata “tiap” di permintaannya. Kata sesudahnya menunjukkan rekapnya dikelompokkan per apa. Setelah itu, pikirkan apa yang harus dihitung.",
          ask: "Yang mereka butuhkan ada satu untuk setiap orang, atau satu untuk setiap pertemuan?",
        };
        feedback = { kind: "wrong", label: "Ada yang belum mendapat angka yang dibutuhkan." };
        primaryLabel = "Terima permintaan baru";
        onPrimary = () => {
          const used = [...usedIds, ...requests.map((request) => request.id)];
          startRequests(requestRound + 1, nextRequests(missed, used, Math.random), used);
        };
      } else {
        feedback = {
          kind: "right",
          label: "Semua permintaan terjawab.",
          whyText: "Catatannya sama, rekapnya berbeda, karena yang ditanyakan berbeda.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <Outcomes requests={requests} sent={sentRecipes} trainings={trainings} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="0.2"
      resultCard
      wide={step === 3 && instruction !== undefined && !isCompleteView}
      currentStep={step}
      totalSteps={LESSON_02_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan rekapmu."}
      canGoBack={step > 0}
      onBack={() => setStep(step - 1)}
      feedback={feedback}
      hint={hint}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Mengolah Data"
          visual={<SummaryIllustration />}
          ruleText="Mengolah data berarti mengubah banyak catatan menjadi rekap (tabulasi) yang menjawab pertanyaan."
          conceptNote={
            <>
              Sebelum merekap, tanyakan dua hal: <strong>dikelompokkan per apa</strong>, dan{" "}
              <strong>apa yang dihitung</strong>. Kadang lembarnya, kadang isinya.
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
