"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { AmountInput } from "@/components/langkah/ila/amount-input";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
  type IlaInstructionText,
} from "@/components/langkah/ila/ila-shell";
import { Scene, sceneSrc } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import { readNumber, writeNumber } from "@/domain/learning/calculator";
import {
  BEND_AT,
  CLIFF_METERS,
  FENCE_PLACES,
  LESSON_12_TOTAL_STEPS,
  ORDER_IDS,
  WATER_NEED,
  broughtLiters,
  fenceHint,
  fenceOutcome,
  loadCaseOf,
  loadHint,
  loadOutcome,
  inTons,
  orderHint,
  orderOf,
  orderProblem,
  tankEmptyAt,
  heaviest,
  waterCaseOf,
  waterHint,
  waterOutcome,
  writeWeight,
  type MaterialNote,
  type LoadOutcome,
  type Order,
  type OrderId,
  type WaterCase,
} from "@/domain/learning/kelas-1-2";
import { CARD } from "./cards/card-1-2";
import "./langkah-1-2.css";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function isNumber(text: string): boolean {
  return !Number.isNaN(readNumber(text));
}

function PhoneButton({ who, off, onCall }: { readonly who: string; readonly off: boolean; readonly onCall: () => void }) {
  return (
    <button type="button" className="l12-phone" aria-label={`Telepon ${who}`} aria-disabled={off} onClick={onCall}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M7.2 3.5 9.8 8 7.9 10c1.2 2.7 3.4 4.9 6.1 6.1l2-1.9 4.5 2.6c-.3 2.3-2 3.9-4.2 3.7C9.5 19.9 4.1 14.5 3.5 7.7 3.3 5.5 4.9 3.8 7.2 3.5Z"
          fill="#FFFFFF"
          {...INK}
        />
      </svg>
    </button>
  );
}

/* ---------- Screen 1 ---------- */

type Point = readonly [x: number, y: number];

/** The edge of the cliff at so many meters from Sangir: straight up to the bend, then around it. The pictures follow the same line. */
function edgeAt(meters: number): Point {
  if (meters <= BEND_AT) {
    const part = meters / BEND_AT;
    return [28 + 276 * part, 60 + 22 * part];
  }
  const t = (meters - BEND_AT) / (CLIFF_METERS - BEND_AT);
  const bezier = (a: number, b: number, c: number, d: number) =>
    a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t ** 2 * (1 - t) + d * t ** 3;
  return [bezier(304, 332, 354, 358), bezier(82, 84, 74, 46)];
}

function CliffRoad({ ordered }: { readonly ordered: number }) {
  const prefersReduced = Boolean(useReducedMotion());
  const built = Math.min(ordered, CLIFF_METERS);
  const complete = built === CLIFF_METERS;
  // Just past the last post
  const fenceEnd = edgeAt(built)[0] + 2.4;
  return (
    <div className="l12-road">
      <svg
        viewBox="0 18 380 94"
        role="img"
        aria-label={`Jalan di tepi jurang dengan tikungan di Sungai Pagu. ${
          ordered === 0
            ? "Belum ada pagar."
            : complete
              ? "Pagarnya sampai di ujung jurang."
              : `Pagarnya baru ${writeNumber(built)} meter dari Sangir.`
        }`}
      >
        <image href={sceneSrc("cliff-road")} y="18" width="380" height="94" />
        {[120, 200].map((meters) => {
          const [x, y] = edgeAt(meters);
          return <path key={meters} d={`M${x} ${y}v27`} {...INK} strokeDasharray="3 3" />;
        })}

        <motion.g
          initial={false}
          animate={complete ? { x: [248, 300, 328], y: [70, 73, 64] } : { x: 248, y: 70 }}
          transition={{ duration: complete && !prefersReduced ? 1.3 : 0, delay: complete && !prefersReduced ? 1.2 : 0 }}
        >
          <image href={sceneSrc("school-bus")} x="-23" y="-29" width="44" height="30.8" />
        </motion.g>

        {ordered > CLIFF_METERS ? (
          <image href={sceneSrc("fence-panels")} x="226" y="28" width="52" height="39" />
        ) : null}

        {built > 0 ? (
          <g key={built}>
            <clipPath id="l12-fence-built">
              <rect
                className="l12-built"
                style={{ "--l12-draw": `${(1.3 * built) / CLIFF_METERS}s` } as CSSProperties}
                y="18"
                width={fenceEnd}
                height="94"
              />
            </clipPath>
            <image href={sceneSrc("cliff-fence")} y="18" width="380" height="94" clipPath="url(#l12-fence-built)" />
          </g>
        ) : null}

        {built > 0 && !complete ? (
          <rect className="l12-gap" x="297" y="24" width="74" height="85" rx="16" fill="none" stroke="#F59E0B" strokeWidth="3" />
        ) : null}
      </svg>
      <div className="l12-road-places" aria-hidden="true">
        {FENCE_PLACES.map(({ place }) => (
          <span key={place}>{place}</span>
        ))}
      </div>
    </div>
  );
}

