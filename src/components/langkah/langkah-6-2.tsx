"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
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
} from "@/components/langkah/ila/ila-shell";
import { Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { writeNumber } from "@/domain/learning/calculator";
import {
  EMPTY_METADATA_VARIABEL,
  getSectorMetadataPresets,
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
import { CARD } from "./cards/card-6-2";
import "./langkah-6-2.css";

/* ---------- Who stands at the door, each in a place of 52 by 62 ---------- */

const GUESTS: Readonly<Record<Exclude<GuestLook, "baby" | "house">, PersonName>> = {
  granny: "grandmother",
  grandpa: "grandfather",
  worker: "analyst",
  plaster: "resident",
  pupil: "pupil",
  schoolgirl: "girl-white-scarf",
};

function GuestPicture({ look, value, inside }: { readonly look: GuestLook; readonly value: number; readonly inside: boolean }) {
  if (look === "house") return <image href={sceneSrc(value > 0 ? "house-lit" : "house-unlit")} y="10" width="52" height="52" />;
  const mood = inside ? "glad" : "worried";
  return (
    <>
      <image href={look === "baby" ? sceneSrc(`baby-${mood}`) : personSrc(GUESTS[look], mood)} width="52" height="62.4" />
      {look === "plaster" ? <image href={sceneSrc("crutch")} x="38" y="20" width="16" height="42.7" /> : null}
    </>
  );
}

function Visitor({ arrival: { value, guest, inside } }: { readonly arrival: Arrival }) {
  const text = writeNumber(value);
  const width = Math.max(26, 10 + text.length * 8);
  return (
    <>
      {guest === null ? (
        // Somebody typed this by mistake: the form walks to the door by itself
        <image href={sceneSrc("walking-form")} x="1" y="4" width="50" height="58.3" />
      ) : (
        <GuestPicture look={guest.look} value={value} inside={inside} />
      )}
      <rect
        x={26 - width / 2}
        y="-15"
        width={width}
        height="18"
        rx="9"
        fill={guest ? "#FFFFFF" : "#FDE29B"}
        stroke="#0E1A2B"
        strokeWidth="1.2"
      />
      <text x="26" y="-1.4" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0E1A2B">
        {text}
      </text>
    </>
  );
}

/** What was ordered with an impossible figure, on a shelf of 108 wide; it stands on 0. */
function Treat({ look, amount }: { readonly look: TreatLook; readonly amount: number }) {
  const shown = Math.min(250, Math.max(0, Math.floor(amount)));
  if (look === "cake") {
    // Every candle is there, up to 250: a picture of fifty for each row, cut off after the last one
    const rows = Math.ceil(shown / 50);
    return (
      <>
        <image href={sceneSrc("sheet-cake")} y="-30" width="108" height="32" />
        {Array.from({ length: rows }, (_, row) => {
          const width = (Math.min(50, shown - row * 50) * 94) / 49 + 0.5;
          return (
            <svg key={row} x={6 + (row % 2)} y={-30 - (rows - 1 - row) * 1.6} width={width} height="10" viewBox={`0 0 ${width} 10`}>
              <image href={sceneSrc("candle-row")} width="96" height="10" />
            </svg>
          );
        })}
      </>
    );
  }
  if (look === "porridge") {
    const bowls = Math.min(shown, 60);
    return Array.from({ length: bowls }, (_, i) => (
      <image
        key={i}
        href={sceneSrc("porridge-bowl")}
        x={2 + (i % 10) * 10.4}
        y={-9 - Math.floor(i / 10) * 8.4}
        width="10.4"
        height="9.1"
      />
    ));
  }
  if (look === "television") {
    return (
      <>
        <image href={sceneSrc("television")} x="16" y="-66" width="76" height="66.5" />
        <text x="54" y="-23" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0E1A2B">
          {writeNumber(amount)}
        </text>
      </>
    );
  }
  if (look === "bill") return <image href={sceneSrc("long-bill")} x="26" y="-65" width="56" height="65.3" />;
  return (
    <>
      <image href={sceneSrc("calendar-page")} x="20" y="-64" width="68" height="64.4" />
      <text x="54" y="-17" textAnchor="middle" fontSize="23" fontWeight="700" fill="#0E1A2B">
        {writeNumber(amount)}
      </text>
    </>
  );
}

/* ---------- Screen 1: the gatekeeper ---------- */

const OUTSIDE = [4, 50, 96];
const INSIDE = [212, 258, 304];

function namesOf(arrivals: readonly Arrival[]): string {
  return arrivals.map(({ guest, value }) => guest?.name ?? writeNumber(value)).join(", ") || "tidak ada";
}

function GateScene({
  round,
  min,
  max,
  limits,
  mood,
}: {
  readonly round: number;
  readonly min: string;
  readonly max: string;
  /** Null while the door is closed. */
  readonly limits: Limits | null;
  /** Of the gatekeeper. */
  readonly mood: Mood;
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
      viewBox="0 0 360 270"
      role="img"
      aria-label={limits ? `Masuk: ${namesOf(inside)}. Tertahan di luar: ${namesOf(outside)}.` : "Penjaga berdiri di depan pintu yang tertutup."}
    >
      <image href={sceneSrc(limits ? "gate-open" : "gate-closed")} width="360" height="270" />
      <text x="180" y="66" textAnchor="middle" fontSize={Math.min(14.5, 200 / sign.length)} fontWeight="700" fill="#0E1A2B">
        {sign}
      </text>
      {slipped ? (
        <g className="l62-arrive" transform="translate(250 90)">
          <image href={sceneSrc("wall-shelf")} x="-2" y="-3" width="112" height="12" />
          <Treat look={gate.treat} amount={slipped.value} />
        </g>
      ) : null}
      {groups.map(({ at, who }) =>
        who.map((arrival, i) => (
          <g key={arrival.value} transform={`translate(${at[i % 3]} ${i < 3 ? 124 : 204})`}>
            <g className="l62-arrive" style={{ animationDelay: `${arrivals.indexOf(arrival) * 160}ms` }}>
              <Visitor arrival={arrival} />
            </g>
          </g>
        ))
      )}
      <image href={personSrc("gatekeeper", mood)} x="148" y="188" width="64" height="76.8" />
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

const COLUMN_PICTURES: Readonly<Record<ColumnId, string>> = {
  lahir: "calendar-days",
  datang: "calendar-days",
  ambil: "calendar-days",
  telepon: "mobile-phone",
  anak: "milk-box",
  kecamatan: "map-with-pin",
  kamar: "room-key",
  malam: "bed",
  tamu: "suitcase",
  beras: "rice-sack",
  kupon: "coupon",
  hadiah: "wrapped-gift",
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
          <span>
            <Scene name={COLUMN_PICTURES[id]} width={132} height={112} />
            {trouble ? <Scene name="question-mark" width={96} height={120} /> : null}
          </span>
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
    <svg className="l62-tari" viewBox="0 0 320 150" aria-hidden="true">
      {/* Tari behind her desk, with the card */}
      <image href={personSrc("clerk", calm ? "glad" : "worried")} x="106" y="0" width="108" height="129.6" />
      <image href={sceneSrc("long-desk")} y="86" width="320" height="64" />
      <image href={sceneSrc("note-card")} x="44" y="46" width="48" height="54" />
      <image href={sceneSrc("desktop-computer")} x="216" y="28" width="88" height="73.3" />
      {calm ? null : (
        <g className="l62-doubt">
          <image href={sceneSrc("question-mark")} x="194" y="2" width="28" height="35" />
          <image href={sceneSrc("question-mark")} x="92" y="10" width="20" height="25" />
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

/* ---------- The Langkah ---------- */

/** What only shows once something is sent. */
const LATER_PICTURES = [
  ...["gate-open", "baby-glad", "baby-worried", "walking-form", "crutch", "house-lit", "house-unlit"].map(sceneSrc),
  ...["wall-shelf", "sheet-cake", "candle-row", "porridge-bowl", "television", "long-bill", "calendar-page"].map(sceneSrc),
  ...[...Object.values(COLUMN_PICTURES), "question-mark", "long-desk", "note-card", "desktop-computer"].map(sceneSrc),
  ...[...Object.values(GUESTS), "gatekeeper" as const, "clerk" as const].flatMap((who) => [personSrc(who, "glad"), personSrc(who, "worried")]),
];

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
  const { dataku, updateDataku, datakuSaved } = useDataku();
  const [given, setGiven] = useState(false);
  const [draft, setDraft] = useState<MetadataVariabelFields | null>(null);
  const [personalData, setPersonalData] = useState<PersonalDataAnswer | null>(null);
  const [repair, setRepair] = useState<keyof MetadataVariabelFields | null>(null);
  const own = draft ?? dataku.metadataVariabel;

  usePicturesReady(LATER_PICTURES);

  const save = useCallback(() => {
    datakuSaved()
      .then(() => completeLangkah(6, 2))
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  }, [datakuSaved]);

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView, save]);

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
        <GateScene
          round={round}
          min={min}
          max={max}
          limits={sent ? limits : null}
          mood={!sent ? "usual" : outcome === null ? "glad" : "worried"}
        />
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
        updateDataku({ metadataVariabel: metadataToStore(dataku, own, personalData) });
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
        <section className="ila-card l62-stage" aria-label="Metadata Variabel">
          {step === 3 ? <DatakuNotice /> : null}
          {screen}
        </section>
      )}
    </IlaShell>
  );
}
