"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
  type IlaMoments,
} from "@/components/langkah/ila/ila-shell";
import { Arrives, type Beat } from "@/components/langkah/ila/moments";
import { Person, personSrc, Scene, sceneSrc } from "@/components/langkah/ila/pictures";
import { lookOf, Mini, MiniRow, Named, Stamped, Teller, Thing } from "@/components/langkah/ila/story-parts";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { resolveMotionTransition } from "@/domain/learning/ila-motion";
import {
  COUNT_STORY,
  EMPTY_COUNTS,
  KECAMATAN,
  LESSON_02_TOTAL_STEPS,
  PILE_CHOICES,
  REQUESTS,
  TOOLS,
  TRAININGS,
  TRUCKS,
  answers,
  areTrucksReady,
  countHint,
  countProblem,
  deliver,
  destinationOf,
  fertilizerOf,
  isCountInputReady,
  parkTruck,
  pileUp,
  recapHint,
  recapRows,
  recapTitle,
  repairedWith,
  replyTo,
  reportsOf,
  requestAfter,
  requestStory,
  sendTruck,
  shortOf,
  stillWaiting,
  toolHint,
  toolStory,
  truckHint,
  truckStory,
  trucksRight,
  worstDelivery,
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
  type Truck,
} from "@/domain/learning/kelas-0-2";
import { CARD } from "./cards/card-0-2";
import "./langkah-0-2.css";

/* ---------- Pictures ---------- */

/** How full a truck is, in four layers of sacks; one sack already shows. */
const flatbed = (truck: Truck, loaded: number) => `flatbed-${truck}-${Math.ceil((loaded / truck) * 4)}`;

const TOOL_PICTURES: Readonly<Record<Tool, string>> = {
  Sekop: "shovel",
  Semen: "cement",
  "Kunci pintu air": "sluice-wheel",
};

/* ---------- What is told ---------- */

function ReportPaper({ report }: { readonly report: Report }) {
  const { use } = TOOLS.find((tool) => tool.repairs === report.damage)!;
  return (
    <div className="l02-report">
      <Mini kind="yellow" title="Laporan irigasi">
        <MiniRow name={report.reporter} />
        <MiniRow name={report.kecamatan} />
        <MiniRow name={use[0].toUpperCase() + use.slice(1)} />
      </Mini>
    </div>
  );
}

const COUNT_BEATS: readonly Beat[] = [
  {
    say: COUNT_STORY[0],
    scene: (named) => (
      <div className="l02-arrived">
        <Arrives on={named > 0} className="l02-report-stack">
          {reportsOf(0).slice(1).map((report) => (
            <span key={report.reporter} />
          ))}
          <ReportPaper report={reportsOf(0)[0]} />
        </Arrives>
        <Arrives on={named > 1}>
          <Thing className="l02-canal" name="blocked-canal" width={440} height={256} />
        </Arrives>
      </div>
    ),
  },
  {
    say: COUNT_STORY[1],
    scene: (named) => (
      <>
        <Arrives on={named > 0}>
          <Thing name="carpenters-truck" />
        </Arrives>
        <Arrives on={named > 1}>
          <Thing name="map-with-pin" />
        </Arrives>
      </>
    ),
  },
];

const toolBeats = (round: number): readonly Beat[] => [
  {
    say: toolStory(round),
    scene: (named) => (
      <div className="l02-packing">
        <Arrives on={named > 0}>
          <Thing name="carpenters-truck" />
        </Arrives>
        <Arrives on={named > 1} className="l02-trio">
          {TOOLS.map(({ name }) => (
            <Scene key={name} name={TOOL_PICTURES[name]} width={320} height={240} />
          ))}
        </Arrives>
      </div>
    ),
  },
];

