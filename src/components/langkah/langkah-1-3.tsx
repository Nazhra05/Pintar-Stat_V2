"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  KECAMATAN,
  LESSON_13_TOTAL_STEPS,
  NOTHING_HANDED_OUT,
  OFFICE_CODES,
  OFFICE_CODE_LIST,
  boxArrives,
  boxCaseOf,
  boxOutcome,
  countGlasses,
  glassesCaseOf,
  glassesOutcome,
  handOut,
  leftBehind,
  packetResult,
  packetsOf,
  placeOf,
  readCode,
  searchRows,
  seesClearly,
  vanCaseOf,
  vanOutcome,
  type BoxCase,
  type GlassesCase,
  type Handout,
  type ListRow,
  type Office,
  type Packet,
  type PacketId,
  type Pupil,
  type VanCase,
} from "@/domain/learning/kelas-1-3";
import { CARD } from "./cards/card-1-3";
import "./langkah-1-3.css";

/* ---------- Pictures ---------- */

type Point = readonly [x: number, y: number];

/** From a place on the floor (along, across, up) to the picture. The truck and the boxes were made in the same view. */
function iso(a: number, b: number, up: number): Point {
  return [(a - b) * 0.866, (a + b) * 0.5 - up];
}

type BoxColor = "blue" | "yellow" | "white";
const boxPicture = (color: BoxColor) => `glasses-box-${color}`;

/** A box around its middle, with its text on the lid. */
function Box({ at: [x, y], text, color }: { readonly at: Point; readonly text: string; readonly color: BoxColor }) {
  return (
    <>
      <image href={sceneSrc(boxPicture(color))} x={x - 22} y={y - 22} width="44" height="44" />
      <text x={x} y={y - 3.9} fontSize="11.5" fontWeight="700" textAnchor="middle" fill="#0E1A2B">
        {text}
      </text>
    </>
  );
}

function GlassesArt() {
  return <Scene className="l13-glasses-art" name="glasses" width={192} height={96} />;
}

const GIRLS = ["Nayla", "Dinda", "Syifa", "Shifa", "Laras", "Intan", "Aisyah", "Aisya"];
const isGirl = ({ name }: Pupil) => GIRLS.includes(name.split(" ")[0]);

const GIRL_LOOKS: readonly PersonName[] = ["girl-white-scarf", "girl-bun", "girl-blue-scarf", "girl-brown-bun"];
const BOY_LOOKS: readonly PersonName[] = ["boy-dark-hair", "boy-side-parting", "boy-peci", "boy-brown-hair"];

/** Counted among the girls or the boys of the class, so two with the same name never look the same. */
function lookOf(children: readonly Pupil[], child: number): PersonName {
  const girl = isGirl(children[child]);
  const before = children.slice(0, child).filter((other) => isGirl(other) === girl).length;
  return (girl ? GIRL_LOOKS : BOY_LOOKS)[before % 4];
}

function ChildArt({ look, mood, wearing }: { readonly look: PersonName; readonly mood: Mood; readonly wearing: boolean }) {
  return (
    <span className="l13-child-art">
      <Person name={look} mood={mood} />
      {wearing ? <Scene className="l13-put-on" name="glasses-worn" width={240} height={288} /> : null}
    </span>
  );
}

/** The blackboard; `blurred` is how a child sees it who has not got the right glasses. */
function BoardArt({ wide = false, blurred = false }: { readonly wide?: boolean; readonly blurred?: boolean }) {
  const width = wide ? 220 : 66;
  return (
    <svg className="l13-board" viewBox={`0 0 ${width} 50`} aria-hidden="true">
      <image href={sceneSrc(wide ? "blackboard" : "blackboard-small")} width={width} height="50" />
      <text
        className={blurred ? "l13-blurred" : undefined}
        x={width / 2}
        y="33"
        fontSize="22"
        fontWeight="700"
        textAnchor="middle"
        fill="#FFFFFF"
      >
        {wide ? "8 + 5 = 13" : "8+5"}
      </text>
    </svg>
  );
}

/* ---------- Screen 1 ---------- */

function targetAt(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l13-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-child]"), info);
}

