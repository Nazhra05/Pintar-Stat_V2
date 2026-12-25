"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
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
  EMPTY_ROW,
  KADER_COLUMNS,
  LESSON_11_TOTAL_STEPS,
  MESSAGE_COLUMNS,
  MOST_NEW_ROWS,
  VACCINES,
  agesCase,
  cellOf,
  changeCell,
  childrenIn,
  copyRow,
  crossWord,
  eraseWord,
  hasCopy,
  judgeCards,
  judgeMessages,
  judgeOrder,
  kaderCase,
  kaderRows,
  messageCase,
  messageReceivers,
  orderCase,
  orderCells,
  posyandusIn,
  sheetTotal,
  spoken,
  usesOf,
  writeWord,
  youngestFirst,
  type AgeRow,
  type Cell,
  type Filled,
  type KaderCase,
  type KaderColumn,
  type KaderRow,
  type MessageCase,
  type MessageColumn,
  type MessageRow,
  type OrderCase,
  type Use,
} from "@/domain/learning/kelas-1-1";
import "./langkah-1-1.css";

const INK = "#0E1A2B";

/* ---------- Drawings ---------- */

type Drawing = "phone" | "letter" | Use["id"];

const DRAWINGS: Readonly<Record<Drawing, ReactNode>> = {
  phone: (
    <>
      <path d="m17 7 20-3 6 5v36l-20 3-6-5Z" fill="#0073A8" />
      <path d="m17 7 20-3v36l-20 3Z" fill="#009FE3" />
      <path d="m20 11 14-2v25l-14 2Z" fill="#EBF8FE" />
      <path d="m30 15 24-3.5v14L41 27.5l-5 5.5v-5l-6 1Z" fill="#FFC857" />
    </>
  ),
  meals: (
    <>
      <path d="M32 20 58 31 32 43 6 31Z" fill="#FFC857" />
      <path d="M6 31v7l26 11v-6Z" fill="#FFF0CC" />
      <path d="M58 31v7L32 49v-6Z" fill="#F59E0B" />
      <path d="M32 5 58 16 32 28 6 16Z" fill="#FFFFFF" />
      <path d="M6 16v8l26 11v-7Z" fill="#BAE6FD" />
      <path d="M58 16v8L32 35v-7Z" fill="#009FE3" />
    </>
  ),
  letter: (
    <>
      <path d="m6 17 44-9 8 5v26L14 48l-8-5Z" fill="#0073A8" />
      <path d="m6 17 44-9v26L6 43Z" fill="#FFFFFF" />
      <path d="m6 17 24 11L50 8" fill="#BAE6FD" />
    </>
  ),
  cards: (
    <>
      <path d="m10 15 40-7 6 4v27l-40 7-6-4Z" fill="#0073A8" />
      <path d="m10 15 40-7v27l-40 7Z" fill="#FFFFFF" />
      <path d="m10 15 40-7v7l-40 7Z" fill="#009FE3" />
      <circle cx="19" cy="30" r="4.5" fill="#FFC857" />
      <path d="m28 27.5 16-2.8M28 34l11-2" fill="none" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  tools: (
    <>
      <path d="M32 9 56 20 32 31 8 20Z" fill="#FFF0CC" />
      <path d="M8 20v17l24 11V31Z" fill="#FFC857" />
      <path d="M56 20v17L32 48V31Z" fill="#F59E0B" />
      <path d="m20 14.5 24 11v8" fill="none" />
    </>
  ),
};

function Art({ drawing }: { readonly drawing: Drawing }) {
  return (
    <svg className="l11-art" viewBox="0 0 64 52" aria-hidden="true">
      <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
        {DRAWINGS[drawing]}
      </g>
    </svg>
  );
}

/* ---------- Words that are written into cells ---------- */

/**
 * The word in the hand. Tap a word and then a cell, or drag it there. `onPlace` also gets the cell
 * that the word was dragged out of.
 */
function useHand(locked: boolean, onPlace: (target: string, word: string, from?: string) => void) {
  const [held, setHeld] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  return {
    word: locked ? null : held,
    over,
    pick: (word: string) => setHeld(held === word ? null : word),
    lift: setHeld,
    hover: setOver,
    place: (target: string) => {
      if (held) onPlace(target, held);
      setHeld(null);
    },
    drop: (word: string, target: string | null, from?: string) => {
      if (target !== null && target !== from) onPlace(target, word, from);
      setHeld(null);
      setOver(null);
    },
  };
}
type Hand = ReturnType<typeof useHand>;

function targetAt(event: Event, info: PanInfo): string | null {
  const stage = (event.target as Element).closest(".l11-stage");
  const targets = [...(stage?.querySelectorAll<HTMLElement>("[data-target]") ?? [])];
  const at = dropTargetAt(targets, info);
  return at === null ? null : (targets[at].dataset.target ?? null);
}

/** A word in the note, or (with `from`) one that stands in a cell: a tap takes that one back. */
function Word({
  word,
  hand,
  locked,
  from,
  label,
  onErase,
}: {
  readonly word: string;
  readonly hand: Hand;
  readonly locked: boolean;
  readonly from?: string;
  readonly label?: string;
  readonly onErase?: () => void;
}) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      className={from === undefined ? "l11-word" : "l11-word l11-word--written"}
      aria-label={label}
      aria-pressed={onErase ? undefined : hand.word === word}
      disabled={locked}
      drag={!locked}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.1, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
        hand.lift(word);
      }}
      onDrag={(event, info) => hand.hover(targetAt(event, info))}
      onDragEnd={(event, info) => hand.drop(word, targetAt(event, info), from)}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        if (onErase) onErase();
        else hand.pick(word);
      }}
    >
      {word}
    </motion.button>
  );
}