/** The trucks are told last, so a new round starts and ends with them. */
const truckBeats = (round: number): readonly Beat[] =>
  truckStory(round).map((say, i, beats) => ({
    say,
    scene: (named) =>
      i === beats.length - 1 ? (
        <div className="l02-trio">
          {TRUCKS.map((truck, t) => (
            <Arrives key={truck} on={named > t}>
              <Scene name={flatbed(truck, 0)} width={360} height={240} />
              <strong>{truck} karung</strong>
            </Arrives>
          ))}
        </div>
      ) : (
        <>
          <Arrives on={named > 0}>
            <Mini kind="yellow" title="Permintaan pupuk">
              <MiniRow name={`${fertilizerOf(round).Sangir[0]} karung`} />
            </Mini>
          </Arrives>
          <Arrives on={named > 1}>
            <Thing name="fertilizer-sack" />
          </Arrives>
        </>
      ),
  }));

const requestBeats = (request: RecapRequest): readonly Beat[] => {
  const people = REQUESTS.indexOf(request) < 2 ? REQUESTS.slice(0, 2) : [request];
  return requestStory(request).map((say, i, beats) => ({
    say,
    scene: (named) =>
      i === beats.length - 1 ? (
        people.map(({ from, look }, p) => (
          <Arrives key={from} on={named > p}>
            <Named name={look}>{from}</Named>
          </Arrives>
        ))
      ) : (
        <Arrives on={named > 0}>
          <Thing name="clipboard" width={80} height={96} />
        </Arrives>
      ),
  }));
};

function RecapPaper({ recipe, title = recapTitle(recipe), kind }: {
  readonly recipe: Recipe;
  readonly title?: string;
  readonly kind?: "blue" | "yellow";
}) {
  return (
    <Mini kind={kind} title={title}>
      {recapRows(recipe.per).map((row) => (
        <MiniRow key={row.name} name={row.name} value={row[recipe.counted]} />
      ))}
    </Mini>
  );
}

function PilesPaper({ reports, by, kind }: {
  readonly reports: readonly Report[];
  readonly by: PileBy;
  readonly kind: "blue" | "yellow";
}) {
  return (
    <Mini kind={kind} title={`Per ${by}`}>
      {pileUp(reports, by).map((pile) => (
        <MiniRow key={pile.name} name={pile.name} value={pile.reports.length} />
      ))}
    </Mini>
  );
}

/* ---------- The work ---------- */

