"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useDragControls, useReducedMotion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import {
  DATAKU_SECTOR_ORDER,
  DATA_SOURCE_OPTIONS,
  SCHEDULE_CHIPS,
  SECTOR_LABELS,
  buildDatakuRenamed,
  buildDatakuSelection,
  findOwnSector,
  hasDatakuWork,
  isValidDatakuName,
  type ScheduleChip,
} from "@/domain/learning/dataku-choice";
import { DATAKU_SEEDS, DEFAULT_DATAKU, useDataku, type DatakuSector } from "@/domain/learning/dataku-store";
import {
  LESSON_42_TOTAL_STEPS,
  MONTHS,
  SCHEDULES,
  deskOf,
  figureOn,
  fittingSchedule,
  frontOf,
  nameOf,
  oldListOf,
  ownYear,
  pilesOf,
  runYear,
  yearOutcome,
  type DataId,
  type DataList,
  type Item,
  type OtherId,
  type OwnId,
  type PileItem,
  type ProgrammeId,
  type Schedule,
  type YearEvent,
} from "@/domain/learning/kelas-4-2";
import "./langkah-4-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/* ---------- Drawings, all on the same small piece of ground ---------- */

const GROUND = "M4 40 32 26l28 14-28 14Z";
const SHEET = "M14 30 38 18l14 24-24 12Z";

const OWN_ART: Readonly<Record<OwnId, ReactNode>> = {
  sumur: (
    <>
      <path d={GROUND} fill="#F0D9B5" />
      <path d="M20 32v9c0 3.4 5.4 6 12 6s12-2.6 12-6v-9Z" fill="#B8C6D6" />
      <ellipse cx="32" cy="32" rx="12" ry="6" fill="#009FE3" />
      <path d="M21 31V14M43 31V14" strokeWidth="2.6" />
      <path d="M32 14v13" />
      <path d="M29 25h6v5h-6Z" fill="#F59E0B" />
      <path d="M15 16 32 4l17 12Z" fill="#0073A8" />
    </>
  ),
  mataAir: (
    <>
      <path d={GROUND} fill="#BFE9DE" />
      <path d="M14 36 22 12l12-6 14 12 4 18-16 6Z" fill="#B8C6D6" />
      <path d="M34 6l2 36 16-6-4-18Z" fill="#7B8CA0" />
      <path d="M27 20c5 2 6 14 4 22l-8 4c3-8 1-18 4-26Z" fill="#009FE3" />
      <path d="M12 45c5-5 17-5 23-1-4 6-17 8-23 1Z" fill="#BAE6FD" />
    </>
  ),
  tangki: (
    <>
      <ellipse cx="17" cy="42" rx="4.5" ry="5.5" fill="#0E1A2B" />
      <ellipse cx="46" cy="42" rx="4.5" ry="5.5" fill="#0E1A2B" />
      <path d="M6 35h50v6H6Z" fill="#4A5B70" />
      <path d="M10 16h26c4 0 6 4 6 9.5s-2 9.5-6 9.5H10Z" fill="#009FE3" />
      <ellipse cx="10" cy="25.5" rx="4.5" ry="9.5" fill="#BAE6FD" />
      <path d="M44 20h8l6 9v8H44Z" fill="#FFC857" />
      <path d="M48 23h3.5l3.5 6h-7Z" fill="#EBF8FE" />
      <path d="M20 13h8v3h-8Z" fill="#0073A8" />
    </>
  ),
  saluran: (
    <>
      <path d={GROUND} fill="#BFE9DE" />
      <path d="M14 31 24 26l28 14-10 5Z" fill="#009FE3" />
      <path d="M14 31v7l28 14v-7Z" fill="#B8C6D6" />
      <path d="M42 45v7l10-5v-7Z" fill="#7B8CA0" />
      <path d="M27 34c-2-8 5-12 11-9 5 2 6 9 1 13Z" fill="#36B9A0" />
      <path d="M28 33l12-6M33 26l3 10" fill="none" />
    </>
  ),
  pipa: (
    <>
      <path d={GROUND} fill="#DCE5EE" />
      <path d="M22 24 36 31v16L22 40Z" fill="#FFFFFF" />
      <path d="M36 31 50 24v16l-14 7Z" fill="#EEF3F8" />
      <path d="M18 24 32 9l8 18-4 5Z" fill="#009FE3" />
      <path d="M32 9 46 8l8 15-18 9Z" fill="#0073A8" />
      <path d="M6 38h12v-6h6" fill="none" strokeWidth="6.5" />
      <path d="M6 38h12v-6h6" fill="none" stroke="#FFC857" strokeWidth="3.6" />
    </>
  ),
  jalan: (
    <>
      <path d={GROUND} fill="#BFE9DE" />
      <path d="M11 36.5 25 29.5l28 14-14 7Z" fill="#7B8CA0" />
      <path d="M20 34.5l5 2.5M42 45.5l4 2" stroke="#FFFFFF" strokeWidth="2.4" />
      <ellipse cx="33" cy="40" rx="6.5" ry="3.6" fill="#0E1A2B" />
      <path d="M42 34 46 16l4 18-4 2Z" fill="#F59E0B" />
      <path d="M44.5 24.5l1.5 1 1.5-1" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
    </>
  ),
  jembatan: (
    <>
      <path d={GROUND} fill="#BFE9DE" />
      <path d="M20 32l12-6 14 7-26 13-9-3Z" fill="#009FE3" />
      <path d="M8 27l20 10-4 4L8 33Z" fill="#D9A05B" />
      <path d="M36 41l20 7v5l-19-7Z" fill="#D9A05B" />
      <path d="M8 27l10-5 18 9-8 6ZM36 41l8-6 14 7-2 6Z" fill="#F0C48A" />
      <path d="M8 27V17l17 8v10M44 35V26l14 7v9" fill="none" strokeWidth="2" />
    </>
  ),
};