/** A cell that takes a word. While one is in the hand, the whole cell is a button. */
function WriteCell({
  target,
  name,
  hand,
  children,
}: {
  readonly target: string;
  readonly name: string;
  readonly hand: Hand;
  readonly children: ReactNode;
}) {
  return (
    <div role="cell" data-target={target} className={`l11-cell l11-cell--write ${hand.over === target ? "l11-cell--over" : ""}`}>
      {children}
      {hand.word ? (
        <button
          type="button"
          className="l11-place"
          aria-label={`Tulis ${hand.word} di ${name}`}
          onClick={() => hand.place(target)}
        />
      ) : null}
    </div>
  );
}

/** The words of a cell; a tap crosses one out, a second tap brings it back. */
function CrossWords({
  cell,
  name,
  locked,
  onCross,
}: {
  readonly cell: Cell;
  readonly name: string;
  readonly locked: boolean;
  readonly onCross: (word: number) => void;
}) {
  return cell.words.map((word, i) => {
    const isCrossed = cell.crossed.includes(i);
    return (
      <span key={`${word}-${i}`} className="l11-crossable">
        {i > 0 && cell.pair ? <span className={cell.crossed.length > 0 ? "l11-and l11-and--off" : "l11-and"}>dan</span> : null}
        <button
          type="button"
          className="l11-cross"
          aria-label={`${word}, ${name}${isCrossed ? ", dicoret" : ""}`}
          aria-pressed={isCrossed}
          disabled={locked}
          onClick={() => onCross(i)}
        >
          {word}
        </button>
      </span>
    );
  });
}

function Head({ names }: { readonly names: readonly ReactNode[] }) {
  return (
    <div role="row" className="l11-row l11-head">
      {names.map((name, i) => (
        <div key={i} role="columnheader" className="l11-cell">
          {name}
        </div>
      ))}
    </div>
  );
}

function Hint({ children }: { readonly children: ReactNode }) {
  return (
    <p className="l11-hint" aria-live="polite">
      {children}
    </p>
  );
}

/* ---------- Screen 1 ---------- */

/** How many of the two messages are out. */
type Sent = 0 | 1 | 2;