function FenceScreen({
  built,
  openNotes,
  field,
  onNote,
}: {
  /** What stands along the cliff: the order once it was sent. */
  readonly built: number;
  readonly openNotes: readonly number[];
  readonly field: ReactNode;
  readonly onNote: (note: number) => void;
}) {
  return (
    <section className="ila-card l12-stage" aria-label="Pagar tepi jurang">
      <CliffRoad ordered={built} />
      <div className="l12-desk">
        <div className="l12-papers">
          <table className="l12-recap">
            <caption>Rekap pagar tepi jurang</caption>
            <tbody>
              {FENCE_PLACES.map(({ place, recap }) => (
                <tr key={place}>
                  <th scope="row">{place}</th>
                  <td>{recap}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="l12-notes">
            {FENCE_PLACES.map(({ place, note }, i) => {
              const open = openNotes.includes(i);
              return (
                <button
                  key={place}
                  type="button"
                  className={`l12-note ${open ? "l12-note--open" : ""}`}
                  aria-expanded={open}
                  aria-label={`Catatan ${place}${open ? `: ${note.join(", ")}` : ""}`}
                  onClick={() => onNote(i)}
                >
                  <span>Catatan {place}</span>
                  {open ? (
                    note.map((words) => <strong key={words}>{words}</strong>)
                  ) : (
                    <Scene className="l12-note-art" name="letter" width={320} height={240} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
        {field}
      </div>
    </section>
  );
}

/* ---------- Screen 2 ---------- */

function WaterScreen({
  current,
  phoned,
  total,
  field,
  onCall,
}: {
  readonly current: WaterCase;
  readonly phoned: readonly number[];
  /** All the water in the tank, once the order was sent. */
  readonly total: number | null;
  readonly field: ReactNode;
  readonly onCall: (nagari: number) => void;
}) {
  const sent = total !== null;
  const emptyAt = sent ? tankEmptyAt(total) : null;
  const dry = emptyAt !== null;
  let tank = "tank-closed";
  let words = `Posko butuh ${WATER_NEED} liter sehari, dan baknya hanya muat segitu.`;
  if (dry) {
    tank = "tank-empty";
    words = `Pukul ${emptyAt}, para pekerja mengantre di bak yang kosong.`;
  } else if (sent) {
    tank = "tank-full";
    words = "Baknya penuh, cukup sampai sore.";
  }
  return (
    <section className="ila-card l12-stage" aria-label="Air untuk pekerja">
      <div className={`l12-strip ${dry ? "l12-strip--wrong" : ""}`} aria-live="polite">
        <Scene className="l12-strip-art" name={tank} width={320} height={240} />
        <p>{words}</p>
      </div>
      <div className="l12-nagari">
        {current.nagari.map(({ name, liters, written }, i) => {
          const known = phoned.includes(i) || sent;
          return (
            <div key={name} className="l12-sender" role="group" aria-label={name}>
              <h2>{name}</h2>
              {/* The can takes its real size once the content is known */}
              <span className="l12-can" style={{ scale: known ? 0.55 + liters / 45 : 1 }}>
                <Scene name="jerrycan" width={160} height={160} />
              </span>
              <p>
                {current.jerigens} jerigen{written ? `, isi ${liters} liter` : ""}
              </p>
              <PhoneButton who={name} off={known} onCall={() => onCall(i)} />
              <p className="l12-said" role="status">
                {known ? <span>Isinya {liters} liter</span> : null}
              </p>
            </div>
          );
        })}
      </div>
      {field}
    </section>
  );
}

/* ---------- Screen 3 ---------- */

function LoadScreen({
  notes,
  outcome,
  solved,
  field,
}: {
  readonly notes: readonly MaterialNote[];
  readonly outcome: LoadOutcome | null;
  readonly solved: boolean;
  readonly field: (row: number) => ReactNode;
}) {
  const best = heaviest(notes.map(inTons));
  const onTruck = solved ? best : (outcome?.onTruck ?? null);
  let truck = "flatbed-40-0";
  let words = "Truk besar untuk bahan yang paling berat. Tiga bahan lain naik mobil kecil.";
  if (onTruck !== null && onTruck !== best) {
    truck = "flatbed-10-4";
    words = `Mobil kecil yang membawa ${notes[best].material.toLowerCase()} berhenti di tanjakan.`;
  } else if (onTruck !== null) {
    truck = "flatbed-40-4";
    words = `Truk besar berangkat membawa ${notes[best].material.toLowerCase()}.`;
  } else if (outcome) {
    words = "Belum ada yang berangkat.";
  }
  return (
    <section className="ila-card l12-stage" aria-label="Muatan bahan">
      <div className={`l12-strip ${outcome ? "l12-strip--wrong" : ""}`} aria-live="polite">
        <Scene className="l12-strip-art" name={truck} width={360} height={240} />
        <p>{words}</p>
      </div>
      <table className="l12-load">
        <thead>
          <tr>
            <th scope="col">Bahan</th>
            <th scope="col">Catatan gudang</th>
            <th scope="col">Berat (ton)</th>
          </tr>
        </thead>
        <tbody>
          {notes.map((note, row) => (
            <tr key={note.material}>
              <th scope="row">{note.material}</th>
              <td>{writeWeight(note)}</td>
              <td>{field(row)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/* ---------- Screen 4 ---------- */

const ORDER_PICTURES: Readonly<Record<OrderId, string>> = {
  road: "road-damaged",
  rice: "rice-sack",
  blankets: "blankets",
};

function OrderArt({ id }: { readonly id: OrderId }) {
  return <Scene className="l12-order-art" name={ORDER_PICTURES[id]} width={320} height={240} />;
}

function OrderScreen({
  orders,
  asked,
  field,
  onCall,
}: {
  readonly orders: readonly Order[];
  readonly asked: readonly OrderId[];
  readonly field: (order: Order) => ReactNode;
  readonly onCall: (id: OrderId) => void;
}) {
  return (
    <section className="ila-card l12-stage" aria-label="Pesanan">
      <div className="l12-orders">
        {orders.map((order) => (
          <div key={order.id} className="l12-order" role="group" aria-label={order.name}>
            <OrderArt id={order.id} />
            <div>
              <h2>{order.name}</h2>
              <p>{order.note}</p>
            </div>
            <PhoneButton
              who={`pencatat ${order.name.toLowerCase()}`}
              off={asked.includes(order.id)}
              onCall={() => onCall(order.id)}
            />
            <p className="l12-said" role="status">
              {asked.includes(order.id) ? <span>{order.answer}</span> : null}
            </p>
            <span className="l12-order-total">
              {field(order)} {order.unit}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function OrderResults({
  orders,
  totals,
}: {
  readonly orders: readonly Order[];
  readonly totals: Readonly<Partial<Record<OrderId, string>>>;
}) {
  return (
    <section className="ila-card" aria-label="Hasil pesananmu">
      <ul className="l12-outcomes">
        {orders.map((order) => {
          const sent = readNumber(totals[order.id] ?? "");
          const problem = orderProblem(order, sent);
          return (
            <li key={order.id} className={problem ? "l12-outcome--wrong" : "l12-outcome--right"}>
              <OrderArt id={order.id} />
              <div>
                <p>
                  {order.name}: kamu menulis {writeNumber(sent)} {order.unit}.
                </p>
                <p>
                  <strong>{problem ?? "Jumlahnya pas."}</strong>
                </p>
                {problem ? (
                  <p>
                    {order.id === "blankets" ? `${order.answer} ` : ""}
                    Hitungannya {order.sum}.
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Summary ---------- */

const HOW_TO_COUNT = "Hitung di sini, lalu ketuk kotak yang mau diisi.";
const AMOUNT_WORDS = ["", "Satu", "Dua", "Tiga"];
const NO_TONS: readonly string[] = ["", "", "", ""];

export function Langkah12({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-1-2", LESSON_12_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);

  const [openNotes, setOpenNotes] = useState<readonly number[]>([]);
  const [fence, setFence] = useState("");
  const [fenceSent, setFenceSent] = useState(false);

  const [waterRound, setWaterRound] = useState(0);
  const [phoned, setPhoned] = useState<readonly number[]>([]);
  const [water, setWater] = useState("");
  const [waterSent, setWaterSent] = useState(false);

  const [loadRound, setLoadRound] = useState(0);
  const [tons, setTons] = useState(NO_TONS);
  const [tonsSent, setTonsSent] = useState(false);

  const [orderRound, setOrderRound] = useState(0);
  const [orderIds, setOrderIds] = useState(ORDER_IDS);
  const [asked, setAsked] = useState<readonly OrderId[]>([]);
  const [totals, setTotals] = useState<Readonly<Partial<Record<OrderId, string>>>>({});
  const [ordersSent, setOrdersSent] = useState(false);

  usePicturesReady(
    ["cliff-fence", "fence-panels", "tank-empty", "tank-full", "flatbed-40-4", "flatbed-10-4"].map(sceneSrc)
  );

  const save = () => {
    completeLangkah(1, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const goTo = (next: number) => {
    setStep(next);
  };

  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const send = (setSent: (sent: boolean) => void) => {
    setSent(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const nextWater = () => {
    setWaterRound(waterRound + 1);
    setPhoned([]);
    setWater("");
    setWaterSent(false);
  };

  const nextLoad = () => {
    setLoadRound(loadRound + 1);
    setTons(NO_TONS);
    setTonsSent(false);
  };

  const nextOrders = (ids: readonly OrderId[]) => {
    setOrderRound(orderRound + 1);
    setOrderIds(ids);
    setAsked([]);
    setTotals({});
    setOrdersSent(false);
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setOpenNotes([]);
    setFence("");
    setFenceSent(false);
    nextWater();
    nextLoad();
    nextOrders(ORDER_IDS);
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: IlaInstructionText | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "Lanjut";
  let primaryDisabled = false;
  let onPrimary = () => goTo(step + 1);
  let screen: ReactNode = null;

  if (step === 0) {
    const ordered = readNumber(fence);
    instruction = {
      story: [
        "Tiga kecamatan akan memasang pagar di tepi jurang: Sangir, Pauh Duo, dan Sungai Pagu. Bus sekolah lewat di sana setiap pagi.",
        "Kebutuhan pagarnya sudah direkap, tetapi baru berupa angka. Kamu yang memesan, jadi pastikan dulu jumlah keseluruhannya.",
      ],
      task: "Berapa meter pagar yang perlu dipesan?",
      how: "Buka catatan ketiga kecamatan untuk memeriksanya.",
    };
    const outcome = fenceSent ? fenceOutcome(ordered) : null;
    if (!fenceSent) {
      primaryLabel = "Kirim pesanan";
      primaryDisabled = !(ordered > 0);
      onPrimary = () => send(setFenceSent);
    } else if (outcome) {
      hint = fenceHint(ordered);
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Ganti pesanan";
      onPrimary = () => setFenceSent(false);
    } else {
      feedback = {
        kind: "right",
        label: "Pagarnya sampai di ujung jurang.",
        whyText: "Angka 100 di rekap itu lembar, bukan meter. 100 lembar × 4 meter = 400 meter.",
        term: {
          lead: "Meter dan lembar namanya",
          name: "Satuan",
          note: "Yang diukur, misalnya panjang, namanya ukuran.",
        },
      };
    }
    screen = (
      <FenceScreen
        built={fenceSent ? ordered : 0}
        openNotes={openNotes}
        onNote={(note) =>
          setOpenNotes(openNotes.includes(note) ? openNotes.filter((other) => other !== note) : [...openNotes, note])
        }
        field={
          <div className="l12-field">
            <label htmlFor="l12-fence">Total pagar yang dipesan</label>
            <span>
              <AmountInput id="l12-fence" className="l12-amount" value={fence} locked={fenceSent} onChange={setFence} /> meter
            </span>
          </div>
        }
      />
    );
  } else if (step === 1) {
    const current = waterCaseOf(waterRound);
    const extra = readNumber(water);
    instruction = {
      story: [
        "Pagarnya sudah datang, dan para pekerja mulai memasangnya. Di posko, mereka butuh 500 liter air sehari.",
        "Tiga nagari sudah mengirim air dengan jerigen. Kamu yang mencukupkan kekurangannya, supaya tidak ada yang kehausan di tepi jurang.",
      ],
      task: "Berapa liter air yang masih harus dikirim?",
      how: "Cari tahu dulu berapa liter yang sudah datang. Tiap nagari bisa kamu telepon. Kalau sudah cukup, tulis 0.",
    };
    const outcome = waterSent ? waterOutcome(current, extra) : null;
    if (!waterSent) {
      primaryLabel = "Kirim";
      primaryDisabled = Number.isNaN(extra);
      onPrimary = () => send(setWaterSent);
    } else if (outcome) {
      hint = waterHint(current, extra, phoned);
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Siapkan air besok";
      onPrimary = nextWater;
    } else {
      const [a, b, c] = current.nagari.map(({ liters }) => liters);
      feedback = {
        kind: "right",
        label: "Airnya cukup sampai sore.",
        whyText: `Sama-sama jerigen, tetapi isinya ${a}, ${b}, dan ${c} liter. Kalau isinya tidak ditulis, tanyakan dulu.`,
      };
    }
    screen = (
      <WaterScreen
        current={current}
        phoned={phoned}
        total={waterSent ? broughtLiters(current) + extra : null}
        onCall={(nagari) => !waterSent && !phoned.includes(nagari) && setPhoned([...phoned, nagari])}
        field={
          <div className="l12-field">
            <label htmlFor="l12-water">Air yang masih harus dikirim</label>
            <span>
              <AmountInput id="l12-water" className="l12-amount" value={water} locked={waterSent} onChange={setWater} /> liter
            </span>
          </div>
        }
      />
    );
  } else if (step === 2) {
    const notes = loadCaseOf(loadRound);
    const outcome = tonsSent ? loadOutcome(notes, tons.map(readNumber)) : null;
    instruction = {
      story: [
        "Air sudah cukup, dan lubang tiang pagar selesai digali. Sekarang tiangnya harus dicor dengan semen, pasir, kerikil, dan batu.",
        "Truk besar hanya satu, untuk bahan yang paling berat. Gudang sudah menimbang semuanya, dan kamu yang membagi kendaraannya.",
      ],
      task: "Bahan mana yang naik truk besar?",
      how: "Isi kolom Berat (ton) dari catatan gudang. Truk besar mengikuti angka tertinggi di tabelmu.",
    };
    if (!tonsSent) {
      primaryLabel = "Kirim tabel";
      primaryDisabled = !tons.every(isNumber);
      onPrimary = () => send(setTonsSent);
    } else if (outcome) {
      hint = loadHint(notes[outcome.row], readNumber(tons[outcome.row]));
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = "Bagi muatan berikutnya";
      onPrimary = nextLoad;
    } else {
      const smallest = notes.reduce((least, note) => (inTons(note) < inTons(least) ? note : least));
      const small = writeNumber(inTons(smallest));
      feedback = {
        kind: "right",
        label: `Truk besar mengangkut ${notes[heaviest(notes.map(inTons))].material.toLowerCase()}.`,
        whyText: `Satu kolom, satu satuan. Angka ${small} memang kecil, tetapi tidak keliru: ${writeWeight(smallest)} sama dengan ${small} ton.`,
      };
    }
    screen = (
      <LoadScreen
        notes={notes}
        outcome={outcome}
        solved={tonsSent && outcome === null}
        field={(row) => (
          <AmountInput
            name={`Berat ${notes[row].material.toLowerCase()} dalam ton`}
            value={tons[row]}
            locked={tonsSent}
            framed={outcome?.row === row}
            onChange={(value) => setTons(tons.map((other, i) => (i === row ? value : other)))}
           
          />
        )}
      />
    );
  } else {
    const orders = orderIds.map((id) => orderOf(id, orderRound));
    if (!ordersSent) {
      instruction = {
        story: [
          "Tinggal tikungan terakhir. Jalannya ditutup, dan warga di tepi jurang pindah sementara ke posko.",
          "Tiga pesanan harus berangkat hari ini: aspal untuk jalan yang rusak dilewati truk, lalu beras dan selimut untuk warga. Kamu yang menulis totalnya.",
        ],
        task: "Berapa total tiap pesanan?",
        how: "Tulis ketiganya, lalu kirim sekaligus. Pencatatnya bisa kamu telepon.",
      };
      primaryLabel = "Kirim pesanan";
      primaryDisabled = !orders.every(({ id }) => isNumber(totals[id] ?? ""));
      onPrimary = () => send(setOrdersSent);
      screen = (
        <OrderScreen
          orders={orders}
          asked={asked}
          onCall={(id) => !asked.includes(id) && setAsked([...asked, id])}
          field={({ id, name, unit }) => (
            <AmountInput
              name={`Total ${name.toLowerCase()} dalam ${unit}`}
              value={totals[id] ?? ""}
              locked={false}
              onChange={(value) => setTotals({ ...totals, [id]: value })}
             
            />
          )}
        />
      );
    } else {
      const missed = orders.filter((order) => orderProblem(order, readNumber(totals[order.id] ?? "")) !== null);
      if (missed.length > 0) {
        // A total that has to be asked for teaches most
        const { id } = missed.find((order) => order.id === "blankets") ?? missed[0];
        hint = orderHint(id, orderRound, readNumber(totals[id] ?? ""), asked.includes(id));
        feedback = { kind: "wrong", label: `${AMOUNT_WORDS[missed.length]} pesanan belum pas.` };
        primaryLabel = "Terima pesanan baru";
        onPrimary = () => nextOrders(missed.map(({ id }) => id));
      } else {
        feedback = {
          kind: "right",
          label: "Pagarnya selesai, bus sekolah lewat lagi.",
          whyText: "Semua pesananmu pas. Km selalu bisa diubah ke m. KK tidak, karena isi tiap keluarga beda, jadi harus ditanyakan.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = <OrderResults orders={orders} totals={totals} />;
    }
  }

  const howToCount = [
    HOW_TO_COUNT,
    HOW_TO_COUNT,
    <>
      1 ton = 10 kuintal
      <br />1 ton = 1.000 kg
    </>,
    "1 km = 1.000 m",
  ][step];

  return (
    <IlaShell
      title={title}
      stepId="1.2"
      howToCount={howToCount}
      resultCard
      currentStep={step}
      totalSteps={LESSON_12_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan pesananmu."}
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