const OTHER_ART: Readonly<Record<OtherId, ReactNode>> = {
  warga: (
    <>
      <path d={GROUND} fill="#DCE5EE" />
      <path d="M15 42V29a7 7 0 0 1 14 0v13Z" fill="#6758E8" />
      <path d="M15 28c-1-13 3-18 7-18s8 5 7 18c-4 3-10 3-14 0Z" fill="#FFC857" />
      <circle cx="22" cy="20" r="4.5" fill="#F3D3B5" />
      <path d="M34 45V32a7 7 0 0 1 14 0v13Z" fill="#36B9A0" />
      <circle cx="41" cy="21" r="5.5" fill="#D9A679" />
      <path d="M35.5 19v-5c3.5-2 7.5-2 11 0v5c-3.5-1.5-7.5-1.5-11 0Z" fill="#0E1A2B" />
    </>
  ),
  hujan: (
    <>
      <path d={GROUND} fill="#BFE9DE" />
      <path d="M22 28l-3 8M32 29l-3 9M42 28l-3 8" stroke="#009FE3" strokeWidth="3" />
      <path d="M17 24a7 7 0 0 1 1-14 11 11 0 0 1 20-2 8.5 8.5 0 0 1 9 16Z" fill="#BAE6FD" />
    </>
  ),
  siswa: (
    <>
      <path d={GROUND} fill="#DCE5EE" />
      <path d="M26 14c0-8 13-8 13 0" fill="none" strokeWidth="2.6" />
      <path d="M18 20c0-6 5-8 14-8s14 2 14 8v24H18Z" fill="#E5484D" />
      <path d="M22 30h20v11H22Z" fill="#FF7970" />
      <path d="M22 34h20M32 32v5" fill="none" />
    </>
  ),
  balita: (
    <>
      <path d={GROUND} fill="#DCE5EE" />
      <path d="M23 22h18v22c0 4-18 4-18 0Z" fill="#FFFFFF" />
      <path d="M23 30h18v14c0 4-18 4-18 0Z" fill="#FFF8E6" />
      <path d="M22 17h20v6H22Z" fill="#009FE3" />
      <path d="M27 17c0-5 3-4 3-9 0-3 4-3 4 0 0 5 3 4 3 9Z" fill="#F0C48A" />
      <path d="M36 28h5M36 33h5M36 38h5" fill="none" />
    </>
  ),
  beras: (
    <>
      <path d={GROUND} fill="#DCE5EE" />
      <path d="M20 20c-6 8-6 18-2 25 8 3 20 3 28 0 4-7 4-17-2-25Z" fill="#F0D9B5" />
      <path d="M20 20c-2-4-2-7 0-9 7 2 17 2 24 0 2 2 2 5 0 9-7 2-17 2-24 0Z" fill="#F0C48A" />
      <path d="M32 40V29M32 33c-5 0-6-3-6-5 4 0 6 2 6 5ZM32 33c5 0 6-3 6-5-4 0-6 2-6 5Z" fill="#36B9A0" />
    </>
  ),
  hadir: (
    <>
      <path d={SHEET} fill="#FFFFFF" />
      <path d="M22 32l12-6M25 37l12-6M28 42l12-6" stroke="#7B8CA0" strokeWidth="2" />
      <path d="M40 40c1-6 4-6 3-1s3 3 4 0" fill="none" stroke="#0073A8" strokeWidth="2" />
      <path d="M52 14 44 31l-1 5 4-3 8-17Z" fill="#FFC857" />
    </>
  ),
  piket: (
    <>
      <path d={GROUND} fill="#DCE5EE" />
      <path d="M46 10 34 34" strokeWidth="3" />
      <path d="M36 28l-14 9 5 9 13-6 2-9Z" fill="#FFC857" />
      <path d="M26 35l4 9M31 32l4 10" fill="none" />
    </>
  ),
  kue: (
    <>
      <path d={GROUND} fill="#DCE5EE" />
      <path d="M12 30v8l20 10v-8ZM52 30v8L32 48v-8Z" fill="#FFFFFF" />
      <path d="M12 30 32 20l20 10-20 10Z" fill="#FFF8E6" />
      <path d="M22 29c0-4 10-9 13-7s-8 10-13 7Z" fill="#36B9A0" />
      <path d="M31 34c0-4 10-9 13-7s-8 10-13 7Z" fill="#F0C48A" />
    </>
  ),
};