function MessageScreen({
  current,
  rows,
  sent,
  mistakes,
  onWrite,
  onErase,
  onAddRow,
}: {
  readonly current: MessageCase;
  readonly rows: readonly MessageRow[];
  readonly sent: Sent;
  readonly mistakes: readonly string[];
  readonly onWrite: (target: string, word: string, from?: string) => void;
  readonly onErase: (from: string, word: string) => void;
  readonly onAddRow: () => void;
}) {
  const locked = sent > 0;
  const hand = useHand(locked, onWrite);
  const vaccinesOut = VACCINES.slice(0, sent);
  const isOut = (row: MessageRow) =>
    vaccinesOut.some((vaccine) => messageReceivers(current, [row], vaccine).includes(current.parent));
  const [first, second] = current.siblings;
  const word = (text: string) => <Word word={text} hand={hand} locked={locked} />;

  return (
    <section className="ila-card l11-stage" aria-label="Catatan dan tabel vaksin">
      <div className="l11-note">
        <Art drawing="phone" />
        {locked ? (
          <div aria-live="polite">
            {vaccinesOut.map((vaccine) => (
              <p key={vaccine}>
                Pesan {vaccine} terkirim ke {spoken(messageReceivers(current, rows, vaccine))}.
              </p>
            ))}
          </div>
        ) : (
          <div className="l11-words" role="group" aria-label="Catatan terakhir">
            {word(first.name)} {word(first.needs)}
            <span>,</span> {word(second.name)} {word(second.needs)}
            <span>, {current.parentIs}</span> {word(current.parent)}
          </div>
        )}
      </div>

      <div role="table" aria-label="Anak yang menunggu vaksin" className="l11-sheet l11-sheet--messages">
        <Head names={MESSAGE_COLUMNS.map((column) => column.name)} />
        {current.rows.map((row) => (
          <div
            key={row.child}
            role="row"
            className={`l11-row ${vaccinesOut.includes(row.vaccine) ? "l11-row--done" : ""}`}
          >
            <div role="cell" className="l11-cell">{row.child}</div>
            <div role="cell" className="l11-cell">{row.parent}</div>
            <div role="cell" className="l11-cell">{row.vaccine}</div>
          </div>
        ))}
        {rows.map((row, i) => (
          <div
            key={i}
            role="row"
            className={`l11-row ${isOut(row) ? "l11-row--done" : ""} ${mistakes.includes(String(i)) ? "l11-row--here" : ""}`}
          >
            {MESSAGE_COLUMNS.map(({ id, name }) => {
              const target = `${i}:${id}`;
              const place = `${name}, baris ${current.rows.length + i + 1}`;
              return (
                <WriteCell key={id} target={target} name={place} hand={hand}>
                  {row[id].map((text, at) => (
                    <span key={text} className="l11-crossable">
                      {at > 0 ? <span className="l11-and">dan</span> : null}
                      <Word
                        word={text}
                        hand={hand}
                        locked={locked}
                        from={target}
                        label={`${text}, ${place}, ambil kembali`}
                        onErase={() => onErase(target, text)}
                      />
                    </span>
                  ))}
                </WriteCell>
              );
            })}
          </div>
        ))}
      </div>

      {locked ? null : (
        <>
          <button type="button" className="l11-tool" disabled={rows.length >= MOST_NEW_ROWS} onClick={onAddRow}>
            Tambah baris
          </button>
          <Hint>
            {hand.word ? `Tulis “${hand.word}” di sel mana?` : "Ketuk kata di catatan, atau seret ke selnya."}
          </Hint>
        </>
      )}
    </section>
  );
}

/* ---------- Screen 2 ---------- */

