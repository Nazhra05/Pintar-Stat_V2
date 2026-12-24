"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { DeskCalculator } from "@/components/langkah/ila/desk-calculator";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
} from "@/components/langkah/ila/ila-shell";
import { CALCULATOR_OFF, pressKey, type Calculator } from "@/domain/learning/calculator";
import { calculatorResult, readNumber } from "@/domain/learning/kelas-1-2";
import {
  BOATS,
  CALLS,
  KECAMATAN,
  LESSON_14_TOTAL_STEPS,
  averageOf,
  boatsGoTo,
  cellWords,
  clockAt,
  handoverOf,
  handoverResults,
  handoverRight,
  kitchenOutcome,
  knownSoFar,
  measured,
  nightLooks,
  nightOf,
  nightOutcome,
  phoneAnswer,
  pumpCaseOf,
  pumpOutcome,
  recapTotal,
  shelterRecapOf,
  toldInBook,
  typeInCell,
  type Cell,
  type GaugedPlace,
  type Handover,
  type HandoverReport,
  type Kecamatan,
  type Night,
  type PlaceLook,
  type PumpOutcome,
  type ShelterRecap,
} from "@/domain/learning/kelas-1-4";
import "./langkah-1-4.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- Fields ---------- */

/** One cell of the board. Its name says whether it was never touched, emptied or filled. */
function BoardCell({
  place,
  cell,
  locked,
  onChange,
}: {
  readonly place: Kecamatan;
  readonly cell: Cell;
  readonly locked: boolean;
  readonly onChange: (cell: Cell) => void;
}) {
  return (
    <input
      aria-label={`Rumah terendam di ${place}, ${cellWords(cell)}`}
      className={`l14-input ${cell === null ? "l14-input--untouched" : ""}`}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={3}
      value={cell ?? ""}
      disabled={locked}
      onChange={(event) => onChange(typeInCell(event.target.value))}
    />
  );
}

/** A tap writes down what the calculator says and clears it; typing works as well. */
function AmountInput({
  name,
  value,
  locked,
  framed = false,
  calculator,
  onChange,
  onTaken,
}: {
  readonly name: string;
  readonly value: string;
  readonly locked: boolean;
  readonly framed?: boolean;
  readonly calculator: Calculator;
  readonly onChange: (value: string) => void;
  readonly onTaken: () => void;
}) {
  return (
    <input
      aria-label={name}
      className={`l14-input ${value === "" ? "l14-input--untouched" : ""} ${framed ? "l14-here" : ""}`}
      type="text"
      // The calculator is the keyboard here; the one of the phone would cover it
      inputMode="none"
      autoComplete="off"
      maxLength={6}
      value={value}
      disabled={locked}
      onClick={() => {
        const result = calculatorResult(calculator);
        if (result === null) return;
        onChange(result);
        onTaken();
      }}
      onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ""))}
    />
  );
}