const PROGRAMME_ART: Readonly<Record<ProgrammeId, ReactNode>> = {
  sumurBantuan: OWN_ART.sumur,
  pipaGratis: OWN_ART.pipa,
  jalanDarurat: OWN_ART.jalan,
};

const ART: Readonly<Record<YearEvent["about"], ReactNode>> = {
  ...OWN_ART,
  ...OTHER_ART,
  ...PROGRAMME_ART,
  list: (
    <>
      <path d={SHEET} fill="#FFFFFF" />
      <path d="M24 33.5l12-6M27 38.5l12-6M30 43.5l12-6" stroke="#7B8CA0" strokeWidth="2" />
      <path d="M19 34.5l2 1M22 39.5l2 1M25 44.5l2 1" stroke="#009FE3" strokeWidth="3" />
      <path d="M22 23l8-4 2 4-8 4Z" fill="#FFC857" />
    </>
  ),
};

function Art({ about }: { readonly about: YearEvent["about"] }) {
  return (
    <svg className="l42-art" viewBox="0 0 64 56" aria-hidden="true">
      <g {...INK}>{ART[about]}</g>
    </svg>
  );
}

/* ---------- The year that follows from the list ---------- */

const MONTH_MS = 500;
const DROUGHT = MONTHS.indexOf("Agustus");