/** A pair of glasses: tap it and then a child, or drag it there. With `wearer`, a tap takes it back. */
function GlassesTile({
  pair,
  held,
  locked,
  wearer,
  onTap,
  onLift,
  onHover,
  onDrop,
}: {
  readonly pair: Pupil;
  readonly held: boolean;
  readonly locked: boolean;
  readonly wearer?: Pupil;
  readonly onTap: () => void;
  readonly onLift: () => void;
  readonly onHover: (child: number | null) => void;
  readonly onDrop: (child: number | null) => void;
}) {
  const dragged = useRef(false);
  const name = `kacamata ${pair.name}, nomor ${pair.number}`;
  return (
    <motion.button
      type="button"
      className={`l13-tile ${wearer ? "l13-tile--worn" : ""}`}
      aria-label={wearer ? `Ambil kembali ${name}, dari ${wearer.name}, nomor ${wearer.number}` : `Pegang ${name}`}
      aria-pressed={wearer ? undefined : held}
      disabled={locked}
      drag={!locked}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 20 }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
        onLift();
      }}
      onDrag={(event, info) => onHover(targetAt(event, info))}
      onDragEnd={(event, info) => onDrop(targetAt(event, info))}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      {wearer ? null : <GlassesArt />}
      <span>
        <strong>{pair.name}</strong>
        <small>{pair.number}</small>
      </span>
    </motion.button>
  );
}