function OrderScreen({
  current,
  cells,
  order,
  sent,
  solved,
  mistakes,
  onCross,
  onOrder,
}: {
  readonly current: OrderCase;
  readonly cells: readonly Cell[];
  readonly order: string;
  readonly sent: boolean;
  readonly solved: boolean;
  readonly mistakes: readonly string[];
  readonly onCross: (row: number, word: number) => void;
  readonly onOrder: (order: string) => void;
}) {
  return (
    <section className="ila-card l11-stage" aria-label="Tabel anak dan pesanan makanan">
      <div className="l11-note">
        <Art drawing="meals" />
        <p className="l11-order">
          <label htmlFor="l11-order">Satu porsi untuk satu anak. Pesan</label>{" "}
          <span>
            <input
              id="l11-order"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={order}
              disabled={sent}
              onChange={(event) => onOrder(event.target.value.replace(/\D/g, ""))}
            />{" "}
            porsi
          </span>
        </p>
      </div>

      <div role="table" aria-label="Anak di empat posyandu" className="l11-sheet l11-sheet--order">
        <Head
          names={[
            "Posyandu",
            <span key="number">
              Jumlah{solved ? <span className="l11-unit"> anak</span> : null}
            </span>,
          ]}
        />
        {current.rows.map((row, i) => (
          <div
            key={row.posyandu}
            role="row"
            className={`l11-row ${mistakes.includes(row.posyandu) ? "l11-row--here" : ""}`}
          >
            <div role="cell" className="l11-cell">{row.posyandu}</div>
            <div role="cell" className="l11-cell l11-cell--number">
              {solved ? (
                row.children
              ) : (
                <CrossWords cell={cells[i]} name={row.posyandu} locked={sent} onCross={(word) => onCross(i, word)} />
              )}
            </div>
          </div>
        ))}
        <div role="row" className="l11-row l11-total">
          <div role="cell" className="l11-cell">Total</div>
          <div role="cell" className="l11-cell l11-cell--number" aria-live="polite">
            {solved ? childrenIn(current) : sheetTotal(cells)}
          </div>
        </div>
      </div>
      <Hint>{sent ? "" : "Isi sel bisa kamu coret dengan mengetuknya."}</Hint>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

function AgeScreen({
  rows,
  filled,
  sorted,
  sent,
  mistakes,
  onFill,
  onSort,
}: {
  readonly rows: readonly AgeRow[];
  readonly filled: Filled;
  readonly sorted: boolean;
  readonly sent: boolean;
  readonly mistakes: readonly string[];
  readonly onFill: (filled: Filled) => void;
  readonly onSort: () => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const hand = useHand(sent, (child, posyandu, from) =>
    onFill({ ...filled, ...(from === undefined ? {} : { [from]: "" }), [child]: posyandu })
  );
  const places = [...new Set(rows.map((row) => row.posyandu))];
  return (
    <section className="ila-card l11-stage" aria-label="Tabel anak dan umurnya">
      <div className="l11-note">
        <Art drawing="letter" />
        <p>Setiap anak mendapat satu kartu. Kartunya dikirim ke posyandunya.</p>
      </div>

      <div role="table" aria-label="Anak dan umurnya" className="l11-sheet l11-sheet--ages">
        <Head names={["Posyandu", "Anak", "Umur (bulan)"]} />
        {(sorted ? youngestFirst(rows) : rows).map((row) => {
          const written = filled[row.child];
          const isLost = mistakes.includes(row.child);
          return (
            <motion.div
              key={row.child}
              layout="position"
              transition={resolveMotionTransition("springLayout", prefersReduced)}
              role="row"
              className={`l11-row ${isLost ? "l11-row--here" : ""}`}
            >
              {row.written ? (
                <div role="cell" className="l11-cell">{row.posyandu}</div>
              ) : (
                <WriteCell target={row.child} name={`baris ${row.child}`} hand={hand}>
                  {written ? (
                    <Word
                      word={written}
                      hand={hand}
                      locked={sent}
                      from={row.child}
                      label={`${written}, baris ${row.child}, ambil kembali`}
                      onErase={() => onFill({ ...filled, [row.child]: "" })}
                    />
                  ) : isLost ? (
                    <span className="l11-lost">tanpa alamat</span>
                  ) : null}
                </WriteCell>
              )}
              <div role="cell" className="l11-cell">{row.child}</div>
              <div role="cell" className="l11-cell l11-cell--number">{row.months}</div>
            </motion.div>
          );
        })}
      </div>

      {sent ? null : (
        <>
          <div className="l11-tools">
            <div className="l11-words" role="group" aria-label="Nama posyandu">
              {places.map((place) => (
                <Word key={place} word={place} hand={hand} locked={sent} />
              ))}
            </div>
            <button type="button" className="l11-tool" onClick={onSort}>
              {sorted ? "Kembalikan urutan" : "Urutkan dari termuda"}
            </button>
          </div>
          <Hint>
            {hand.word ? `Tulis “${hand.word}” di baris mana?` : "Nama posyandu bisa kamu tulis di sel yang kosong."}
          </Hint>
        </>
      )}
    </section>
  );
}

/* ---------- Screen 4 ---------- */

function KaderScreen({
  current,
  rows,
  uses,
  onChange,
}: {
  readonly current: KaderCase;
  readonly rows: readonly KaderRow[];
  /** Null until the table is sent. */
  readonly uses: readonly Use[] | null;
  readonly onChange: (rows: readonly KaderRow[]) => void;
}) {
  const hand = useHand(uses !== null, (id, posyandu) =>
    onChange(changeCell(rows, id, "posyandu", () => cellOf(posyandu)))
  );
  if (uses) {
    return (
      <section className="ila-card l11-stage" aria-label="Hasil dari tabelmu">
        <ul className="l11-uses">
          {uses.map((use) => (
            <li key={use.id} className={use.fine ? "l11-use--fine" : "l11-use--wrong"}>
              <Art drawing={use.id} />
              <div>
                <strong>{use.result}</strong>
                {use.why ? <p>{use.why}</p> : null}
              </div>
            </li>
          ))}
        </ul>
        {uses.every((use) => use.fine) ? null : (
          // The next table has other people in it, so this one may show how it could have been
          <div className="l11-tidy">
            <p>Kalau tabelnya rapi, isinya begini.</p>
            <div role="table" aria-label="Tabel yang rapi" className="l11-sheet l11-sheet--tidy">
              <Head names={KADER_COLUMNS.map((column) => column.name)} />
              {current.kaders.map((kader) => (
                <div key={kader.name} role="row" className="l11-row">
                  <div role="cell" className="l11-cell">{kader.posyandu}</div>
                  <div role="cell" className="l11-cell">{kader.name}</div>
                  <div role="cell" className="l11-cell l11-cell--number">{kader.children}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  const words = (row: KaderRow, column: KaderColumn, name: string) => (
    <CrossWords
      cell={row[column]}
      name={name}
      locked={false}
      onCross={(word) => onChange(changeCell(rows, row.id, column, (cell) => crossWord(cell, word)))}
    />
  );
  return (
    <section className="ila-card l11-stage" aria-label="Tabel kader">
      <div className="l11-note">
        <Art drawing="cards" />
        <p>Satu kartu nama untuk tiap kader, satu porsi untuk tiap anak, dan paket alat ke posyandu tiap kader.</p>
      </div>

      <div role="table" aria-label="Kader dan jumlah anaknya" className="l11-sheet l11-sheet--kader">
        <Head names={[...KADER_COLUMNS.map((column) => column.name), <span key="tool" className="ila-sr-only">Salin</span>]} />
        {rows.map((row, i) => {
          const place = `baris ${i + 1}`;
          return (
            <div key={row.id} role="row" className={`l11-row ${row.isCopy ? "l11-row--copy" : ""}`}>
              <WriteCell target={row.id} name={`Posyandu, ${place}`} hand={hand}>
                {words(row, "posyandu", place)}
              </WriteCell>
              <div role="cell" className="l11-cell">{words(row, "kader", place)}</div>
              <div role="cell" className="l11-cell">{words(row, "children", place)}</div>
              <div role="cell" className="l11-cell">
                <button
                  type="button"
                  className="l11-copy"
                  aria-label={row.isCopy ? `Buang ${place}` : `Salin ${place}`}
                  disabled={!row.isCopy && hasCopy(rows, row.id)}
                  onClick={() =>
                    onChange(row.isCopy ? rows.filter((other) => other.id !== row.id) : copyRow(rows, row.id))
                  }
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {row.isCopy ? (
                      <path d="m6 6 12 12M18 6 6 18" />
                    ) : (
                      <path d="M4 4h16v6H4ZM4 14h16v6H4Z" />
                    )}
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="l11-words l11-words--tray" role="group" aria-label="Nama posyandu">
        {posyandusIn(current).map((place) => (
          <Word key={place} word={place} hand={hand} locked={false} />
        ))}
      </div>
      <Hint>
        {hand.word ? `Tulis “${hand.word}” di baris mana?` : "Ketuk kata untuk mencoretnya, atau tombol di ujung baris untuk menyalinnya."}
      </Hint>
    </section>
  );
}

/* ---------- Summary ---------- */

/** One row with two things in a cell becomes two rows with one each. */
function SummaryArt() {
  return (
    <svg
      className="l11-summary-art"
      viewBox="0 0 440 164"
      role="img"
      aria-label="Satu baris berisi dua hal menjadi dua baris berisi satu hal"
    >
      <ellipse cx="220" cy="150" rx="190" ry="8" fill="#EEF3F8" />
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="m28 52 126-18 12 9v78L40 139l-12-9Z" fill="#0073A8" />
        <path d="m28 52 126-18v78L28 130Z" fill="#FFFFFF" />
        <path d="m28 52 126-18v18L28 70Z" fill="#009FE3" />
        <path d="M91 61v60" fill="none" />
        <circle cx="47" cy="98" r="10" fill="#FFC857" />
        <circle cx="70" cy="94.5" r="10" fill="#6758E8" />
        <circle cx="111" cy="89" r="10" fill="#FFC857" />
        <circle cx="134" cy="85.5" r="10" fill="#6758E8" />
        <path d="M184 76h34V62l28 24-28 24V96h-34Z" fill="#FFC857" />
        <path d="m266 40 126-18 12 9v102l-126 18-12-9Z" fill="#0073A8" />
        <path d="m266 40 126-18v102l-126 18Z" fill="#FFFFFF" />
        <path d="m266 40 126-18v18L266 58Z" fill="#009FE3" />
        <path d="M329 49v84M266 100l126-18" fill="none" />
        <circle cx="297" cy="74.5" r="10" fill="#FFC857" />
        <circle cx="360" cy="65.5" r="10" fill="#FFC857" />
        <circle cx="297" cy="116.5" r="10" fill="#6758E8" />
        <circle cx="360" cy="107.5" r="10" fill="#6758E8" />
      </g>
    </svg>
  );
}

export interface Langkah11Props {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}

const splitTarget = (target: string): readonly [row: number, column: MessageColumn] => {
  const [row, column] = target.split(":");
  return [Number(row), column as MessageColumn];
};

export function Langkah11({ title, nextHref, nextLabel }: Langkah11Props) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-1-1", LESSON_11_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const [messageRound, setMessageRound] = useState(0);
  const [newRows, setNewRows] = useState<readonly MessageRow[]>([EMPTY_ROW]);
  const [messagesSent, setMessagesSent] = useState<Sent>(0);

  const [orderRound, setOrderRound] = useState(0);
  const [orderSheet, setOrderSheet] = useState(() => orderCells(orderCase(0)));
  const [order, setOrder] = useState("");
  const [orderSent, setOrderSent] = useState(false);

  const [ageRound, setAgeRound] = useState(0);
  const [filled, setFilled] = useState<Filled>({});
  const [sorted, setSorted] = useState(false);
  const [cardsSent, setCardsSent] = useState(false);

  const [kaderRound, setKaderRound] = useState(0);
  const [kaderTable, setKaderTable] = useState(() => kaderRows(kaderCase(0)));
  const [tableSent, setTableSent] = useState(false);

  const save = () => {
    completeLangkah(1, 1)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const nextMessages = () => {
    setMessageRound(messageRound + 1);
    setNewRows([EMPTY_ROW]);
    setMessagesSent(0);
  };

  const nextOrder = () => {
    setOrderRound(orderRound + 1);
    setOrderSheet(orderCells(orderCase(orderRound + 1)));
    setOrder("");
    setOrderSent(false);
  };

  const nextAges = () => {
    setAgeRound(ageRound + 1);
    setFilled({});
    setSorted(false);
    setCardsSent(false);
  };

  const nextKader = () => {
    setKaderRound(kaderRound + 1);
    setKaderTable(kaderRows(kaderCase(kaderRound + 1)));
    setTableSent(false);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    nextMessages();
    nextOrder();
    nextAges();
    nextKader();
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string };
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => setStep(step + 1);
  let screen: ReactNode;

  if (step === 0) {
    const current = messageCase(messageRound);
    const result = messagesSent === 2 ? judgeMessages(current, newRows) : null;
    instruction = {
      task: "Salin catatan terakhir ke tabel, lalu kirim pesan vaksinnya.",
      how: "Ketuk kata lalu ketuk selnya, atau seret. Satu kata boleh dipakai berkali-kali, dan baris boleh ditambah.",
    };
    if (messagesSent === 0) {
      primaryLabel = "Kirim pesan campak";
      primaryDisabled = !newRows.some((row) => MESSAGE_COLUMNS.some(({ id }) => row[id].length > 0));
      onPrimary = () => setMessagesSent(1);
    } else if (messagesSent === 1) {
      primaryLabel = "Kirim pesan polio";
      onPrimary = () => setMessagesSent(2);
    } else if (result) {
      hint = {
        explain: "Pesan dikirim baris demi baris, dan isi selnya dibaca persis seperti yang tertulis. Bandingkan barismu dengan tiga baris teratas.",
        ask: "Satu baris di sana tentang berapa anak, dan satu sel berisi berapa hal?",
      };
      feedback = { kind: "wrong", label: result.label, whyText: result.why };
      primaryLabel = "Salin catatan lain";
      onPrimary = nextMessages;
    } else {
      const [first, second] = current.siblings;
      feedback = {
        kind: "right",
        label: "Semua 5 anak mendapat vaksinnya.",
        whyText: `${first.name} dan ${second.name} punya baris sendiri, dan setiap sel berisi satu nilai. Kedua pesan menemukan mereka.`,
      };
    }
    screen = (
      <MessageScreen
        key={messageRound}
        current={current}
        rows={newRows}
        sent={messagesSent}
        mistakes={result?.at ?? []}
        onWrite={(target, word, from) => {
          const left = from === undefined ? newRows : eraseWord(newRows, ...splitTarget(from), word);
          setNewRows(writeWord(left, ...splitTarget(target), word));
        }}
        onErase={(from, word) => setNewRows(eraseWord(newRows, ...splitTarget(from), word))}
        onAddRow={() => setNewRows([...newRows, EMPTY_ROW])}
      />
    );
  } else if (step === 1) {
    const current = orderCase(orderRound);
    const result = orderSent ? judgeOrder(current, orderSheet, Number(order)) : null;
    instruction = {
      task: "Berapa porsi makanan yang kamu pesan?",
      how: "Setiap anak di empat posyandu ini mendapat satu porsi. Tabelnya sudah punya total.",
    };
    if (!orderSent) {
      primaryLabel = "Pesan";
      primaryDisabled = Number(order) === 0;
      onPrimary = () => setOrderSent(true);
    } else if (result) {
      hint = {
        explain: "Total di tabel belum tentu menghitung semua sel. Jumlahkan sendiri anak di keempat posyandu, lalu bandingkan dengan total itu.",
        ask: "Kalau berbeda, sel mana yang tidak ikut terhitung?",
      };
      feedback = { kind: "wrong", label: result.label, whyText: result.why };
      primaryLabel = "Terima tabel lain";
      onPrimary = nextOrder;
    } else {
      feedback = {
        kind: "right",
        label: `${childrenIn(current)} porsi, semua anak kebagian.`,
        whyText: "Kata “anak” cukup ditulis sekali di judul kolom. Selnya tinggal berisi angka, jadi totalnya ikut benar.",
      };
    }
    screen = (
      <OrderScreen
        current={current}
        cells={orderSheet}
        order={order}
        sent={orderSent}
        solved={orderSent && result === null}
        mistakes={result?.at ?? []}
        onCross={(row, word) => setOrderSheet(orderSheet.map((cell, i) => (i === row ? crossWord(cell, word) : cell)))}
        onOrder={setOrder}
      />
    );
  } else if (step === 2) {
    const current = agesCase(ageRound);
    const result = cardsSent ? judgeCards(current, filled) : null;
    instruction = {
      task: "Kirim kartu ke setiap anak, mulai dari yang termuda.",
      how: "Siapkan tabelnya, urutkan, lalu kirim. Urutannya bisa dikembalikan.",
    };
    if (!cardsSent) {
      primaryLabel = "Kirim kartu";
      primaryDisabled = !sorted;
      onPrimary = () => setCardsSent(true);
    } else if (result) {
      hint = {
        explain: "Sel kosong berarti sama dengan atasnya, tetapi hanya di urutan awal. Kalau sudah terlanjur diurutkan, ketuk “Kembalikan urutan”.",
        ask: "Kalau satu baris dibaca tanpa baris lain, apakah posyandunya terlihat?",
      };
      feedback = { kind: "wrong", label: result.label, whyText: result.why };
      primaryLabel = "Terima tabel lain";
      onPrimary = nextAges;
    } else {
      feedback = {
        kind: "right",
        label: "Semua 5 kartu sampai di posyandunya.",
        whyText: "Setiap baris menyebut posyandunya sendiri, jadi urutannya boleh diubah kapan saja.",
      };
    }
    screen = (
      <AgeScreen
        key={ageRound}
        rows={current}
        filled={filled}
        sorted={sorted}
        sent={cardsSent}
        mistakes={result?.at ?? []}
        onFill={setFilled}
        onSort={() => setSorted(!sorted)}
      />
    );
  } else {
    const current = kaderCase(kaderRound);
    const uses = tableSent ? usesOf(current, kaderTable) : null;
    instruction = {
      task: "Tiga orang mau memakai tabel kerjamu. Rapikan, lalu kirim.",
      how: "Kata bisa dicoret, posyandu bisa diisi, dan baris bisa disalin. Hasilnya terlihat setelah dikirim.",
    };
    if (!uses) {
      primaryLabel = "Kirim ke ketiganya";
      onPrimary = () => setTableSent(true);
    } else if (uses.some((use) => !use.fine)) {
      hint = {
        explain: "Kalau satu baris berisi dua orang, salin barisnya, lalu di tiap baris sisakan satu orang dengan angkanya. Dua kata belum tentu dua orang.",
        ask: "Apakah tiap baris sudah berisi satu orang, satu posyandu, dan satu angka saja?",
      };
      feedback = { kind: "wrong", label: "Ada yang belum beres." };
      primaryLabel = "Terima tabel lain";
      onPrimary = nextKader;
    } else {
      const twoWords = current.kaders.find((kader) => kader.name.includes(" "));
      feedback = {
        kind: "right",
        label: "Ketiganya beres.",
        whyText: `${twoWords?.name} tetap di satu sel, karena dua kata itu satu nama.`,
        term: { lead: "Tabel seperti itu namanya", name: "Tabel rapi" },
      };
      primaryLabel = "Lihat ringkasan";
      onPrimary = () => {
        clearStep();
        setIsCompleteView(true);
      };
    }
    screen = <KaderScreen key={kaderRound} current={current} rows={kaderTable} uses={uses} onChange={setKaderTable} />;
  }

  return (
    <IlaShell
      title={title}
      stepId="1.1"
      resultCard
      currentStep={step}
      totalSteps={LESSON_11_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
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
          conceptTitle="Tabel Rapi"
          visual={<SummaryArt />}
          ruleText="Satu baris untuk satu hal, satu sel untuk satu nilai. Satuannya ditulis di judul kolom, dan setiap baris lengkap sendiri."
          conceptNote={
            <>
              Mencari sel yang mengandung “campak” memang menemukan baris kakak adik itu, tetapi tidak tahu campak
              untuk siapa. Tabel rapi juga lebih mudah dipakai bersama oleh aplikasi lain, dan itu namanya{" "}
              <strong>interoperabilitas data</strong>.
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
