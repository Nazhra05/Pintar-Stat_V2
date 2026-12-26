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
import { Person, Scene, personSrc, sceneSrc } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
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
import { CARD } from "./cards/card-0-2";
import "./langkah-0-2.css";

/* ---------- Pictures ---------- */

/** How full a truck leaves, in four layers of sacks; one sack already shows. */
const flatbed = (truck: Truck, loaded: number) => `flatbed-${truck}-${Math.ceil((loaded / truck) * 4)}`;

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
          >
            <image href={sceneSrc("sack")} x={x - 1} y={y} width="17" height="13" />
          </g>
        );
      })}
    </svg>
  );
}

const TOOL_PICTURES: Readonly<Record<Tool, string>> = {
  Sekop: "shovel",
  Semen: "cement",
  "Kunci pintu air": "sluice-wheel",
};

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
            <Scene className="l02-tool-art" name={TOOL_PICTURES[name]} width={320} height={240} />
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
              <Scene
                className="l02-truck-art"
                name={flatbed(truck, sent && delivery ? delivery.loaded : 0)}
                width={360}
                height={240}
              />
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

function RequestScreen({
  request,
  trainings,
  per,
  counted,
  onPer,
  onCounted,
}: {
  readonly request: RecapRequest;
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
        <Person className="l02-person" name={request.look} />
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
              <div className="l02-outcome-from">
                <Person className="l02-person" name={request.look} mood={right ? "glad" : "worried"} />
                <p>
                  <strong>{request.from}:</strong> {request.text}
                </p>
              </div>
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

  usePicturesReady([
    sceneSrc("sack"),
    ...deliver(fertilizerOf(truckRound), destinations).flatMap(({ kecamatan, loaded }) => {
      const truck = destinations[kecamatan];
      return truck ? [sceneSrc(flatbed(truck, loaded))] : [];
    }),
    ...requests.flatMap(({ look }) => [personSrc(look, "glad"), personSrc(look, "worried")]),
  ]);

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
          card={CARD}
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