/** The water tank drives through the year; what happened on the way stays readable. */
function Year({ events, month }: { readonly events: readonly YearEvent[]; readonly month: number }) {
  const over = month >= MONTHS.length;
  const here = Math.min(month, MONTHS.length - 1);
  const happened = events.filter((event) => event.month <= here);
  return (
    <div className="l42-year">
      <div className="l42-road" role="img" aria-label={over ? "Setahun sudah lewat" : `Sekarang ${MONTHS[here]}`}>
        <svg className="l42-sun" viewBox="0 0 24 24" style={{ left: `${((DROUGHT + 0.5) / 12) * 100}%` }}>
          <g {...INK} stroke="#B45309">
            <path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2 2M17.8 17.8l2 2M19.8 4.2l-2 2M6.2 17.8l-2 2" />
            <circle cx="12" cy="12" r="5" fill="#FFC857" />
          </g>
        </svg>
        <span className="l42-truck" style={{ transform: `translateX(${here * 100}%)` }}>
          <Art about="tangki" />
        </span>
        <div className="l42-months">
          {MONTHS.map((name, i) => {
            const inMonth = happened.filter((event) => event.month === i);
            let mark = "";
            if (inMonth.length > 0) mark = inMonth.some(({ trouble }) => trouble) ? "l42-month--trouble" : "l42-month--fine";
            return (
              <span key={name} className={`l42-month ${i <= here ? "l42-month--past" : ""} ${mark}`}>
                {name.slice(0, 3)}
              </span>
            );
          })}
        </div>
      </div>
      <ol className="l42-events" aria-label="Yang terjadi tahun itu" aria-live="polite">
        {happened.map(({ month: when, about, text, trouble }) => (
          <li key={`${when} ${about}`} className={trouble ? "l42-event--trouble" : ""}>
            <Art about={about} />
            <p>
              <strong>{MONTHS[when]}.</strong> {text}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

interface SentRow {
  readonly name: string;
  readonly yours: string;
  /** What fits, when the last test is over. */
  readonly fits?: string;
}

/** The list as it was sent, and beside it the one that fits. */
function SentList({ rows }: { readonly rows: readonly SentRow[] }) {
  const compared = rows.some(({ fits }) => fits !== undefined);
  return (
    <table className="l42-sent">
      <caption className="ila-sr-only">Daftar yang kamu kirim</caption>
      {compared ? (
        <thead>
          <tr>
            <td />
            <th scope="col">Daftarmu</th>
            <th scope="col">Menurut catatan</th>
          </tr>
        </thead>
      ) : null}
      <tbody>
        {rows.map(({ name, yours, fits }) => (
          <tr key={name} className={fits !== undefined && fits !== yours ? "l42-sent--other" : ""}>
            <th scope="row">{name}</th>
            <td>{yours}</td>
            {fits === undefined ? null : <td>{fits}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- Files, on the desk and on the list ---------- */

/** The places in the order in which they stand on the stage. */
const PLACES = ["desk", "list"] as const;
type Place = (typeof PLACES)[number];

function placeAt(event: Event, info: PanInfo): Place | null {
  const stage = (event.target as Element).closest(".l42-stage");
  const at = dropTargetAt(stage?.querySelectorAll("[data-place]"), info);
  return at === null ? null : PLACES[at];
}

/** A tap moves it to the other place; it can be dragged there as well, with a finger by its picture. */
function FileTile({
  id,
  place,
  onMove,
  onHover,
}: {
  readonly id: DataId;
  readonly place: Place;
  readonly onMove: () => void;
  readonly onHover: (place: Place | null) => void;
}) {
  const dragged = useRef(false);
  const controls = useDragControls();
  const name = nameOf(id);
  return (
    <motion.button
      type="button"
      className="l42-file"
      aria-label={place === "desk" ? `Taruh ${name} di daftar, ${frontOf(id)}` : `Keluarkan ${name} dari daftar`}
      drag
      dragControls={controls}
      dragListener={false}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.04, zIndex: 20 }}
      onPointerDown={(event) => {
        dragged.current = false;
        // The rest of the file has to let the page scroll: together they fill the screen of a phone
        if (event.pointerType === "mouse" || (event.target as Element).closest(".l42-art")) controls.start(event);
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(placeAt(event, info))}
      onDragEnd={(event, info) => {
        const to = placeAt(event, info);
        onHover(null);
        if (to !== null && to !== place) onMove();
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onMove();
      }}
    >
      <Art about={id} />
      <span>
        <strong>{name}</strong>
        <small>{frontOf(id)}</small>
      </span>
      {place === "list" ? (
        <svg className="l42-out" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ) : null}
    </motion.button>
  );
}

function ScheduleChoice({
  name,
  value,
  onChange,
}: {
  readonly name: string;
  readonly value: Schedule | null;
  readonly onChange: (schedule: Schedule) => void;
}) {
  return (
    <div className="l42-schedule" role="group" aria-label={`Jadwal ${name}`}>
      {SCHEDULES.map((schedule) => (
        <button key={schedule} type="button" aria-pressed={value === schedule} onClick={() => onChange(schedule)}>
          {schedule}
        </button>
      ))}
    </div>
  );
}

/** Screen 1 and 3: files on a desk above the list. With `notes` every row on the list has a schedule. */
function DeskAndList({
  items,
  list,
  notes,
  onChange,
}: {
  readonly items: readonly Item[];
  readonly list: DataList;
  readonly notes?: readonly string[];
  readonly onChange: (list: DataList) => void;
}) {
  const [over, setOver] = useState<Place | null>(null);
  const listed = (id: DataId) => list.some((row) => row.id === id);
  const file = (id: DataId, place: Place) => (
    <FileTile
      key={id}
      id={id}
      place={place}
      onHover={setOver}
      onMove={() =>
        onChange(place === "desk" ? [...list, { id, schedule: null }] : list.filter((row) => row.id !== id))
      }
    />
  );
  return (
    <>
      <div className={`l42-desk ${over === "desk" ? "l42-desk--over" : ""}`} data-place="desk" role="group" aria-label="Meja">
        {notes?.map((note) => (
          <p key={note} className="l42-note">
            {note}
          </p>
        ))}
        {items.map(({ id }) => {
          if (!listed(id)) return file(id, "desk");
          // The place stays empty, so that the next tap does not land on another file
          return notes ? null : <span key={id} className="l42-gap" />;
        })}
      </div>
      <div className={`l42-list ${over === "list" ? "l42-list--over" : ""}`} data-place="list" role="group" aria-label="Daftar">
        <h2>{notes ? "Daftar tahun lalu dari Dinas PU" : "Daftar Dinas PU untuk tahun depan"}</h2>
        {list.length === 0 ? <p>Ketuk berkas, atau tarik ke sini.</p> : null}
        <ul>
          {list.map(({ id, schedule }) => (
            <li key={id}>
              {file(id, "list")}
              {notes ? (
                <ScheduleChoice
                  name={nameOf(id)}
                  value={schedule}
                  onChange={(next) => onChange(list.map((row) => (row.id === id ? { id, schedule: next } : row)))}
                />
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** Screen 2: three data on the list, each with the pile of forms of last year. */
function Piles({
  items,
  list,
  onChange,
}: {
  readonly items: readonly PileItem[];
  readonly list: DataList;
  readonly onChange: (list: DataList) => void;
}) {
  const [open, setOpen] = useState<OwnId | null>(null);
  return (
    <ul className="l42-piles">
      {items.map(({ id, forms }) => {
        const name = nameOf(id);
        return (
          <li key={id}>
            <div className="l42-pile-head">
              <Art about={id} />
              <h2>{name}</h2>
              <button
                type="button"
                className="l42-pile"
                aria-label={`Formulir ${name}`}
                aria-expanded={open === id}
                onClick={() => setOpen(open === id ? null : id)}
              >
                {open === id ? "Tutup" : "Lihat formulir"}
              </button>
            </div>
            {open === id ? (
              <ol className="l42-forms" aria-label={`Formulir ${name} tahun lalu`}>
                {forms.map((month) => (
                  <li key={month}>
                    <strong>{MONTHS[month]}</strong>
                    {figureOn(id, month)}
                  </li>
                ))}
              </ol>
            ) : null}
            <ScheduleChoice
              name={name}
              value={list.find((row) => row.id === id)?.schedule ?? null}
              onChange={(schedule) => onChange(list.map((row) => (row.id === id ? { id, schedule } : row)))}
            />
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Screen 4: the data of the own office ---------- */

/** On a phone the question opens below thirteen cards, out of sight. */
function bringIntoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "center" });
}

function OwnDataPicker({
  opdName,
  chosen,
  name,
  asking,
  onChoose,
  onKeep,
  onReplace,
  onRename,
}: {
  readonly opdName: string;
  /** Null as long as the learner has no Dataku. */
  readonly chosen: DatakuSector | null;
  readonly name: string;
  /** Taking this one would erase what the learner wrote. */
  readonly asking: DatakuSector | null;
  readonly onChoose: (sector: DatakuSector) => void;
  readonly onKeep: () => void;
  readonly onReplace: (sector: DatakuSector) => void;
  readonly onRename: (name: string) => void;
}) {
  const own = findOwnSector(opdName);
  const [showAll, setShowAll] = useState(own === null);
  const sectors = DATAKU_SECTOR_ORDER.filter((sector) => showAll || sector === own || sector === chosen).sort(
    (a, b) => Number(b === own) - Number(a === own)
  );
  return (
    <>
      <div className="l42-sectors" role="radiogroup" aria-label="Pilih Dataku">
        {sectors.map((sector) => (
          <button
            key={sector}
            type="button"
            role="radio"
            aria-checked={sector === chosen}
            className="l42-sector"
            onClick={() => onChoose(sector)}
          >
            <span>{sector === own ? "Data OPD-mu" : SECTOR_LABELS[sector]}</span>
            <strong>{DATAKU_SEEDS[sector].name}</strong>
          </button>
        ))}
      </div>
      {showAll ? null : (
        <button type="button" className="l42-more" onClick={() => setShowAll(true)}>
          Lihat data OPD lain
        </button>
      )}
      {asking ? (
        <section key={asking} ref={bringIntoView} className="l42-ask" role="alert" aria-label="Ganti Dataku">
          <h2>Ganti Dataku?</h2>
          <p>
            Semua isianmu untuk <strong>{name.trim() || "Dataku ini"}</strong> akan dihapus: nama, jadwal, Standar Data,
            dan metadata.
          </p>
          <div>
            <button type="button" onClick={onKeep}>
              Tetap pakai yang sekarang
            </button>
            <button type="button" onClick={() => onReplace(asking)}>
              Ganti ke {DATAKU_SEEDS[asking].name}
            </button>
          </div>
        </section>
      ) : null}
      {chosen && !asking ? (
        <div className="l42-name">
          <label htmlFor="l42-name">Nama data</label>
          <input
            id="l42-name"
            type="text"
            autoComplete="off"
            value={name}
            aria-describedby="l42-name-hint"
            onChange={(event) => onRename(event.target.value)}
          />
          <p id="l42-name-hint" aria-live="polite">
            {isValidDatakuName(name)
              ? "Ubah kalau di kantormu namanya lain."
              : "Tulis nama yang menyebut apa yang dihitung, supaya orang lain bisa menemukannya."}
          </p>
        </div>
      ) : null}
    </>
  );
}

function OwnSchedule({
  name,
  madeEvery,
  schedule,
  onMade,
  onSchedule,
}: {
  readonly name: string;
  readonly madeEvery: ScheduleChip | null;
  readonly schedule: ScheduleChip | null;
  readonly onMade: (schedule: ScheduleChip) => void;
  readonly onSchedule: (schedule: ScheduleChip) => void;
}) {
  return (
    <>
      <fieldset className="l42-question">
        <legend>Bagaimana angka “{name}” dibuat di kantormu?</legend>
        <div className="l42-sources">
          {DATA_SOURCE_OPTIONS.map((option) => (
            <button
              key={option.schedule}
              type="button"
              aria-pressed={madeEvery === option.schedule}
              onClick={() => onMade(option.schedule)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="l42-question">
        <legend>Seberapa sering angkanya diperbarui di daftar?</legend>
        <div className="l42-chips">
          {SCHEDULE_CHIPS.map((chip) => (
            <button key={chip} type="button" aria-pressed={schedule === chip} onClick={() => onSchedule(chip)}>
              {chip}
            </button>
          ))}
        </div>
      </fieldset>
    </>
  );
}

/* ---------- Summary ---------- */

/** A list with three rows; each row is renewed in the months in which its figure is new. */
function SummaryArt() {
  const rows = [
    { name: "Sumur bor", months: MONTHS.map((_, month) => month) },
    { name: "Saluran", months: [2, 5, 8, 11] },
    { name: "Pipa", months: [11] },
  ];
  return (
    <svg
      className="l42-summary-art"
      viewBox="0 0 440 170"
      role="img"
      aria-label="Daftar dengan tiga data. Sumur bor diperbarui tiap bulan, saluran tiap tiga bulan, dan pipa sekali setahun."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M24 26 34 16h386v128l-10 10Z" fill="#0073A8" />
        <path d="M24 26h386v128H24Z" fill="#FFFFFF" />
        <path d="M24 26h386v22H24Z" fill="#BAE6FD" />
        <path d="M24 83h386M24 118h386" stroke="#DCE5EE" />
      </g>
      {rows.map(({ name, months }, i) => (
        <g key={name}>
          <text x="38" y={71 + i * 35} fontSize="16" fontWeight="700" fill="#0E1A2B">
            {name}
          </text>
          {MONTHS.map((month, at) => (
            <rect
              key={month}
              x={142 + at * 21.5}
              y={57 + i * 35}
              width="16"
              height="18"
              rx="4"
              fill={months.includes(at) ? "#009FE3" : "#EEF3F8"}
              stroke={months.includes(at) ? "#0E1A2B" : "#DCE5EE"}
              strokeWidth="1.4"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, the list of the learner, and how far the year has come. */
interface Work {
  readonly round: number;
  readonly list: DataList;
  /** Null as long as the list has not been sent; 12 when the year is over. */
  readonly month: number | null;
}

function newWork(step: number, round: number): Work {
  let list: DataList = [];
  if (step === 1) list = pilesOf(round).map(({ id }) => ({ id, schedule: null }));
  if (step === 2) list = oldListOf(round).list;
  return { round, list, month: null };
}
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_42_TOTAL_STEPS }, (_, step) => newWork(step, 0));
const NOT_LISTED = "tidak didaftar";

export function Langkah42({
  title,
  opdName,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly opdName: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-4-2", LESSON_42_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const [works, setWorks] = useState(FIRST_WORK);

  // Screen 4. What is typed here goes into Dataku only when the learner goes on.
  const [dataku, updateDataku] = useDataku();
  const hasDataku = dataku !== DEFAULT_DATAKU;
  const [filling, setFilling] = useState<"data" | "schedule">("data");
  const [asking, setAsking] = useState<DatakuSector | null>(null);
  const [typedName, setTypedName] = useState<string | null>(null);
  const [madeEvery, setMadeEvery] = useState<ScheduleChip | null>(null);
  const [pickedSchedule, setPickedSchedule] = useState<ScheduleChip | null>(null);
  const name = typedName ?? dataku.name;
  const ownSchedule = pickedSchedule ?? SCHEDULE_CHIPS.find((chip) => chip === dataku.schedule) ?? null;

  const save = () => {
    completeLangkah(4, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const { round, list, month } = work;
  const running = month !== null && month < MONTHS.length;
  const over = month === MONTHS.length;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(
      () => setWorks((now) => now.map((one, i) => (i === step ? { ...one, month: month + 1 } : one))),
      MONTH_MS
    );
    return () => clearTimeout(timer);
  }, [running, month, step]);

  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });

  // The year is drawn at the top of the stage; on a phone the learner may have scrolled down
  const run = () => {
    change({ month: reducedMotion ? MONTHS.length : 0 });
    toTop();
  };

  const nextRound = () => {
    change(newWork(step, round + 1));
    toTop();
  };

  const fill = (part: typeof filling) => {
    change({ month: null });
    setFilling(part);
    toTop();
  };

  const takeSector = (sector: DatakuSector) => {
    setAsking(null);
    setTypedName(null);
    setMadeEvery(null);
    setPickedSchedule(null);
    updateDataku(buildDatakuSelection(sector));
  };

  const chooseSector = (sector: DatakuSector) => {
    if (hasDataku && sector === dataku.sector) setAsking(null);
    else if (hasDataku && hasDatakuWork(buildDatakuRenamed(dataku, name))) setAsking(sector);
    else takeSector(sector);
  };

  const finish = () => {
    updateDataku({ ...dataku, name: name.trim(), schedule: ownSchedule ?? "", daftarDataFilled: true });
    clearStep();
    setIsCompleteView(true);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one, i) => newWork(i, one.round + 1)));
    setFilling("data");
    setTypedName(null);
    setMadeEvery(null);
    setPickedSchedule(null);
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string };
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Jalankan tahunnya";
  let primaryDisabled = false;
  let onPrimary = run;
  let events: readonly YearEvent[] = [];
  let sent: readonly SentRow[] = [];
  let screen: ReactNode;

  /** The button while the year runs, and the result card and the button after it. */
  const judge = (right: IlaDockFeedback, retryLabel: string, onRetry: () => void, nextLabel: string, onNext: () => void) => {
    if (running) {
      primaryLabel = "Lewati ke Desember";
      primaryDisabled = false;
      onPrimary = () => change({ month: MONTHS.length });
    }
    if (!over) return;
    const outcome = yearOutcome(events);
    primaryDisabled = false;
    feedback = outcome ? { kind: "wrong", label: outcome.label, whyText: outcome.why } : right;
    primaryLabel = outcome ? retryLabel : nextLabel;
    onPrimary = outcome ? onRetry : onNext;
  };
  const toNextScreen = () => setStep(step + 1);

  if (step === 0) {
    const items = deskOf(round);
    events = runYear(items, list);
    sent = list.map(({ id }) => ({ name: nameOf(id), yours: frontOf(id) }));
    instruction = {
      task: "Susun daftar data untuk tahun depan.",
      how: "Sekarang Oktober, dan kamu bekerja di Dinas PU. Taruh berkas di daftar, lalu lihat apa yang terjadi setahun kemudian.",
    };
    primaryDisabled = list.length === 0;
    hint = {
      explain: "Tulisan kecil di bawah nama berkas menunjukkan siapa yang membuatnya. Kantor lain juga mendaftarkan datanya sendiri. Daftarmu dibaca orang yang mencari angka.",
      ask: "Siapa yang mencatat berkas ini, dan apakah ada yang akan mencari angkanya di daftarmu?",
    };
    judge(
      {
        kind: "right",
        label: "Semua yang mencari langsung menemukan.",
        whyText: "Isi daftarmu: data yang dicatat petugasmu sendiri, dan semuanya ada.",
        term: {
          lead: "Untuk data itu kantormu menjadi",
          name: "Produsen Data",
          note: "Yang didaftarkan adalah data yang dihasilkan kantormu sesuai tugasnya.",
        },
      },
      "Coba dengan meja baru",
      nextRound,
      "Lanjut",
      toNextScreen
    );
    screen = <DeskAndList items={items} list={list} onChange={(next) => change({ list: next })} />;
  } else if (step === 1) {
    const items = pilesOf(round);
    events = runYear(items, list);
    sent = list.map(({ id, schedule }) => ({ name: nameOf(id), yours: schedule ?? "" }));
    instruction = {
      task: "Tentukan kapan tiap angka diperbarui.",
      how: "Pilih jadwal untuk ketiga data, lalu jalankan tahunnya. Formulir tahun lalu masih ada di mejamu.",
    };
    primaryDisabled = list.some(({ schedule }) => schedule === null);
    hint = {
      explain: "Ketuk “Lihat formulir”. Tiap formulir berarti ada angka baru di bulan itu. “Triwulanan” artinya tiap tiga bulan, “Semesteran” tiap enam bulan.",
      ask: "Dalam setahun, berapa kali angka barunya ada?",
    };
    judge(
      {
        kind: "right",
        label: "Angka di daftar selalu yang terbaru.",
        whyText: "Tiap kali petugasmu mengisi formulir baru, daftarnya ikut diperbarui.",
        term: {
          lead: "Seberapa sering angkanya diperbarui namanya",
          name: "Jadwal pemutakhiran",
          note: "Jadwalnya mengikuti kapan angka barunya ada.",
        },
      },
      "Coba data yang lain",
      nextRound,
      "Lanjut",
      toNextScreen
    );
    screen = <Piles key={round} items={items} list={list} onChange={(next) => change({ list: next })} />;
  } else if (step === 2) {
    const { items, notes } = oldListOf(round);
    events = runYear(items, list);
    const wrong = over && yearOutcome(events) !== null;
    sent = wrong
      ? items.map((item) => ({
          name: nameOf(item.id),
          yours: list.find(({ id }) => id === item.id)?.schedule ?? NOT_LISTED,
          fits: fittingSchedule(item) ?? NOT_LISTED,
        }))
      : list.map(({ id, schedule }) => ({ name: nameOf(id), yours: schedule ?? "" }));
    instruction = {
      task: "Kirim daftar untuk tahun depan.",
      how: "Setahun sudah lewat, dan daftar tahun lalu masih ada. Kamu boleh mengubahnya sebelum dikirim ke Diskominfo.",
    };
    primaryLabel = "Kirim daftarnya";
    primaryDisabled = list.length === 0 || list.some(({ schedule }) => schedule === null);
    hint = {
      explain: "Cocokkan tiap catatan di meja dengan daftarnya. Yang tidak disebut di catatan berarti tetap. Ketuk berkas untuk memasukkan atau mengeluarkannya, dan ganti jadwalnya kalau perlu.",
      ask: "Apakah petugasmu masih mencatat data ini, dan seberapa sering?",
    };
    judge(
      {
        kind: "right",
        label: "Daftarmu cocok dengan keadaan sekarang.",
        whyText: "Yang dicatat petugasmu ada di daftar, dan yang sudah pindah atau selesai tidak lagi.",
        term: {
          lead: "Daftar yang disusun lagi tiap tahun ini namanya",
          name: "Daftar Data",
          note: "Diskominfo memeriksanya, dan bupati menetapkannya.",
        },
      },
      "Coba tahun yang lain",
      nextRound,
      "Lanjut",
      toNextScreen
    );
    screen = <DeskAndList items={items} list={list} notes={notes} onChange={(next) => change({ list: next })} />;
  } else {
    if (madeEvery && ownSchedule) events = ownYear(name.trim(), madeEvery, ownSchedule);
    sent = [{ name: name.trim(), yours: ownSchedule ?? "" }];
    instruction = {
      task: "Daftarkan satu data kantormu.",
      how: "Sekarang data sungguhan. Pilih satu, periksa namanya, lalu isi jadwalnya.",
    };
    if (filling === "data") {
      primaryLabel = "Isi jadwalnya";
      primaryDisabled = !hasDataku || asking !== null || !isValidDatakuName(name);
      onPrimary = () => fill("schedule");
    } else {
      primaryDisabled = madeEvery === null || ownSchedule === null;
    }
    hint = {
      explain: "Jawab pertanyaan pertama menurut kebiasaan di kantormu, bukan yang terdengar paling bagus. Jadwal di daftar mengikuti kebiasaan itu.",
      ask: "Kapan kantormu punya angka baru untuk data ini?",
    };
    judge(
      {
        kind: "right",
        label: "Yang mencari datamu menemukan angka terbaru.",
        whyText: "Data ini sekarang jadi Dataku. Kamu memakainya lagi di pelajaran berikutnya.",
      },
      "Ubah isianku",
      () => fill("schedule"),
      "Lihat ringkasan",
      finish
    );
    screen =
      filling === "data" ? (
        <OwnDataPicker
          opdName={opdName}
          chosen={hasDataku ? dataku.sector : null}
          name={name}
          asking={asking}
          onChoose={chooseSector}
          onKeep={() => setAsking(null)}
          onReplace={takeSector}
          onRename={setTypedName}
        />
      ) : (
        <OwnSchedule
          name={name.trim()}
          madeEvery={madeEvery}
          schedule={ownSchedule}
          onMade={setMadeEvery}
          onSchedule={setPickedSchedule}
        />
      );
  }

  const goBack = () => {
    if (step === 3 && month !== null) fill("schedule");
    else if (step === 3 && filling === "schedule") fill("data");
    else setStep(step - 1);
  };

  return (
    <IlaShell
      title={title}
      stepId="4.2"
      resultCard
      currentStep={step}
      totalSteps={LESSON_42_TOTAL_STEPS}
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
          conceptTitle="Daftar Data"
          visual={<SummaryArt />}
          ruleText="Daftarkan data yang dihasilkan kantormu sesuai tugasnya. Jadwal pemutakhirannya mengikuti kapan angka barunya ada, dan daftarnya disusun lagi tiap tahun."
          conceptNote={
            <>
              Diskominfo memeriksa daftarnya, dan bupati menetapkannya. <strong>Jadwal Rilis</strong> adalah hal lain:
              kapan angkanya diterbitkan secara resmi.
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
        <section className="ila-card l42-stage" aria-label="Daftar data">
          {month === null ? (
            screen
          ) : (
            <>
              <Year events={events} month={month} />
              <SentList rows={sent} />
            </>
          )}
        </section>
      )}
    </IlaShell>
  );
}