function Board({
  rows,
  locked,
  onCell,
}: {
  readonly rows: readonly { readonly name: Kecamatan; readonly cell: Cell }[];
  readonly locked: boolean;
  readonly onCell: (row: number, cell: Cell) => void;
}) {
  return (
    <table className="l14-table l14-board">
      <caption>Papan: rumah terendam</caption>
      <tbody>
        {rows.map(({ name, cell }, row) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>
              <BoardCell place={name} cell={cell} locked={locked} onChange={(next) => onCell(row, next)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- What the boats find ---------- */

function Boat() {
  return (
    <g {...INK} strokeWidth="1.3">
      <path d="M-3-5c0-3 1-4.5 3-4.5s3 1.5 3 4.5v4h-6Z" fill="#6758E8" />
      <circle cx="0" cy="-12.5" r="3.2" fill="#FFFFFF" />
      <path d="M-15-3h30l-4 8h-21Z" fill="#FFC857" />
      <path d="M-13.5 0h27" fill="none" stroke="#B45309" />
    </g>
  );
}

const PLACE_WORDS: Readonly<Record<PlaceLook, string>> = {
  unknown: "gelap, belum terlihat",
  helped: "terendam, perahu sudah datang",
  short: "terendam, perahu datang tetapi tidak cukup untuk semua",
  waiting: "terendam, warga menunggu di atap",
  dry: "kering",
  "dry-visited": "kering, tetapi perahu datang",
};

/** A house on its own piece of land: dark until the boats have been out, then dry or in the water. */
function House({
  flooded,
  unknown = false,
  onRoof = false,
  boat = false,
}: {
  readonly flooded: boolean;
  readonly unknown?: boolean;
  readonly onRoof?: boolean;
  readonly boat?: boolean;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const land = unknown ? "#DCE5EE" : flooded ? "#BAE6FD" : "#BFE9DE";
  const pane = unknown ? "#7B8CA0" : "#FFC857";
  return (
    <svg viewBox="0 -10 80 80" aria-hidden="true">
      <g {...INK}>
        <path d="M3 42v7l37 19 37-19v-7L40 61Z" fill={unknown ? "#B8C6D6" : flooded ? "#009FE3" : "#5FBFA5"} />
        <path d="M3 42 40 23l37 19-37 19Z" fill={land} />
        <path d="M23 27 40 35.5V52L23 43.5Z" fill="#FFFFFF" />
        <path d="M57 27 40 35.5V52l17-8.5Z" fill={unknown ? "#B8C6D6" : "#DCE5EE"} />
        <path d="M28 33.5l6 3v6l-6-3Z" fill={pane} />
        <path d="M46 36.5l6-3v6l-6 3Z" fill={pane} />
        <path d="M18 27 40 11v27Z" fill={unknown ? "#7B8CA0" : "#009FE3"} />
        <path d="M62 27 40 11v27Z" fill={unknown ? "#4A5B70" : "#0073A8"} />
        {flooded ? (
          <>
            {/* The water stands halfway up the walls */}
            <path d="M14 42l9-3.5L40 47l17-8.5 9 3.5-26 13.5Z" fill="#BAE6FD" stroke="none" />
            <path d="M23 38.5 40 47l17-8.5" fill="none" />
            <path d="M31 53.5l5 2.5M50 51l5-2.5M66 42.5l4-1.5" stroke="#0073A8" />
          </>
        ) : null}
        {onRoof ? (
          <g className="l14-wave">
            <path d="M37 12c0-4 1-6 3-6s3 2 3 6Z" fill="#6758E8" />
            <circle cx="40" cy="2.5" r="3.4" fill="#FFFFFF" />
            <path d="M42.5 7.5 47 2" fill="none" />
          </g>
        ) : null}
      </g>
      {boat ? (
        <motion.g
          initial={prefersReduced ? { x: 21, y: 56 } : { x: -30, y: 34 }}
          animate={{ x: 21, y: 56 }}
          transition={{ duration: prefersReduced ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Boat />
        </motion.g>
      ) : null}
    </svg>
  );
}

function Places({ places }: { readonly places: readonly { readonly name: Kecamatan; readonly look: PlaceLook }[] }) {
  return (
    <ul className={`l14-places ${places.length > 5 ? "l14-places--all" : ""}`}>
      {places.map(({ name, look }) => (
        <li key={name} className={look === "waiting" || look === "short" ? "l14-place--waiting" : ""}>
          <House
            // The boat sets out when the look changes
            key={look}
            unknown={look === "unknown"}
            flooded={look === "helped" || look === "short" || look === "waiting"}
            onRoof={look === "waiting" || look === "short"}
            boat={look === "helped" || look === "short" || look === "dry-visited"}
          />
          <span>{name}</span>
          <span className="ila-sr-only">{PLACE_WORDS[look]}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Screen 1 ---------- */

function CrewSays({ children }: { readonly children: ReactNode }) {
  return (
    <div className="l14-crew" role="status">
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <g {...INK}>
          <path d="M6 42c0-10 6-15 16-15s16 5 16 15Z" fill="#F59E0B" />
          <circle cx="22" cy="18" r="9" fill="#FFFFFF" />
          <path d="M11 16c0-8 5-12 11-12s11 4 11 12Z" fill="#009FE3" />
          <path d="M9 16h26" />
        </g>
      </svg>
      <p>{children}</p>
    </div>
  );
}

function NightScreen({
  night,
  report,
  board,
  sent,
  onCell,
}: {
  readonly night: Night;
  /** The last report that came in; the one after all of them is the silence. */
  readonly report: number;
  readonly board: readonly Cell[];
  readonly sent: boolean;
  readonly onCell: (row: number, cell: Cell) => void;
}) {
  const looks = sent ? nightLooks(night, board) : null;
  const atPost = sent ? BOATS - boatsGoTo(board).length : BOATS;
  const quiet = report === night.arrivals.length;
  const full = board.every((cell) => cell !== null && cell !== "");
  return (
    <section className="ila-card l14-stage" aria-label="Malam banjir">
      <div className="l14-scene" aria-live="polite">
        <div className="l14-post">
          <span aria-hidden="true">
            {Array.from({ length: BOATS }, (_, i) => (
              <svg key={i} viewBox="-18 -18 36 26" className={i < atPost ? "" : "l14-boat--gone"}>
                <Boat />
              </svg>
            ))}
          </span>
          <p>
            {atPost === 0 ? "Semua perahu sudah berangkat." : `${atPost} perahu ${sent ? "tinggal" : "siap"} di pos.`}
          </p>
        </div>
        <Places places={night.places.map(({ name }, row) => ({ name, look: looks?.[row] ?? "unknown" }))} />
      </div>
      <div className="l14-desk">
        <div className="l14-radio">
          <h2>Kabar di radio</h2>
          <ol aria-live="polite">
            {night.arrivals.slice(0, report + 1).map((row, i) => {
              const { name, houses } = night.places[row];
              return (
                <li key={name}>
                  <time>{clockAt(i)}</time>
                  <span>
                    <strong>{name}:</strong> {houses === 0 ? "tidak ada rumah yang terendam" : `${houses} rumah terendam`}
                  </span>
                </li>
              );
            })}
            {quiet ? (
              <li>
                <time>{clockAt(report)}</time>
                <span>Radio sepi. Tidak ada kabar lagi.</span>
              </li>
            ) : null}
          </ol>
          {quiet && !sent ? (
            <CrewSays>
              {full ? "Kami siap berangkat." : "Papannya masih ada yang kosong, sudah bisa berangkat?"}
            </CrewSays>
          ) : null}
        </div>
        <Board
          rows={night.places.map(({ name }, row) => ({ name, cell: board[row] }))}
          locked={sent}
          onCell={onCell}
        />
      </div>
    </section>
  );
}

/* ---------- Screens 2 and 3: what is asked and what came of it ---------- */

function Strip({
  art,
  wrong,
  children,
}: {
  readonly art: ReactNode;
  readonly wrong: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div className={`l14-strip ${wrong ? "l14-strip--wrong" : ""}`} aria-live="polite">
      <span>{art}</span>
      <p>{children}</p>
    </div>
  );
}

/* ---------- Screen 2 ---------- */

type KitchenLook = "planned" | "short" | "asking" | "enough";

function Kitchen({ look }: { readonly look: KitchenLook }) {
  return (
    <svg viewBox="0 0 96 78" aria-hidden="true">
      <g {...INK}>
        <path d="M6 58 48 40l42 18-42 18Z" fill="#DCE5EE" />
        <path d="M22 30v24c0 6 9 10 20 10s20-4 20-10V30Z" fill="#009FE3" />
        <path d="M50 38.5v24.5c7-1.5 12-5 12-9V30c0 4-5 7-12 8.5Z" fill="#0073A8" />
        <ellipse cx="42" cy="30" rx="20" ry="9" fill="#FFFFFF" />
        <ellipse cx="42" cy="30.5" rx="15" ry="6" fill={look === "short" ? "#7B8CA0" : "#FFF8E6"} />
        <path d="M22 38h-5v6h5M62 38h5v6h-5" fill="none" />
        {look === "enough" ? (
          <>
            <path className="l14-steam" d="M35 19c-3-4 3-6 0-11M43 17c-3-4 3-6 0-11M51 19c-3-4 3-6 0-11" fill="none" stroke="#7B8CA0" />
            <path d="M66 60l9-4 9 4v7l-9 4-9-4Z" fill="#FFC857" />
            <path d="M66 60l9 4 9-4M75 64v7" fill="none" />
          </>
        ) : null}
        {look === "short" ? (
          <>
            <ellipse cx="77" cy="57" rx="10" ry="4.5" fill="#FFFFFF" />
            <ellipse cx="77" cy="57" rx="5.5" ry="2.2" fill="#EEF3F8" />
            <ellipse cx="62" cy="69" rx="10" ry="4.5" fill="#FFFFFF" />
            <ellipse cx="62" cy="69" rx="5.5" ry="2.2" fill="#EEF3F8" />
          </>
        ) : null}
        {look === "asking" ? (
          <>
            <path d="M62 3h28v22H76l-7 7v-7h-7Z" fill="#FFFFFF" />
            <path d="M72.5 10.5c.5-5 8-4.5 7.5 0-.3 2.5-3.5 2.5-3.5 5" fill="none" strokeWidth="2.2" />
            <circle cx="76.5" cy="20" r=".8" fill="#0E1A2B" />
          </>
        ) : null}
      </g>
    </svg>
  );
}

/** All kecamatan, for who asks. With phones on the screen where somebody can still be called. */
function KecamatanBook({
  label,
  calls,
  phone,
}: {
  readonly label: string;
  readonly calls?: readonly Kecamatan[];
  readonly phone?: { readonly off: boolean; readonly answer: (name: Kecamatan) => string; readonly onCall: (name: Kecamatan) => void };
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="l14-book">
      <button type="button" className="l14-book-cover" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 34 34" aria-hidden="true">
          <g {...INK}>
            <path d="M5 8 20 3l10 5v18l-15 5-10-5Z" fill="#0073A8" />
            <path d="M5 8l10 5v18L5 26Z" fill="#005A85" />
            <path d="M5 8 20 3l10 5-15 5Z" fill="#BAE6FD" />
          </g>
        </svg>
        {label}
      </button>
      {open ? (
        <ul className={phone ? "" : "l14-book-names"}>
          {KECAMATAN.map((name) => {
            const called = calls?.includes(name) ?? false;
            return (
              <li key={name}>
                <span>
                  {name}
                  {called ? (
                    <strong className="l14-said" role="status">
                      {phone?.answer(name)}
                    </strong>
                  ) : null}
                </span>
                {phone ? (
                  <button
                    type="button"
                    className="l14-phone"
                    aria-label={`Telepon ${name}${called ? ", sudah ditelepon" : ""}`}
                    aria-disabled={called || phone.off}
                    onClick={() => !called && !phone.off && phone.onCall(name)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M7.2 3.5 9.8 8 7.9 10c1.2 2.7 3.4 4.9 6.1 6.1l2-1.9 4.5 2.6c-.3 2.3-2 3.9-4.2 3.7C9.5 19.9 4.1 14.5 3.5 7.7 3.3 5.5 4.9 3.8 7.2 3.5Z"
                        fill="#FFFFFF"
                        {...INK}
                      />
                    </svg>
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

const KITCHEN_WORDS: Readonly<Record<KitchenLook, string>> = {
  planned: "Dapur umum menunggu angkamu sebelum mulai memasak.",
  short: "Pagi hari, sebagian piring masih kosong.",
  asking: "Dapur belum bisa mulai memasak.",
  enough: "Sarapannya sudah dimasak dan dibagikan.",
};

function KitchenScreen({
  recap,
  calls,
  look,
  fields,
  tools,
  onCall,
}: {
  readonly recap: ShelterRecap;
  readonly calls: readonly Kecamatan[];
  readonly look: KitchenLook;
  readonly fields: ReactNode;
  readonly tools: ReactNode;
  readonly onCall: (name: Kecamatan) => void;
}) {
  const left = CALLS - calls.length;
  return (
    <section className="ila-card l14-stage" aria-label="Sarapan pengungsi">
      <Strip art={<Kitchen look={look} />} wrong={look === "short" || look === "asking"}>
        {KITCHEN_WORDS[look]}
      </Strip>
      <div className="l14-desk">
        <div className="l14-column">
          <table className="l14-table l14-recap">
            <caption>Rekap pengungsi malam ini</caption>
            <tbody>
              {recap.rows.map(({ name, people }) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{people}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td>{recapTotal(recap)}</td>
              </tr>
            </tfoot>
          </table>
          <KecamatanBook
            label="Buku telepon kecamatan"
            calls={calls}
            phone={{
              off: left === 0 || look !== "planned",
              answer: (name) => phoneAnswer(recap, name),
              onCall,
            }}
          />
          <p className="l14-calls" role="status">
            {left === 0 ? "Waktu untuk menelepon sudah habis." : `Masih sempat menelepon ${left} kali.`}
          </p>
        </div>
        <div className="l14-column">
          {fields}
          {tools}
        </div>
      </div>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

function Pump({ working }: { readonly working: boolean }) {
  return (
    <svg viewBox="0 0 96 78" aria-hidden="true">
      <g {...INK}>
        <path d="M4 56 40 40l36 16-36 16Z" fill={working ? "#BFE9DE" : "#DCE5EE"} />
        <path d="M18 34 38 43v19L18 53Z" fill="#FFC857" />
        <path d="M58 34 38 43v19l20-9Z" fill="#F59E0B" />
        <path d="M18 34l20-9 20 9-20 9Z" fill="#FFF8E6" />
        <circle cx="28" cy="49" r="4.5" fill="#FFFFFF" />
        <path d="M28 49l2-2.5" />
        <path d="M48 47c10-4 6-22 16-24h6" fill="none" strokeWidth="6" />
        <path d="M48 47c10-4 6-22 16-24h6" fill="none" stroke="#0073A8" strokeWidth="3.2" />
        {working ? (
          <path className="l14-jet" d="M73 23c10 1 15 12 16 30M73 21c13 0 19 14 20 30" fill="none" stroke="#009FE3" strokeWidth="2.4" />
        ) : null}
      </g>
    </svg>
  );
}

function Gauge({ cm }: { readonly cm: number | null }) {
  const top = 48 - ((cm ?? 0) / 120) * 38;
  return (
    <svg viewBox="0 0 44 58" aria-hidden="true">
      <g {...INK}>
        {cm === null ? (
          <path d="M22 5v45" fill="none" stroke="#7B8CA0" strokeWidth="5" strokeDasharray="1 8" />
        ) : (
          <>
            <path d="M5 48l17-6 17 6-17 7Z" fill="#BFE9DE" />
            <path d="M18.5 5h7v43h-7Z" fill="#FFFFFF" />
            <path d="M18.5 14.5h3.5M18.5 24h3.5M18.5 33.5h3.5" />
            {cm > 0 ? (
              <>
                <path d={`M5 ${top}l17 6.5V55L5 48Z`} fill="#009FE3" fillOpacity=".75" />
                <path d={`M39 ${top}l-17 6.5V55l17-7Z`} fill="#0073A8" fillOpacity=".75" />
                <path d={`M5 ${top}l17-6.5 17 6.5-17 6.5Z`} fill="#BAE6FD" fillOpacity=".7" />
              </>
            ) : null}
          </>
        )}
      </g>
    </svg>
  );
}

function PumpScreen({
  places,
  outcome,
  solved,
  field,
  tools,
}: {
  readonly places: readonly GaugedPlace[];
  readonly outcome: PumpOutcome | null;
  readonly solved: boolean;
  readonly field: (row: number) => ReactNode;
  readonly tools: ReactNode;
}) {
  const real = places.map((place) => averageOf(measured(place)));
  const best = real.indexOf(Math.max(...real));
  const sentTo = solved ? best : (outcome?.sentTo ?? null);
  const elsewhere = sentTo !== null && sentTo !== best;
  let words = "Pompanya hanya satu, untuk tempat dengan rata-rata air tertinggi.";
  if (elsewhere) words = `Pompa bekerja di ${places[sentTo].name}. Air di ${places[best].name} belum turun.`;
  else if (sentTo !== null) words = `Pompa bekerja di ${places[best].name}.`;
  else if (outcome) words = "Pompanya masih di gudang.";
  return (
    <section className="ila-card l14-stage" aria-label="Tinggi air">
      <Strip art={elsewhere ? <House flooded onRoof /> : <Pump working={sentTo !== null} />} wrong={outcome !== null}>
        {words}
      </Strip>
      <div className="l14-desk">
        <div className="l14-gauged">
          {places.map(({ name, gauges }, row) => (
            <div key={name} className="l14-gauged-place" role="group" aria-label={name}>
              <h2>{name}</h2>
              <ul>
                {gauges.map((cm, i) => (
                  <li key={i}>
                    <Gauge cm={cm} />
                    <span aria-hidden="true">{cm ?? "?"}</span>
                    <span className="ila-sr-only">{cm === null ? "belum berkabar" : `${cm} cm`}</span>
                  </li>
                ))}
              </ul>
              <span className="l14-average">
                Rata-rata
                <span>{field(row)} cm</span>
              </span>
            </div>
          ))}
          <p className="l14-calls">Tinggi air dalam cm. Tongkat dengan tanda ? belum berkabar.</p>
        </div>
        {tools}
      </div>
    </section>
  );
}

/* ---------- Screen 4 ---------- */

function MessageBook({ rows }: Handover) {
  return (
    <div className="l14-radio">
      <h2>Buku pesan malam ini</h2>
      <ul>
        {rows.map(({ name, message }) =>
          message === null ? null : (
            <li key={name}>
              <span>
                <strong>{name}:</strong> {message === 0 ? "semua rumah kering" : `${message} rumah terendam`}
              </span>
            </li>
          )
        )}
      </ul>
    </div>
  );
}

function HandoverScreen({
  handover,
  board,
  fields,
  onCell,
}: {
  readonly handover: Handover;
  readonly board: readonly Cell[];
  readonly fields: ReactNode;
  readonly onCell: (row: number, cell: Cell) => void;
}) {
  return (
    <section className="ila-card l14-stage" aria-label="Papan teman jaga">
      <div className="l14-desk">
        <Board rows={handover.rows.map(({ name }, row) => ({ name, cell: board[row] }))} locked={false} onCell={onCell} />
        <div className="l14-column">
          <MessageBook {...handover} />
          <KecamatanBook label="Daftar kecamatan" />
          {fields}
        </div>
      </div>
    </section>
  );
}

function HandoverResultScreen({ handover, report }: { readonly handover: Handover; readonly report: HandoverReport }) {
  const results = handoverResults(handover, report);
  const book = toldInBook(handover);
  const matches =
    report.total === book.houses && report.reported === book.kecamatan && report.outOf === KECAMATAN.length;
  return (
    <section className="ila-card l14-stage" aria-label="Hasil papanmu">
      <Places places={results} />
      <ul className="l14-outcomes">
        <li className={matches ? "l14-outcome--right" : "l14-outcome--wrong"}>
          Kamu menulis{" "}
          <strong>
            {report.total} rumah, {report.reported} dari {report.outOf} kecamatan.
          </strong>{" "}
          {matches ? (
            "Itu sama dengan buku pesan."
          ) : (
            <>
              Menurut buku pesan{" "}
              <strong>
                {book.houses} rumah, {book.kecamatan} dari {KECAMATAN.length} kecamatan.
              </strong>
            </>
          )}
        </li>
        {results.map(({ name, problem }) =>
          problem ? (
            <li key={name} className="l14-outcome--wrong">
              <strong>{name}.</strong> {problem}
            </li>
          ) : null
        )}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

/** Two cells side by side: one says that somebody looked, the other that nobody knows yet. */
function SummaryArt() {
  return (
    <svg
      className="l14-summary-art"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Dua sel. Yang berisi 0 berarti sudah dicek dan tidak ada. Yang kosong berarti belum tahu."
    >
      {[
        { x: 30, fill: "#BAE6FD", words: "sudah dicek, tidak ada" },
        { x: 240, fill: "#FFFFFF", words: "belum tahu" },
      ].map(({ x, fill, words }, i) => (
        <g key={words} {...INK} strokeWidth="1.8">
          <path d={`M${x} 104l10 10h160V28l-10-10v86Z`} fill="#DCE5EE" />
          <rect x={x} y="18" width="160" height="86" fill={fill} strokeDasharray={i === 0 ? undefined : "7 6"} />
          <g stroke="none" fill="#0E1A2B" textAnchor="middle" fontWeight="700">
            {i === 0 ? (
              <text x={x + 80} y="79" fontSize="52">
                0
              </text>
            ) : null}
            <text x={x + 83} y="144" fontSize="15.5">
              {words}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

const HOW_TO_COUNT = "Hitung di sini, lalu ketuk kotak yang mau diisi.";
const EMPTY_BOARD: readonly Cell[] = [null, null, null, null, null];
const NO_AVERAGES: readonly string[] = ["", "", ""];
const NO_REPORT = { total: "", reported: "", outOf: "" };

export function Langkah14({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-1-4", LESSON_14_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [calculator, setCalculator] = useState(CALCULATOR_OFF);

  const [nightRound, setNightRound] = useState(0);
  const [radio, setRadio] = useState(0);
  const [board, setBoard] = useState(EMPTY_BOARD);
  const [boardSent, setBoardSent] = useState(false);

  const [recapRound, setRecapRound] = useState(0);
  const [calls, setCalls] = useState<readonly Kecamatan[]>([]);
  const [people, setPeople] = useState("");
  const [coverage, setCoverage] = useState("");
  const [breakfastSent, setBreakfastSent] = useState(false);

  const [pumpRound, setPumpRound] = useState(0);
  const [averages, setAverages] = useState(NO_AVERAGES);
  const [pumpSent, setPumpSent] = useState(false);

  const [handoverRound, setHandoverRound] = useState(0);
  const [repaired, setRepaired] = useState<readonly Cell[]>(() => handoverOf(0).rows.map(({ left }) => left));
  const [report, setReport] = useState(NO_REPORT);
  const [handoverSent, setHandoverSent] = useState(false);

  const save = () => {
    completeLangkah(1, 4)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const clearCalculator = () => setCalculator(CALCULATOR_OFF);

  const goTo = (next: number) => {
    clearCalculator();
    setStep(next);
  };

  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = (setSent: (sent: boolean) => void) => {
    setSent(true);
    toTop();
  };

  const nextNight = () => {
    setNightRound(nightRound + 1);
    setRadio(0);
    setBoard(EMPTY_BOARD);
    setBoardSent(false);
    toTop();
  };

  const nextRecap = () => {
    clearCalculator();
    setRecapRound(recapRound + 1);
    setCalls([]);
    setPeople("");
    setCoverage("");
    setBreakfastSent(false);
  };

  const nextPump = () => {
    clearCalculator();
    setPumpRound(pumpRound + 1);
    setAverages(NO_AVERAGES);
    setPumpSent(false);
  };

  const nextHandover = () => {
    setHandoverRound(handoverRound + 1);
    setRepaired(handoverOf(handoverRound + 1).rows.map(({ left }) => left));
    setReport(NO_REPORT);
    setHandoverSent(false);
    toTop();
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    nextNight();
    nextRecap();
    nextPump();
    nextHandover();
    setIsCompleteView(false);
    clearStep();
  };

  const tools = (locked: boolean, paperName: string, paper: string) => (
    <DeskCalculator
      calculator={calculator}
      onKey={(key) => !locked && setCalculator(pressKey(calculator, key))}
      paperName={paperName}
      paper={paper}
    />
  );
  const taking = { calculator, onTaken: clearCalculator };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => goTo(step + 1);
  let screen: ReactNode = null;

  if (step === 0) {
    const night = nightOf(nightRound);
    const outcome = boardSent ? nightOutcome(night, board) : null;
    instruction = {
      task: "Isi papan untuk regu perahu.",
      how: "Malam ini banjir. Kabar dari kecamatan masuk lewat radio satu per satu, dan regu hanya membaca papanmu.",
    };
    if (!boardSent) {
      const quiet = radio === night.arrivals.length;
      primaryLabel = quiet ? "Serahkan papan" : "Tunggu kabar berikutnya";
      onPrimary = () => (quiet ? send(setBoardSent) : setRadio(radio + 1));
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Isi papan malam lain";
      onPrimary = nextNight;
    } else {
      const quietPlace = night.places.find(({ reported }) => reported === null)!;
      const dryPlace = night.places.find(({ houses }) => houses === 0)!;
      feedback = {
        kind: "right",
        label: "Semua yang terendam didatangi perahu.",
        whyText: `${dryPlace.name} sudah mengecek dan tidak ada yang terendam, jadi 0. ${quietPlace.name} belum berkabar, jadi kosong. Perahu menengok ke sana dan menemukan ${quietPlace.houses} rumah.`,
        term: {
          lead: "Nilai yang belum ada seperti itu namanya",
          name: "Missing value",
          note: "Mencarinya termasuk pemeriksaan data.",
        },
      };
    }
    screen = (
      <NightScreen
        night={night}
        report={radio}
        board={board}
        sent={boardSent}
        onCell={(row, cell) => setBoard(board.map((one, i) => (i === row ? cell : one)))}
      />
    );
  } else if (step === 1) {
    const recap = shelterRecapOf(recapRound);
    const typedPeople = readNumber(people);
    const typedCoverage = readNumber(coverage);
    const outcome = breakfastSent ? kitchenOutcome(recap, calls, typedPeople, typedCoverage) : null;
    instruction = {
      task: "Berapa pengungsi yang butuh sarapan?",
      how: `Rekapnya sudah di mejamu. Tulis untuk dapur jumlah orangnya dan dari berapa kecamatan. Masih sempat menelepon ${CALLS} kali.`,
    };
    if (!breakfastSent) {
      primaryLabel = "Kirim ke dapur";
      primaryDisabled = Number.isNaN(typedPeople) || Number.isNaN(typedCoverage);
      onPrimary = () => send(setBreakfastSent);
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = outcome.goOn ? "Lanjutkan rekap" : "Ambil rekap malam lain";
      onPrimary = outcome.goOn ? () => setBreakfastSent(false) : nextRecap;
    } else {
      const known = knownSoFar(recap, calls);
      const unheard = KECAMATAN.length - known.kecamatan;
      feedback = {
        kind: "right",
        label: "Semua pengungsi kebagian sarapan.",
        whyText:
          unheard > 0
            ? `${known.people} orang itu baru dari ${known.kecamatan} kecamatan. Karena kamu menulisnya, dapur menyiapkan susulan untuk ${unheard} yang belum terhitung.`
            : `${known.people} orang itu dari semua ${known.kecamatan} kecamatan. Dapur tidak perlu menunggu siapa pun lagi.`,
        term: {
          lead: "Dalam survei, bagian yang sudah menjawab namanya",
          name: "Response rate",
          note: "Baris yang tidak ada tidak meninggalkan jejak, jadi cocokkan dengan daftar lengkap.",
        },
      };
    }
    screen = (
      <KitchenScreen
        // A new recap comes with a closed phone book
        key={recapRound}
        recap={recap}
        calls={calls}
        look={!breakfastSent ? "planned" : (outcome?.look ?? "enough")}
        onCall={(name) => setCalls([...calls, name])}
        fields={
          <div className="l14-sentence">
            <span>
              <AmountInput name="Jumlah pengungsi" value={people} locked={breakfastSent} onChange={setPeople} {...taking} />
              orang,
            </span>
            <span>
              dari
              <AmountInput
                name="Jumlah kecamatan yang sudah lapor"
                value={coverage}
                locked={breakfastSent}
                onChange={setCoverage}
                {...taking}
              />
              kecamatan yang sudah lapor
            </span>
          </div>
        }
        tools={tools(breakfastSent, "Cara memakai kalkulator", HOW_TO_COUNT)}
      />
    );
  } else if (step === 2) {
    const places = pumpCaseOf(pumpRound);
    const typed = averages.map(readNumber);
    const outcome = pumpSent ? pumpOutcome(places, typed) : null;
    instruction = {
      task: "Ke mana pompanya dikirim?",
      how: "Ketik rata-rata tinggi air di tiga tempat. Pompanya berangkat ke yang tertinggi.",
    };
    if (!pumpSent) {
      primaryLabel = "Kirim pompa";
      primaryDisabled = typed.some(Number.isNaN);
      onPrimary = () => send(setPumpSent);
    } else if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Ukur tempat lain";
      onPrimary = nextPump;
    } else {
      const quietPlace = places.find(({ gauges }) => gauges.includes(null))!;
      const zeroPlace = places.find(({ gauges }) => gauges.includes(0))!;
      const division = (place: GaugedPlace) => {
        const numbers = measured(place);
        const average = averageOf(numbers);
        return `${average * numbers.length} : ${numbers.length} = ${average} cm`;
      };
      feedback = {
        kind: "right",
        label: `Pompanya bekerja di ${quietPlace.name}.`,
        whyText: `Dibagi dengan yang berkabar saja, ${division(quietPlace)}. Di ${zeroPlace.name} tongkat yang 0 ikut dihitung karena sudah diukur, ${division(zeroPlace)}.`,
      };
    }
    screen = (
      <PumpScreen
        places={places}
        outcome={outcome}
        solved={pumpSent && outcome === null}
        field={(row) => (
          <AmountInput
            name={`Rata-rata tinggi air di ${places[row].name} dalam cm`}
            value={averages[row]}
            locked={pumpSent}
            framed={outcome?.row === row}
            onChange={(value) => setAverages(averages.map((one, i) => (i === row ? value : one)))}
            {...taking}
          />
        )}
        tools={tools(pumpSent, "Cara menghitung rata-rata", "Rata-rata = jumlah semua angka : banyaknya angka")}
      />
    );
  } else {
    const handover = handoverOf(handoverRound);
    const sentReport = {
      board: repaired,
      total: Number(report.total),
      reported: Number(report.reported),
      outOf: Number(report.outOf),
    };
    if (!handoverSent) {
      instruction = {
        task: "Serahkan papan teman jagamu.",
        how: "Papan ini diisi temanmu. Betulkan kalau perlu, tulis totalnya, lalu kirim. Akibatnya terlihat sesudah itu.",
      };
      primaryLabel = "Kirim papan";
      primaryDisabled = Object.values(report).includes("");
      onPrimary = () => send(setHandoverSent);
      const field = (name: string, key: keyof typeof NO_REPORT) => (
        <input
          aria-label={name}
          className={`l14-input ${report[key] === "" ? "l14-input--untouched" : ""}`}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={report[key]}
          onChange={(event) => setReport({ ...report, [key]: typeInCell(event.target.value) })}
        />
      );
      screen = (
        <HandoverScreen
          key={handoverRound}
          handover={handover}
          board={repaired}
          onCell={(row, cell) => setRepaired(repaired.map((one, i) => (i === row ? cell : one)))}
          fields={
            <div className="l14-sentence">
              <span>Total {field("Total rumah terendam", "total")} rumah,</span>
              <span>
                dari {field("Jumlah kecamatan yang sudah lapor", "reported")} dari{" "}
                {field("Jumlah semua kecamatan", "outOf")} kecamatan
              </span>
            </div>
          }
        />
      );
    } else {
      if (handoverRight(handover, sentReport)) {
        const { houses, kecamatan } = toldInBook(handover);
        feedback = {
          kind: "right",
          label: "Yang belum berkabar pun ditengok.",
          whyText: `Pembaca tahu ${houses} rumah itu baru dari ${kecamatan} kecamatan, jadi angkanya masih bisa bertambah.`,
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      } else {
        feedback = { kind: "wrong", label: "Masih ada yang belum cocok." };
        primaryLabel = "Terima papan lain";
        onPrimary = nextHandover;
      }
      screen = <HandoverResultScreen handover={handover} report={sentReport} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="1.4"
      resultCard
      currentStep={step}
      totalSteps={LESSON_14_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi malam itu."}
      canGoBack={step > 0}
      onBack={() => goTo(step - 1)}
      feedback={feedback}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
      onPrimary={onPrimary}
    >
      {isCompleteView ? (
        <IlaSummaryCard
          conceptTitle="Data Kosong dan Nol"
          visual={<SummaryArt />}
          ruleText="Angka 0 hanya untuk yang melapor nol. Yang belum melapor dibiarkan kosong dengan catatan, dan total selalu menyebut berapa yang sudah melapor."
          conceptNote={
            <>
              Rata-rata dihitung dari yang sudah melapor, dan <strong>hasilnya masih sementara</strong>. Jangan
              diam-diam mengisi yang kosong dengan angka tahun lalu.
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