function GlassesScreen({
  current,
  handout,
  sent,
  onHandOut,
}: {
  readonly current: GlassesCase;
  readonly handout: Handout;
  readonly sent: boolean;
  readonly onHandOut: (pair: number, child: number | null) => void;
}) {
  const [held, setHeld] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const give = (pair: number, child: number | null) => {
    if (child !== null) onHandOut(pair, child);
    setHeld(null);
    setOver(null);
  };
  const tile = (pair: number, wearer?: Pupil) => (
    <GlassesTile
      key={current.glasses[pair].number}
      pair={current.glasses[pair]}
      held={held === pair}
      locked={sent}
      wearer={wearer}
      onTap={() => (wearer ? onHandOut(pair, null) : setHeld(held === pair ? null : pair))}
      onLift={() => setHeld(pair)}
      onHover={setOver}
      onDrop={(child) => give(pair, child)}
    />
  );

  return (
    <section className="ila-card l13-stage" aria-label="Kelas dan kacamatanya">
      <div className="l13-class">
        {sent ? null : (
          <div className="l13-class-board">
            <BoardArt wide />
          </div>
        )}
        {current.children.map((child, i) => {
          const pair = handout.indexOf(i);
          const clear = seesClearly(current, handout, i);
          let mood: Mood = "usual";
          if (sent) mood = clear ? "glad" : "worried";
          return (
            <div
              key={child.number}
              data-child={i}
              className={`l13-child ${over === i ? "l13-child--over" : ""}`}
              role="group"
              aria-label={`${child.name}, nomor ${child.number}${
                sent ? `, melihat papan dengan ${clear ? "jelas" : "buram"}` : ""
              }`}
            >
              {sent ? (
                <div className={`l13-view ${clear ? "" : "l13-view--blurred"}`} style={{ animationDelay: `${i * 90}ms` }}>
                  <BoardArt blurred={!clear} />
                </div>
              ) : null}
              <ChildArt look={lookOf(current.children, i)} mood={mood} wearing={pair >= 0} />
              <strong>{child.name}</strong>
              <small>{child.number}</small>
              <div className="l13-slot">{pair >= 0 ? tile(pair, child) : null}</div>
              {held !== null && !sent ? (
                <button
                  type="button"
                  className="l13-give"
                  aria-label={`Berikan ke ${child.name}, nomor ${child.number}`}
                  onClick={() => give(held, i)}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="l13-tray" role="group" aria-label="Kacamata di meja">
        {current.glasses.map((pair, i) =>
          handout[i] === null ? tile(i) : <span key={pair.number} className="l13-tile-gone" />
        )}
      </div>
    </section>
  );
}

/* ---------- Screen 2 ---------- */

/** Boxes on the van and, once it has left, the ones that should have been on it. */
function VanArt({
  current,
  loaded,
}: {
  readonly current: VanCase;
  /** Null until the van leaves. */
  readonly loaded: readonly ListRow[] | null;
}) {
  const left = loaded ? leftBehind(current, loaded) : [];
  const place = KECAMATAN[current.target];
  return (
    <svg
      className="l13-van"
      viewBox="0 0 360 128"
      role="img"
      aria-label={
        loaded
          ? `Mobil ke ${place} membawa ${countGlasses(loaded)} kacamata. Tertinggal ${countGlasses(left)} kacamata untuk ${place}.`
          : `Mobil ke ${place}, masih kosong.`
      }
    >
      {left.map((row, i) => (
        <g key={row.written} className="l13-left" transform={`translate(${36 + i * 48} 78)`}>
          <Box at={iso(10.5, 10.5, 7.9)} text={String(row.glasses)} color="white" />
          <rect x="-23" y="-22" width="46" height="50" rx="10" fill="none" stroke="#F59E0B" strokeWidth="2.6" />
        </g>
      ))}
      <g transform="translate(236 46)">
        <image href={sceneSrc("glasses-truck-bed")} x="-63" y="-40" width="170" height="120" />
        {loaded?.map((row, i) => (
          <g key={row.written} className="l13-loaded" style={{ animationDelay: `${i * 110}ms` }}>
            <Box
              at={iso(11.5 + Math.floor(i / 2) * 23, 11.5 + (i % 2) * 22, 17.9)}
              text={String(row.glasses)}
              color={row.code === current.target ? "blue" : "yellow"}
            />
          </g>
        ))}
        <image href={sceneSrc("glasses-truck-cab")} x="-63" y="-40" width="170" height="120" />
      </g>
    </svg>
  );
}

function VanScreen({
  current,
  search,
  found,
  sent,
  onSearch,
}: {
  readonly current: VanCase;
  readonly search: string;
  readonly found: readonly ListRow[];
  readonly sent: boolean;
  readonly onSearch: (text: string) => void;
}) {
  return (
    <section className="ila-card l13-stage" aria-label="Mobil dan daftar kacamata">
      <div className="l13-road">
        <p>
          Mobil ini ke <strong>{KECAMATAN[current.target]}</strong> <small>{current.target}</small>
        </p>
        <VanArt current={current} loaded={sent ? found : null} />
      </div>
      <div className="l13-list">
        <label htmlFor="l13-search">Cari di daftar</label>
        <input
          id="l13-search"
          className="l13-input"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={30}
          value={search}
          disabled={sent}
          onChange={(event) => onSearch(event.target.value)}
        />
        <div className="l13-rows" aria-live="polite">
          <table>
            <thead>
              <tr>
                <th scope="col">Kecamatan</th>
                <th scope="col">Kode</th>
                <th scope="col">Kacamata</th>
              </tr>
            </thead>
            <tbody>
              {found.map(({ written, code, glasses }) => (
                <tr key={written}>
                  <th scope="row">{written}</th>
                  <td>{code}</td>
                  <td>{glasses}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {found.length === 0 ? <p>Tidak ada yang cocok.</p> : null}
        </div>
      </div>
    </section>
  );
}

/* ---------- Screen 3 ---------- */

function SchoolArt({ code }: { readonly code: string }) {
  return (
    <svg className="l13-school-art" viewBox="0 0 72 60" aria-hidden="true">
      <image href={sceneSrc("school")} width="72" height="60" />
      <rect x="16" y="20" width="28" height="18" rx="4" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.4" />
      <text x="30" y="33.8" fontSize="14" fontWeight="700" textAnchor="middle" fill="#0E1A2B">
        {code}
      </text>
    </svg>
  );
}

function BoxArt({ code }: { readonly code: string }) {
  return (
    <svg className="l13-box-art" viewBox="-20 -20 40 40" aria-hidden="true">
      <Box at={[0, 0]} text={code} color="yellow" />
    </svg>
  );
}

/** The code lists of the two offices, each behind its own button. */
function CodeLists({
  offices,
  open,
  onToggle,
}: {
  readonly offices: readonly Office[];
  readonly open: readonly Office[];
  readonly onToggle: (office: Office) => void;
}) {
  return (
    <div className="l13-codes">
      {offices.map((office) => {
        const isOpen = open.includes(office);
        return (
          <div key={office}>
            <button type="button" className="l13-codes-button" aria-expanded={isOpen} onClick={() => onToggle(office)}>
              <span>Kode {office}</span>
              <svg viewBox="0 0 12 8" aria-hidden="true">
                <path d="M1.5 1.5 6 6l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
            {isOpen ? (
              <ul aria-label={`Kode ${office}`}>
                {OFFICE_CODES[office].map((place, i) => (
                  <li key={place}>
                    <strong>{OFFICE_CODE_LIST[i]}</strong> {place}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function BoxScreen({
  current,
  typed,
  sent,
  lists,
  onType,
}: {
  readonly current: BoxCase;
  readonly typed: readonly string[];
  readonly sent: boolean;
  readonly lists: ReactNode;
  readonly onType: (box: number, code: string) => void;
}) {
  const { from, to, glasses } = current;
  return (
    <section className="ila-card l13-stage" aria-label="Kotak dan sekolah tujuannya">
      <div className="l13-four l13-schools">
        {OFFICE_CODE_LIST.map((code) => {
          const boxes = sent ? glasses.flatMap((_, box) => (readCode(typed[box]) === code ? [box] : [])) : [];
          return (
            <div key={code} role="group" aria-label={`Sekolah berkode ${code}${sent ? `, ${placeOf(to, code)}` : ""}`}>
              <SchoolArt code={code} />
              <p>{sent ? placeOf(to, code) : null}</p>
              {boxes.map((box) => (
                <p
                  key={box}
                  className={`l13-came ${boxArrives(current, box, code) ? "" : "l13-came--astray"}`}
                  style={{ animationDelay: `${box * 110}ms` }}
                >
                  dapat kotak {OFFICE_CODES[from][box]}
                </p>
              ))}
            </div>
          );
        })}
      </div>
      <p className="l13-ask">Tiap kotak ke sekolah berkode berapa?</p>
      <div className="l13-four">
        {glasses.map((count, box) => (
          <div key={box} role="group" aria-label={`Kotak ${OFFICE_CODE_LIST[box]}`}>
            <BoxArt code={OFFICE_CODE_LIST[box]} />
            <p>{count} kacamata</p>
            <input
              className="l13-input"
              aria-label={`Kirim kotak ${OFFICE_CODE_LIST[box]} ke sekolah berkode`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={2}
              value={typed[box]}
              disabled={sent}
              onChange={(event) => onType(box, event.target.value.replace(/\D/g, ""))}
            />
          </div>
        ))}
      </div>
      {lists}
    </section>
  );
}

/* ---------- Screen 4 ---------- */

type Chosen = Readonly<Partial<Record<PacketId, number>>>;

function PacketArt({ id }: { readonly id: PacketId }) {
  return (
    <span className="l13-packet-art">
      {id === "pupil" ? (
        <GlassesArt />
      ) : (
        <Scene name={boxPicture(id === "place" ? "blue" : "yellow")} width={176} height={176} />
      )}
    </span>
  );
}

function PacketScreen({
  packets,
  chosen,
  lists,
  onChoose,
}: {
  readonly packets: readonly Packet[];
  readonly chosen: Chosen;
  readonly lists: (offices: readonly Office[]) => ReactNode;
  readonly onChoose: (id: PacketId, address: number) => void;
}) {
  return (
    <section className="ila-card l13-stage" aria-label="Paket">
      {packets.map(({ id, tag, glasses, addresses, offices }) => (
        <div key={id} className="l13-packet" role="group" aria-label={`Paket ${tag.name}, ${tag.code}`}>
          <div className="l13-packet-tag">
            <PacketArt id={id} />
            <p>
              <strong>{tag.name}</strong> <small>{tag.code}</small>
            </p>
            <p>{glasses} kacamata</p>
          </div>
          <div className="l13-addresses">
            {addresses.map((address, i) => (
              <button
                key={`${address.name} ${address.code}`}
                type="button"
                className="l13-address"
                aria-pressed={chosen[id] === i}
                onClick={() => onChoose(id, i)}
              >
                <strong>{address.name}</strong> <small>{address.code}</small>
              </button>
            ))}
          </div>
          {offices ? lists(offices) : null}
        </div>
      ))}
    </section>
  );
}

function PacketResults({ packets, chosen }: { readonly packets: readonly Packet[]; readonly chosen: Chosen }) {
  return (
    <section className="ila-card" aria-label="Hasil kirimanmu">
      <ul className="l13-outcomes">
        {packets.map((packet) => {
          const { arrived, meant } = packetResult(packet, chosen[packet.id] ?? -1);
          return (
            <li key={packet.id} className={meant ? "l13-outcome--astray" : "l13-outcome--arrived"}>
              <PacketArt id={packet.id} />
              <div>
                <p>
                  {packet.tag.name}, {packet.tag.code}
                </p>
                <p>
                  <strong>{arrived}</strong>
                </p>
                <p>{meant ?? "Tujuannya pas."}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

const AMOUNT_WORDS = ["", "Satu", "Dua", "Tiga"];
const NO_CODES: readonly string[] = ["", "", "", ""];

export function Langkah13({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-1-3", LESSON_13_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const [glassesRound, setGlassesRound] = useState(0);
  const [handout, setHandout] = useState(NOTHING_HANDED_OUT);
  const [glassesSent, setGlassesSent] = useState(false);

  const [vanRound, setVanRound] = useState(0);
  const [search, setSearch] = useState("");
  const [vanSent, setVanSent] = useState(false);

  const [boxRound, setBoxRound] = useState(0);
  const [codes, setCodes] = useState(NO_CODES);
  const [boxesSent, setBoxesSent] = useState(false);

  const [packetRound, setPacketRound] = useState(0);
  const [chosen, setChosen] = useState<Chosen>({});
  const [packetsSent, setPacketsSent] = useState(false);

  const [openLists, setOpenLists] = useState<readonly Office[]>([]);

  const { children } = glassesCaseOf(glassesRound);
  usePicturesReady([
    ...children.flatMap((_, i) => [personSrc(lookOf(children, i), "glad"), personSrc(lookOf(children, i), "worried")]),
    ...["glasses-worn", "blackboard-small", boxPicture("blue"), boxPicture("yellow"), boxPicture("white")].map(sceneSrc),
  ]);

  const save = () => {
    completeLangkah(1, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const goTo = (next: number) => {
    setOpenLists([]);
    setStep(next);
  };

  // What happens is drawn at the top of the stage
  const send = (setSent: (sent: boolean) => void) => {
    setSent(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const nextGlasses = () => {
    setGlassesRound(glassesRound + 1);
    setHandout(NOTHING_HANDED_OUT);
    setGlassesSent(false);
  };

  const nextVan = () => {
    setVanRound(vanRound + 1);
    setSearch("");
    setVanSent(false);
  };

  const nextBoxes = () => {
    setBoxRound(boxRound + 1);
    setCodes(NO_CODES);
    setBoxesSent(false);
    setOpenLists([]);
  };

  const nextPackets = () => {
    setPacketRound(packetRound + 1);
    setChosen({});
    setPacketsSent(false);
    setOpenLists([]);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    nextGlasses();
    nextVan();
    nextBoxes();
    nextPackets();
    setIsCompleteView(false);
    clearStep();
  };

  const lists = (offices: readonly Office[]) => (
    <CodeLists
      offices={offices}
      open={openLists}
      onToggle={(office) =>
        setOpenLists(openLists.includes(office) ? openLists.filter((other) => other !== office) : [...openLists, office])
      }
    />
  );

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => goTo(step + 1);
  let screen: ReactNode = null;

  if (step === 0) {
    const current = glassesCaseOf(glassesRound);
    const outcome = glassesSent ? glassesOutcome(current, handout) : null;
    instruction = {
      task: "Siapa pemilik kacamata ini?",
      how: "Dinas Kesehatan membuat empat kacamata dari hasil periksa mata. Berikan ke anak-anak di kelas, supaya mereka bisa membaca papan.",
    };
    if (!glassesSent) {
      primaryLabel = "Bagikan kacamata";
      primaryDisabled = handout.includes(null);
      onPrimary = () => send(setGlassesSent);
    } else if (outcome) {
      hint = {
        explain: "Nama saja belum cukup, karena ada anak yang namanya sama dan ada yang ejaannya beda. Lihat semua yang tertulis di kacamata dan di bawah gambar anak.",
        ask: "Tulisan mana yang berbeda untuk setiap anak?",
      };
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Bantu kelas lain";
      onPrimary = nextGlasses;
    } else {
      feedback = {
        kind: "right",
        label: "Semua anak bisa membaca papan.",
        whyText: "Nama bisa kembar atau beda ejaan. Nomornya hanya menunjuk satu anak.",
        term: {
          lead: "Tanda unik seperti ini namanya",
          name: "Kode Referensi",
          note: "Untuk penduduk, kodenya NIK.",
        },
      };
    }
    screen = (
      <GlassesScreen
        key={glassesRound}
        current={current}
        handout={handout}
        sent={glassesSent}
        onHandOut={(pair, child) => setHandout(handOut(handout, pair, child))}
      />
    );
  } else if (step === 1) {
    const current = vanCaseOf(vanRound);
    const found = searchRows(current, search);
    const outcome = vanSent ? vanOutcome(current, found) : null;
    instruction = {
      task: "Baris mana yang ikut mobil ini?",
      how: "Cari di daftar. Semua baris yang muncul dimuat, dan mobilnya hanya berangkat sekali.",
    };
    if (!vanSent) {
      primaryLabel = "Muat dan berangkat";
      primaryDisabled = search.trim() === "" || found.length === 0;
      onPrimary = () => send(setVanSent);
    } else if (outcome) {
      hint = {
        explain: "Di daftar ini, satu kecamatan ditulis dengan beberapa cara. Kotak “Cari di daftar” membaca kolom Kecamatan dan kolom Kode.",
        ask: "Apa yang sama di semua baris milik kecamatan tujuan, tetapi tidak ada di baris lain?",
      };
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Muat mobil lain";
      onPrimary = nextVan;
    } else {
      feedback = {
        kind: "right",
        label: `${countGlasses(found)} kacamata turun di ${KECAMATAN[current.target]}.`,
        whyText: `Namanya ditulis dengan tiga cara, tetapi kodenya tetap ${current.target}.`,
      };
    }
    screen = <VanScreen current={current} search={search} found={found} sent={vanSent} onSearch={setSearch} />;
  } else if (step === 2) {
    const current = boxCaseOf(boxRound);
    const outcome = boxesSent ? boxOutcome(current, codes.map(readCode)) : null;
    instruction = {
      task: "Ke mana kotak-kotak ini dikirim?",
      how: `${current.from} mengemas empat kotak kacamata, lalu mobil ${current.to} mengantarnya ke sekolah. Tulis kode sekolahnya di bawah tiap kotak.`,
    };
    if (!boxesSent) {
      primaryLabel = "Kirim kotak";
      primaryDisabled = codes.includes("");
      onPrimary = () => send(setBoxesSent);
    } else if (outcome) {
      hint = {
        explain: "Setiap dinas memberi kode sendiri, jadi kode yang sama bisa berarti kecamatan lain. Dua tombol di bawah kotak membuka daftar kode kedua dinas.",
        ask: "Kotak ini untuk kecamatan apa, dan berapa kodenya di daftar dinas yang mengantar?",
      };
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Kirim kotak lain";
      onPrimary = nextBoxes;
    } else {
      feedback = {
        kind: "right",
        label: `Semua ${current.glasses.reduce((a, b) => a + b, 0)} kacamata sampai.`,
        whyText: "Kedua dinas memberi kode sendiri. Isianmu menghubungkannya, dan bisa dipakai lagi untuk kiriman berikutnya.",
        term: {
          lead: "Menghubungkan dua daftar kode namanya",
          name: "Bridging",
          note: "Solok Selatan berkode 13.11 di Kemendagri dan 1310 di BPS. Di BPS, 1311 itu Dharmasraya.",
        },
      };
    }
    screen = (
      <BoxScreen
        current={current}
        typed={codes}
        sent={boxesSent}
        lists={lists([current.from, current.to])}
        onType={(box, code) => setCodes(codes.map((other, i) => (i === box ? code : other)))}
      />
    );
  } else {
    const packets = packetsOf(packetRound);
    if (!packetsSent) {
      instruction = {
        task: "Tiga paket menunggu alamatnya.",
        how: "Pilih satu alamat untuk tiap paket, lalu kirim sekaligus. Akibatnya terlihat sesudah itu.",
      };
      primaryLabel = "Kirim paket";
      primaryDisabled = packets.some(({ id }) => chosen[id] === undefined);
      onPrimary = () => send(setPacketsSent);
      screen = (
        <PacketScreen
          packets={packets}
          chosen={chosen}
          lists={lists}
          onChoose={(id, address) => setChosen({ ...chosen, [id]: address })}
        />
      );
    } else {
      const astray = packets.filter(({ id, right }) => chosen[id] !== right).length;
      if (astray > 0) {
        hint = {
          explain: "Nama bisa ditulis bermacam-macam, jadi cocokkan kode atau nomornya. Kalau kodenya dari dua dinas, buka kedua daftarnya dan cari kecamatannya.",
          ask: "Di tiap paket, apakah kode di paket dan di alamatnya dari daftar yang sama?",
        };
        feedback = { kind: "wrong", label: `${AMOUNT_WORDS[astray]} paket tidak sampai ke tujuannya.` };
        primaryLabel = "Kirim tiga paket baru";
        onPrimary = nextPackets;
      } else {
        feedback = {
          kind: "right",
          label: "Ketiga paket sampai.",
          whyText: "Kalau kodenya dari daftar yang sama, langsung dicocokkan. Kalau daftarnya beda, hubungkan dulu.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <PacketResults packets={packets} chosen={chosen} />;
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="1.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_13_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan paketmu."}
      canGoBack={step > 0}
      onBack={() => goTo(step - 1)}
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
