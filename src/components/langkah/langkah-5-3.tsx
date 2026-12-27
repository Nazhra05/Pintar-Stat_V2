"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import { DatakuNotice } from "@/components/langkah/ila/dataku-notice";
import { useDataku } from "@/components/langkah/ila/dataku-provider";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
  type IlaInstructionText,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { BPS_STANDARDS, type BpsStandardName } from "@/domain/learning/bps-standards";
import { readNumber, writeNumber } from "@/domain/learning/calculator";
import type { StandarDataFields } from "@/domain/learning/dataku-store";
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
  fieldHint,
  fieldOutcome,
  fieldsOf,
  groupOf,
  harvestedArea,
  hasCase,
  headingLine,
  isMarked,
  machinesFor,
  needHint,
  needOf,
  needsOf,
  pairHint,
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
  type NeedId,
  type Outcome,
  type Pair,
  type ReportRow,
  type StandardPart,
  type Way,
} from "@/domain/learning/kelas-5-3";
import { CARD } from "./cards/card-5-3";
import "./langkah-5-3.css";

const CATALOGUE_URL = "https://ms-sds.apps.bps.go.id/sds";

/* ---------- The maize fields ---------- */

/** One hectare is a diamond of 52 by 26; the hectares of a field lie behind each other. */
const HALF = 26;

/** What lies on a hectare: a picture of 56 by 64 with the middle of the diamond at (28, 44). */
function Layer({ name, x, y, className }: { readonly name: string; readonly x: number; readonly y: number; readonly className?: string }) {
  return <image className={className} href={sceneSrc(name)} x={x - 28} y={y - 44} width="56" height="64" />;
}

function cropOf({ kind, corn }: Field, rotting: boolean): string {
  if (kind === "green" || kind === "ripe") return `maize-${kind}`;
  if (kind === "young") return "maize-young-crate";
  return `cobs-${rotting ? "rotting" : corn}`;
}

/** A field of one to three hectares, in a drawing of 120 by 92. */
function Plot({
  field,
  ground = "soil",
  fine = false,
  flag = null,
  machines = null,
}: {
  readonly field: Field;
  readonly ground?: Ground;
  /** Measured with small squares. */
  readonly fine?: boolean;
  /** Counted as one field. */
  readonly flag?: number | null;
  /** How many shellers stand here; null as long as nothing was sent. */
  readonly machines?: number | null;
}) {
  const { hectares, kind } = field;
  const start = { x: 34 + ((3 - hectares) * HALF) / 2, y: 44 + ((3 - hectares) * HALF) / 4 };
  const cells = Array.from({ length: hectares }, (_, i) => ({ x: start.x + i * HALF, y: start.y + (i * HALF) / 2 }));
  return (
    <>
      {cells.map(({ x, y }) => (
        <Layer key={x} name={`field-${ground}`} x={x} y={y} />
      ))}
      {fine ? cells.map(({ x, y }) => <Layer key={x} name="field-squares" x={x} y={y} />) : null}
      {cells.map(({ x, y }, i) => (
        <g key={x}>
          <Layer name={cropOf(field, machines !== null && i >= machines)} x={x} y={y} />
          {machines === null || i >= machines ? null : kind === "harvested" ? (
            <Layer name="corn-sheller" className="l53-machine l53-machine--works" x={x} y={y} />
          ) : (
            // A sheller without work is a place for a chicken
            <Layer name="corn-sheller-idle" className="l53-machine" x={x} y={y} />
          )}
        </g>
      ))}
      {flag === null ? null : (
        <>
          <Layer name="field-flag" x={start.x} y={start.y} />
          <text x={start.x + 11.7} y={start.y - 24} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0E1A2B">
            {flag}
          </text>
        </>
      )}
    </>
  );
}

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
                <Plot field={field} machines={placed?.inField[i] ?? null} />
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
          <Person name="farmer" mood="worried" />
          <Scene name="rotting-corn" width={224} height={168} />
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
        <Scene name="corn-sheller" width={168} height={192} />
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
        {query.trim() === "" ? "" : found.length === 0 ? `Tidak ada hasil untuk “${query.trim()}”. Coba kata lain.` : `${found.length} hasil`}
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

/** Who waits, and what is ordered for them: behind them or in front of them. */
interface WaitingPeople {
  readonly people: readonly PersonName[];
  readonly behind?: string;
  readonly front?: string;
}

/** A thing that waits, before and after its order came; `spare` is an order for which nothing waits. */
interface WaitingThing {
  readonly without: string;
  readonly served: string;
  readonly spare?: string;
}