function CountScreen({ marked, input, onMark, onInput }: {
  readonly marked: readonly string[];
  readonly input: CountInput;
  readonly onMark: (reporter: string) => void;
  readonly onInput: (input: CountInput) => void;
}) {
  const change = (at: number, by: number) => onInput(input.map((count, i) => (i === at ? count + by : count)));
  return (
    <section className="l02-stage" aria-label="Laporan irigasi yang masuk">
      <div className="l02-three" role="group" aria-label="Laporan, ketuk yang sudah dihitung">
        {reportsOf(0).map(({ reporter, kecamatan }) => (
          <button
            key={reporter}
            type="button"
            className="l02-paper"
            aria-pressed={marked.includes(reporter)}
            onClick={() => onMark(reporter)}
          >
            <strong>{kecamatan}</strong>
            {reporter}
          </button>
        ))}
      </div>
      <div className="l02-three">
        {KECAMATAN.map((name, i) => (
          <div key={name} className="l02-count" role="group" aria-label={`Jumlah laporan ${name}`}>
            <strong>{name}</strong>
            <output>{input[i]}</output>
            <div>
              <button type="button" aria-label={`Kurangi ${name}`} disabled={input[i] === 0} onClick={() => change(i, -1)}>
                −
              </button>
              <button
                type="button"
                aria-label={`Tambah ${name}`}
                disabled={input[i] === reportsOf(0).length}
                onClick={() => change(i, 1)}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Choices<T extends string>({ label, options, chosen, onChoose }: {
  readonly label: string;
  readonly options: readonly { readonly id: T; readonly name: string }[];
  readonly chosen: T | null;
  readonly onChoose: (id: T) => void;
}) {
  const id = useId();
  return (
    <div className="l02-choices" role="radiogroup" aria-labelledby={id}>
      <span id={id}>{label}</span>
      <div>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={chosen === option.id}
            className="ila-choice-card l02-choice"
            onClick={() => onChoose(option.id)}
          >
            {option.name}
          </button>
        ))}
      </div>
    </div>
  );
}

const PILE_OPTIONS = PILE_CHOICES.map((id) => ({ id, name: id === "kecamatan" ? "Kecamatan" : "Kerusakan" }));

function ToolScreen({ reports, by, tool, onPile, onTool }: {
  readonly reports: readonly Report[];
  readonly by: PileBy;
  readonly tool: Tool | null;
  readonly onPile: (by: PileBy) => void;
  readonly onTool: (tool: Tool) => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const piles = pileUp(reports, by);
  return (
    <section className="l02-stage" aria-label="Laporan irigasi dan alat regu">
      <Choices label="Tumpuk laporannya per:" options={PILE_OPTIONS} chosen={by} onChoose={onPile} />
      <div className="l02-piles" role="group" aria-label="Laporan irigasi">
        {piles.map((pile, column) => (
          <p key={pile.name} className="l02-pile-name" style={{ gridColumn: column + 1 }}>
            {pile.name} <strong>{pile.reports.length}</strong>
          </p>
        ))}
        {piles.flatMap((pile, column) =>
          pile.reports.map((report, i) => (
            // The same paper moves to its other pile
            <motion.p
              key={report.reporter}
              layout="position"
              transition={resolveMotionTransition("springLayout", prefersReduced)}
              className="l02-strip"
              style={{ gridColumn: column + 1, gridRow: i + 2 }}
            >
              {by === "kecamatan" ? report.damage : report.kecamatan}
            </motion.p>
          ))
        )}
      </div>
      <div className="l02-three" role="radiogroup" aria-label="Alat yang dibawa regu">
        {TOOLS.map(({ name, use }) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={tool === name}
            aria-label={`${name}, untuk ${use}`}
            className="ila-choice-card l02-tool"
            onClick={() => onTool(name)}
          >
            <Scene className="l02-tool-art" name={TOOL_PICTURES[name]} width={320} height={240} />
            <strong>{name}</strong>
            <span>untuk {use}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function TruckScreen({
  fertilizer,
  destinations,
  held,
  onTruck,
  onPlace,
  onWarehouse,
  onLift,
  onDrop,
}: {
  readonly fertilizer: Fertilizer;
  readonly destinations: Destinations;
  readonly held: Truck | null;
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
  return (
    <section ref={yard} className="ila-card l02-yard" aria-label="Pengajuan pupuk dan tiga truk">
      {KECAMATAN.map((kecamatan, column) => {
        const slips = fertilizer[kecamatan];
        const truck = destinations[kecamatan];
        const state = truck ? `truk muatan ${truck} karung` : "belum ada truk";
        return (
          <button
            key={kecamatan}
            type="button"
            className={`l02-place ${held ? "l02-place--open" : ""} ${over === kecamatan ? "l02-place--over" : ""}`}
            style={{ gridColumn: column + 1 }}
            aria-label={`${kecamatan}, pengajuan ${slips.join(", ")} karung, ${state}`}
            aria-disabled={held === null}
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
        className={`l02-warehouse ${areTrucksReady(destinations) ? "l02-warehouse--empty" : ""} ${canReturn ? "l02-warehouse--open" : ""} ${canReturn && over === "gudang" ? "l02-warehouse--over" : ""}`}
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
        const state = destination ? `menuju ${destination}` : "di gudang";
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
            drag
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
              <Scene className="l02-truck-art" name={flatbed(truck, 0)} width={360} height={240} />
              <span className="l02-truck-size">muat {truck}</span>
            </span>
          </motion.button>
        );
      })}
    </section>
  );
}

const PER_OPTIONS: readonly { readonly id: Per; readonly name: string }[] = [
  { id: "kecamatan", name: "Kecamatan" },
  { id: "materi", name: "Materi" },
];
const COUNTED_OPTIONS: readonly { readonly id: Counted; readonly name: string }[] = [
  { id: "peserta", name: "Jumlah peserta" },
  { id: "pertemuan", name: "Jumlah pertemuan" },
];

function RequestScreen({ request, per, counted, onPer, onCounted }: {
  readonly request: RecapRequest;
  readonly per: Per | null;
  readonly counted: Counted | null;
  readonly onPer: (per: Per) => void;
  readonly onCounted: (counted: Counted) => void;
}) {
  const used = (column: Per | Counted) => (column === per || column === counted ? "l02-used" : "");
  return (
    <section className="l02-stage" aria-label="Permintaan rekap">
      <div className="l02-request">
        <Person name={request.look} />
        <p>
          <strong>{request.from}</strong>“{request.text}”
        </p>
      </div>
      <table className="l02-records">
        <thead>
          <tr>
            <th scope="col" className={used("kecamatan")}>Kecamatan</th>
            <th scope="col" className={used("materi")}>Materi</th>
            <th scope="col" className={used("peserta")}>Peserta</th>
          </tr>
        </thead>
        <tbody>
          {TRAININGS.map((training, i) => (
            <tr key={i}>
              <td className={used("kecamatan")}>{training.kecamatan}</td>
              <td className={used("materi")}>{training.materi}</td>
              <td className={used("peserta")}>{training.peserta}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Choices label="Kelompokkan per:" options={PER_OPTIONS} chosen={per} onChoose={onPer} />
      <Choices label="Yang dihitung:" options={COUNTED_OPTIONS} chosen={counted} onChoose={onCounted} />
      <dl className="l02-recap" aria-label="Rekapmu" aria-live="polite">
        {per && counted
          ? recapRows(per).map((row) => (
              <div key={row.name}>
                <dt>{row.name}</dt>
                <dd>{row[counted]}</dd>
              </div>
            ))
          : null}
      </dl>
    </section>
  );
}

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
  const [tool, setTool] = useState<Tool | null>(null);
  const [crewLeft, setCrewLeft] = useState(false);

  const [truckRound, setTruckRound] = useState(0);
  const [destinations, setDestinations] = useState<Destinations>({});
  const [held, setHeld] = useState<Truck | null>(null);
  const [trucksSent, setTrucksSent] = useState(false);

  const [request, setRequest] = useState(REQUESTS[0]);
  const [helped, setHelped] = useState<RecapRequest | null>(null);
  const [per, setPer] = useState<Per | null>(null);
  const [counted, setCounted] = useState<Counted | null>(null);
  const [recapSent, setRecapSent] = useState(false);

  usePicturesReady([
    ...["blocked-canal", "carpenters-truck", "map-with-pin", "fertilizer-sack", "clipboard"].map(sceneSrc),
    ...TRUCKS.map((truck) => sceneSrc(flatbed(truck, truck))),
    ...(["farmer", "resident", request.look] as const).map((look) => personSrc(look, "worried")),
    personSrc(request.look, "glad"),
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
    setTool(null);
    setCrewLeft(false);
  };

  const startTrucks = (round: number) => {
    setTruckRound(round);
    setDestinations({});
    setHeld(null);
    setTrucksSent(false);
  };

  const startRequest = (next: RecapRequest, done: RecapRequest | null) => {
    setRequest(next);
    setHelped(done);
    setPer(null);
    setCounted(null);
    setRecapSent(false);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setMarked([]);
    setCounts(EMPTY_COUNTS);
    setCountsSent(false);
    startTools(0);
    startTrucks(0);
    startRequest(REQUESTS[0], null);
    setIsCompleteView(false);
    clearStep();
  };

  let moments: IlaMoments;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => setStep(step + 1);
  let screen: ReactNode;
  const tell = (kind: "right" | "wrong", beat: Beat & { readonly title: string }) => {
    feedback = { kind, label: beat.title };
    return { beats: [beat], after: 0 };
  };

  if (step === 0) {
    const problem = countsSent ? countProblem(counts) : null;
    let result: IlaMoments["result"];
    if (!countsSent) {
      primaryLabel = "Kirim hitungan";
      primaryDisabled = !isCountInputReady(counts);
      onPrimary = () => setCountsSent(true);
    } else if (problem) {
      const { title: what, text, missed } = problem;
      hint = countHint(counts);
      result = tell("wrong", missed
        ? {
            title: what,
            say: `“${text}”`,
            spoken: true,
            scene: () => (
              <Teller name={lookOf(missed.reporter)} mood="worried">
                <ReportPaper report={missed} />
              </Teller>
            ),
          }
        : { title: what, say: text });
      primaryLabel = "Hitung lagi";
      onPrimary = () => setCountsSent(false);
    } else {
      result = tell("right", {
        title: "Regu berangkat ke Sangir!",
        say: "Tujuh laporan sekarang menjadi tiga angka. Ringkasan seperti ini disebut ^*rekap* atau *tabulasi.*",
        scene: (named) => (
          <Stamped on={named > 0} name="Rekap" below>
            <Mini title="Per kecamatan">
              {KECAMATAN.map((name, i) => (
                <MiniRow key={name} name={name} value={counts[i]} />
              ))}
            </Mini>
          </Stamped>
        ),
      });
    }
    moments = { opening: { id: "count", beats: COUNT_BEATS }, task: "Hitung laporan dari tiap kecamatan", result };
    screen = (
      <CountScreen
        marked={marked}
        input={counts}
        onMark={(reporter) =>
          setMarked(marked.includes(reporter) ? marked.filter((name) => name !== reporter) : [...marked, reporter])
        }
        onInput={setCounts}
      />
    );
  } else if (step === 1) {
    const reports = reportsOf(toolRound);
    let result: IlaMoments["result"];
    primaryLabel = "Berangkatkan regu";
    primaryDisabled = tool === null;
    onPrimary = () => setCrewLeft(true);
    if (crewLeft && tool) {
      const repaired = repairedWith(reports, tool).length;
      const waiting = stillWaiting(reports, tool);
      if (waiting) {
        hint = toolHint(reports, tool, pileBy);
        result = tell("wrong", {
          title: `${reports.length - repaired} warga masih menunggu.`,
          say: `“${waiting.says}”`,
          spoken: true,
          scene: () => (
            <Teller name={lookOf(waiting.report.reporter)} mood="worried">
              <Thing name={TOOL_PICTURES[tool]} />
            </Teller>
          ),
        });
        primaryLabel = "Terima laporan baru";
        onPrimary = () => startTools(toolRound + 1);
      } else {
        result = tell("right", {
          title: `${repaired} dari ${reports.length} laporan selesai!`,
          say: "Laporan yang sama bisa direkap ^per kecamatan atau ^per kerusakan. Pilih yang menjawab pertanyaanmu.",
          scene: (named) =>
            PILE_CHOICES.map((by, i) => (
              <Arrives key={by} on={named > i}>
                <PilesPaper reports={reports} by={by} kind={i === 0 ? "blue" : "yellow"} />
              </Arrives>
            )),
        });
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(2);
      }
    }
    moments = {
      opening: { id: `tools-${toolRound}`, beats: toolBeats(toolRound) },
      task: "Pilih alat yang menyelesaikan paling banyak laporan",
      result,
    };
    screen = <ToolScreen reports={reports} by={pileBy} tool={tool} onPile={setPileBy} onTool={setTool} />;
  } else if (step === 2) {
    const fertilizer = fertilizerOf(truckRound);
    const sendHeldTo = (kecamatan: Kecamatan) => {
      if (held === null) return;
      setDestinations(sendTruck(destinations, held, kecamatan));
      setHeld(null);
    };
    let result: IlaMoments["result"];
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
        const worst = worstDelivery(deliveries);
        const truck = destinations[worst.kecamatan]!;
        hint = truckHint(fertilizer, destinations);
        result = tell("wrong", {
          title: `${left} karung tertinggal di gudang.`,
          say: `“${shortOf(fertilizer, worst)}”`,
          spoken: true,
          scene: () => (
            <Teller name="farmer" mood="worried">
              <Thing name={flatbed(truck, worst.loaded)} width={360} />
            </Teller>
          ),
        });
        primaryLabel = "Coba pengiriman lain";
        onPrimary = () => startTrucks(truckRound + 1);
      } else {
        result = tell("right", {
          title: "Semua karung terangkut!",
          say: trucksRight(fertilizer),
          scene: () => (
            <Mini title="Permintaan pupuk">
              <table className="l02-totals">
                <thead>
                  <tr>
                    <td />
                    <th scope="col">Kertas</th>
                    <th scope="col">Karung</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map(({ kecamatan, asked }) => (
                    <tr key={kecamatan}>
                      <th scope="row">{kecamatan}</th>
                      <td>{fertilizer[kecamatan].length}</td>
                      <td>{asked}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Mini>
          ),
        });
        primaryLabel = "Lanjut";
        onPrimary = () => setStep(3);
      }
    }
    moments = {
      opening: { id: `trucks-${truckRound}`, beats: truckBeats(truckRound) },
      task: "Beri tiap kecamatan truk yang cukup",
      result,
    };
    screen = (
      <TruckScreen
        fertilizer={fertilizer}
        destinations={destinations}
        held={held}
        onTruck={(truck) => {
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
          if (held === null) return;
          setDestinations(parkTruck(destinations, held));
          setHeld(null);
        }}
      />
    );
  } else {
    const recipe = per && counted ? { per, counted } : null;
    let result: IlaMoments["result"];
    primaryLabel = "Kirim rekap";
    primaryDisabled = recipe === null;
    onPrimary = () => setRecapSent(true);
    if (recapSent && recipe) {
      const right = answers(request, recipe);
      const reply = {
        say: `“${replyTo(request, recipe)}”`,
        spoken: true,
        scene: () => (
          <Teller name={request.look} mood={right ? "glad" : "worried"}>
            <RecapPaper recipe={recipe} title={right ? undefined : "Rekapmu"} />
          </Teller>
        ),
      };
      if (!right) {
        hint = recapHint(request, recipe);
        result = tell("wrong", { title: `${request.from} belum terbantu.`, ...reply });
        primaryLabel = "Terima permintaan lain";
        onPrimary = () => startRequest(requestAfter(request, helped), helped);
      } else if (!helped) {
        result = tell("right", { title: `${request.from} terbantu!`, ...reply });
        primaryLabel = "Lanjut";
        onPrimary = () => startRequest(requestAfter(request, request), request);
      } else {
        result = tell("right", {
          title: "Keduanya terbantu!",
          say: "Catatannya sama, tetapi rekapnya berbeda, karena ^pertanyaannya ^berbeda.",
          scene: (named) =>
            [helped, request].map(({ from, needs }, i) => (
              <Arrives key={from} on={named > i}>
                <RecapPaper recipe={needs} kind={i === 0 ? "blue" : "yellow"} />
              </Arrives>
            )),
        });
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
    }
    moments = {
      opening: { id: REQUESTS.indexOf(request) < 2 ? "requests" : `request-${request.from}`, beats: requestBeats(request) },
      task: `Susun rekap untuk ${request.from.toLowerCase()}`,
      result,
    };
    screen = <RequestScreen request={request} per={per} counted={counted} onPer={setPer} onCounted={setCounted} />;
  }

  return (
    <IlaShell
      title={title}
      stepId="0.2"
      resultCard
      currentStep={step}
      totalSteps={LESSON_02_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      moments={moments}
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