const WAITING: Readonly<Record<NeedId, WaitingPeople | WaitingThing>> = {
  siswa: {
    people: ["girl-white-scarf", "boy-dark-hair", "girl-bun", "boy-peci", "girl-blue-scarf", "boy-brown-hair"],
    front: "school-desk",
  },
  pemandian: { people: ["resident", "driver", "grandmother", "analyst"], behind: "locker" },
  pencariKerja: {
    people: ["analyst", "announcer", "courier", "cleaner", "storekeeper", "resident"],
    behind: "training-chair",
    front: "training-chair-board",
  },
  stokJagung: { without: "corn-heap-chicken", served: "corn-sack", spare: "corn-sack-empty" },
  putusSekolah: { people: ["boy-side-parting", "girl-brown-bun", "pupil"], front: "school-bag" },
  izinUsaha: { without: "permit", served: "permit-framed" },
  menara: { without: "radio-tower", served: "radio-tower-lit" },
  donorDarah: { people: ["driver", "announcer", "head", "resident", "storekeeper"], front: "milk-carton" },
  rabies: { without: "dog", served: "dog-collar" },
  pedagang: { people: ["farmer", "cleaner", "grandmother", "driver", "resident", "storekeeper"], behind: "market-umbrella" },
};

function Item({ name }: { readonly name: string }) {
  return <Scene name={name} width={144} height={180} />;
}

/** Everybody who waits, everything that came: what is left over on either side can be seen. */
function DeliveryScene({ delivery: { need, came } }: { readonly delivery: Delivery }) {
  const { needed } = needOf(need);
  const waiting = WAITING[need];
  return (
    <div className="l53-spots" aria-hidden="true">
      {Array.from({ length: Math.max(needed, came) }, (_, i) => {
        const arrived = i < came;
        if (!("people" in waiting)) {
          const { without, served, spare = served } = waiting;
          return (
            <span key={i}>
              <Item name={i >= needed ? spare : arrived ? served : without} />
            </span>
          );
        }
        const { people, behind, front } = waiting;
        return (
          <span key={i}>
            {arrived && behind ? <Item name={behind} /> : null}
            {i < needed ? <Person className="l53-who" name={people[i]} mood={arrived ? "glad" : "worried"} /> : null}
            {arrived && front ? <Item name={front} /> : null}
          </span>
        );
      })}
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

const OFFICERS = [
  { name: "Wati", look: "clerk" },
  { name: "Dodi", look: "courier" },
] as const;

/** The groups of an officer in the order of the report, each with its colour. */
const GROUP_TONES = { purple: "#B3A8FA", yellow: "#FFD766", green: "#7ADFC8", pink: "#FFA8A0" } as const;
type GroupTone = keyof typeof GROUP_TONES;
type Ground = GroupTone | "soil" | "grey" | "blue";

const groupTone = (group: string, rows: readonly ReportRow[]) =>
  (Object.keys(GROUP_TONES) as GroupTone[])[rows.findIndex((row) => row.group === group)];

function groundOf(field: Field, way: Way, rows: readonly ReportRow[]): Ground {
  if (!isMarked(field, way)) return "grey";
  if (way.measures === "fields") return "soil";
  const group = groupOf(field, way);
  return group === null ? "blue" : groupTone(group, rows);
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
              ground={groundOf(field, way, rows)}
              fine={at >= 0 && !counted && way.unit === "metre"}
              flag={at >= 0 && counted ? at + 1 : null}
            />
          </g>
        );
      })}
    </svg>
  );
}

const LATER_PICTURES = [
  ...["cobs-rotting", "corn-sheller-idle", "rotting-corn"].map(sceneSrc),
  personSrc("farmer", "worried"),
  ...OFFICERS.flatMap(({ look }) => (["glad", "worried"] as const).map((mood) => personSrc(look, mood))),
  ...Object.values(WAITING).flatMap((waiting) => {
    if (!("people" in waiting)) return Object.values(waiting).map(sceneSrc);
    const { people, ...items } = waiting;
    return [
      ...Object.values(items).map(sceneSrc),
      ...people.flatMap((who) => [personSrc(who, "glad"), personSrc(who, "worried")]),
    ];
  }),
];

/** One officer: what they say, what they marked, and what they write down. */
function Officer({
  at,
  mood,
  says,
  fields,
  way,
}: {
  readonly at: number;
  readonly mood: Mood;
  readonly says: string | null;
  readonly fields: readonly Field[];
  readonly way: Way;
}) {
  const rows = reportOf(fields, way);
  const { name, look } = OFFICERS[at];
  return (
    <div className="l53-officer">
      <div className="l53-says">
        <Person name={look} mood={mood} />
        <p>
          <strong>{name}</strong>
          {says === null ? null : <span>“{says}”</span>}
        </p>
      </div>
      <Sketch fields={fields} way={way} rows={rows} />
      <ul className="l53-report" aria-label={`Laporan ${name}`}>
        {rows.map(({ group, amount }) => (
          <li key={group}>
            {group === null ? null : (
              <span>
                <i style={{ background: GROUP_TONES[groupTone(group, rows)] }} />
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
            key={OFFICERS[i].name}
            at={i}
            mood={agreed === null ? "usual" : same ? "glad" : "worried"}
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

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly amount: string;
  readonly answers: readonly (Answer | null)[];
  readonly parts: readonly (StandardPart | null)[];
  /** The pair of reports on the stage. */
  readonly shown: number;
  readonly sent: boolean;
}

const NOTHING = [null, null, null] as const;
const newWork = (round: number): Work => ({ round, amount: "", answers: NOTHING, parts: NOTHING, shown: 0, sent: false });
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
  const { dataku, updateDataku, unsaved, datakuSaved } = useDataku();
  const [view, setView] = useState<"search" | "fields" | "saved">("search");
  const [draft, setDraft] = useState<StandarDataFields | null>(null);
  const own = draft ?? dataku.standarData;

  usePicturesReady(LATER_PICTURES);

  const save = useCallback(() => {
    datakuSaved()
      .then(() => completeLangkah(5, 3))
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  }, [datakuSaved]);

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView, save]);

  const work = works[step];
  const { round, sent, answers, parts, shown } = work;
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

  let instruction: IlaInstructionText;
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
      onStage: "Kebun mana yang masuk “luas panen”? Cek kebunnya dan katalog BPS.",
      how: "Kamu di Dinas Pertanian. Ketuk kebunnya untuk melihat keadaannya.",
    };
    if (outcome) hint = fieldHint(fields, amount);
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
          key={`form-${round}`}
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
      onStage: "Cari arti di katalog yang menghitung hal yang sama dengan datamu.",
      how: "Coba juga kata lain. Petugasmu memakai arti yang kamu pilih.",
    };
    const at = deliveries.findIndex(({ trouble }) => trouble !== null);
    if (at >= 0) hint = needHint(needs[at], answers[at]!);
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
    const recounts = sent ? pairs.map((pair, i) => recount(pair, parts[i]!)) : [];
    const outcome = recountOutcome(pairs, recounts);
    const sheet = <StandardSheet name="luas panen" fields={BPS_STANDARDS["luas panen"]} uses={sent} />;
    instruction = {
      task: "Buat laporan kedua petugas sama.",
      onStage: "Bagian standar mana yang membuat hasil Wati dan Dodi berbeda?",
      how: "Baca ucapan mereka, lalu pilih satu bagian untuk tiap laporan.",
    };
    const at = recounts.findIndex(({ same }) => !same);
    if (at >= 0) hint = pairHint(pairs[at], recounts[at].agreed);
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
    const open = parts.findIndex((part, i) => i !== shown && part === null);
    if (!sent && open >= 0) {
      primaryLabel = "Laporan berikutnya";
      primaryDisabled = parts[shown] === null;
      onPrimary = () => {
        change({ shown: open });
        toTop();
      };
    }
    const pairCard = (i: number) => (
      <PairCard
        key={`${round} ${pairs[i].differsIn}`}
        pair={pairs[i]}
        part={parts[i]}
        sent={sent}
        number={i + 1}
        onChoose={(part) => change({ parts: replaceAt(parts, i, part) })}
      />
    );
    screen = sent ? (
      <>
        {pairs.map((_, i) => pairCard(i))}
        {sheet}
      </>
    ) : (
      <>
        <div className="l53-needs l53-reports" role="group" aria-label="Pilih laporan">
          {parts.map((part, i) => (
            <button key={i} type="button" aria-pressed={shown === i} onClick={() => change({ shown: i })}>
              <strong>Laporan {i + 1}</strong>
              <span>{part === null ? "belum dipilih" : partLabel(part)}</span>
            </button>
          ))}
        </div>
        {sheet}
        {pairCard(shown)}
      </>
    );
  } else {
    const started = PARTS.some(({ id }) => own[id].trim() !== "");
    instruction = {
      task: "Isi Standar Data untuk datamu.",
      ...(view === "search"
        ? {
            onStage: "Cari dulu, sudah adakah standar untuk datamu di katalog BPS?",
            how: "Ketuk hasilnya untuk membaca artinya, atau tulis sendiri.",
          }
        : {
            onStage: "Bisakah orang lain memahami datamu dari kelima bagian ini?",
            how: "Tulisan sendiri butuh satu kasus yang membingungkan.",
          }),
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
      const { label, why } = unsaved
        ? { label: "Isianmu belum tersimpan.", why: "Periksa koneksi internetmu, lalu tekan Lihat ringkasan. Aplikasi mencoba menyimpannya lagi." }
        : savedFeedback(dataku, own);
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
        <section className="ila-card l53-stage" aria-label="Standar Data">
          {step === 3 ? <DatakuNotice /> : null}
          {screen}
        </section>
      )}
    </IlaShell>
  );
}
