"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { DEFINITIONS_01, FASTEST_ANSWER, KASUS_01, SORT_CARDS, SORT_TRANSFER_CAPTION, type SortCard, type SortTray } from "@/domain/learning/kelas-0";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { practiceOrder } from "@/domain/learning/practice-queue";
import { sortStep, startSort, type SortResult } from "@/domain/learning/sort-step";
import { FinishSummary, useFinishLangkah } from "./finish-card";
import { AnswerResult } from "./answer-result";
import { markGrabPoint, useDropTargets } from "./use-drop-targets";
import { Feedback, LangkahFrame, type LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-1.css";

const TRAY_IDS: SortTray[] = ["mentah", "olah"];
const TRANSFER = SORT_CARDS.length - 1;

const TRAYS: Record<SortTray, { caption: string; image: string; lead: string; rest: string }> = {
  mentah: {
    caption: "Belum diolah",
    image: "/illustrations/kelas-0/belum-diolah.svg",
    lead: "Data",
    rest: DEFINITIONS_01[0].text,
  },
  olah: {
    caption: "Sudah diolah",
    image: "/illustrations/kelas-0/sudah-diolah.svg",
    lead: "Statistik",
    rest: DEFINITIONS_01[1].text,
  },
};

/** Ink-style bars only: no numbers, the shape of the sizes is the point. */
function BarChart({ bars }: { bars: NonNullable<SortCard["chart"]> }) {
  const max = Math.max(...bars.map((b) => b.value));
  return (
    <svg className="lk01-chart" viewBox="0 0 200 96" role="img" aria-label="Grafik batang kunjungan per kecamatan">
      {bars.map((b, i) => {
        const h = Math.round((b.value / max) * 76);
        const x = 8 + i * 48;
        return (
          <g key={b.label}>
            <rect x={x + 3} y={86 - h + 3} width={36} height={h} fill="var(--ink)" />
            <rect
              x={x}
              y={86 - h}
              width={36}
              height={h}
              fill={i === 0 ? "var(--brand-orange)" : "var(--brand-sky)"}
              stroke="var(--ink)"
              strokeWidth={2}
            />
          </g>
        );
      })}
    </svg>
  );
}

function CardBody({ card }: { card: SortCard }) {
  return (
    <>
      <p className="lk01-card-title">{card.text}</p>
      {card.chart ? <BarChart bars={card.chart} /> : null}
      {card.preview.length > 0 ? (
        <ul className="lk01-preview" aria-label="Isi kartu">
          {card.preview.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export function Langkah01({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const reduceMotion = useReducedMotion();
  const [screen, setScreen] = useState(1);
  // Card 1 is the worked example. Cards 2 to 7 are shuffled once, the transfer card stays last.
  const [sort, setSort] = useState(() =>
    startSort<SortTray>(practiceOrder([1, 2, 3, 4, 5, 6], (i) => SORT_CARDS[i].tray, Math.random, [TRANSFER])),
  );
  // The last move: which card, what happened, and whether the learner opened "Kenapa?".
  // The last move; `n` counts moves so each result starts with its reason closed.
  const [last, setLast] = useState<{ card: number; result: SortResult; n: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  // After a right drop the card is gone (it is in its tray); its space is held so the trays do not jump.
  const zoneRef = useRef<HTMLDivElement>(null);
  const [heldHeight, setHeldHeight] = useState<number | undefined>(undefined);
  const [kasusPick, setKasusPick] = useState<string | null>(null);
  const [checkWrongs, setCheckWrongs] = useState(0);
  const [lastPick, setLastPick] = useState<string | null>(null);
  // Namai: definitions are named one at a time, in a fresh order each visit.
  const [defOrder] = useState(() => (Math.random() < 0.5 ? [0, 1] : [1, 0]));
  const [defNamed, setDefNamed] = useState<number[]>([]);
  const [defMiss, setDefMiss] = useState<{ def: number; n: number } | null>(null);
  // A named definition stays on screen until "Berikutnya", so the learner has time to read it.
  const [defPause, setDefPause] = useState<number | null>(null);
  // Namai drop slot: a term pill dragged over the blank lights it up.
  const blank = useDropTargets<"blank">();
  const trayDrop = useDropTargets<SortTray>();
  const [checkDone, setCheckDone] = useState(false);
  const finishing = useFinishLangkah(0, 1, nextHref, nextLabel);

  const queue = sort.queue;
  // Card 1 lands in "Belum diolah" once the Kasus prediction is answered.
  const placed = [...(kasusPick ? [{ card: 0, tray: "mentah" as SortTray }] : []), ...sort.placed];
  const current = queue[0] as number | undefined;
  const allPlaced = current === undefined;
  const card = allPlaced ? null : SORT_CARDS[current];
  // The result of the last move belongs to the card it was about, so it shows under the trays,
  // and the next card waits for "Kartu berikutnya" (DESIGN.md section 4).
  const settled = last !== null && last.result !== "wrong" ? last : null;
  // While a right answer waits for "Kartu berikutnya" the next card is hidden, so the trays answer nothing.
  const sorting = screen === 2 && !allPlaced && settled === null;

  function place(tray: SortTray) {
    if (current === undefined || !sorting) return;
    setHeldHeight(zoneRef.current?.offsetHeight);
    const step = sortStep(sort, (c) => SORT_CARDS[c].tray, tray, [TRANSFER]);
    setSort(step.state);
    setLast((l) => ({ card: current, result: step.result, n: (l?.n ?? 0) + 1 }));
  }

  const result =
    last === null ? null : last.result === "wrong" ? (
      <AnswerResult key={last.n} tone="wrong" text="Belum tepat. Coba lagi." reason={SORT_CARDS[last.card].mistake} />
    ) : (
      <AnswerResult
        key={last.n}
        tone="right"
        text={
          last.result === "again-later"
            ? "Tepat! Kartu ini muncul sekali lagi nanti untuk memastikan, jadi belum masuk kotak."
            : `Tepat! Masuk ${TRAYS[SORT_CARDS[last.card].tray].caption}.`
        }
        reason={SORT_CARDS[last.card].why}
      />
    );

  const cardEl = useRef<HTMLDivElement | null>(null);

  function onDragEnd() {
    setDragging(false);
    const target = trayDrop.release(cardEl.current);
    if (target) place(target);
  }

  function answer(choice: string) {
    if (checkDone) return;
    setLastPick(choice);
    if (choice === FASTEST_ANSWER.answer) setCheckDone(true);
    else setCheckWrongs((n) => n + 1);
  }

  const goTo = (n: number) => () => setScreen(n);

  // A prediction, not a test: any answer moves on, and the reveal explains it.
  function answerKasus(choice: string) {
    setKasusPick(choice);
  }

  // The two trays are also the drop targets: drag a card onto one, or press its button.
  const trays = (
    <div className="lk01-trays">
      {TRAY_IDS.map((id) => {
        const t = TRAYS[id];
        const mine = placed.filter((p) => p.tray === id);
        const head = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="lk01-tray-img" src={t.image} alt="" width={56} height={56} />
            <span className="lk01-tray-text">
              <span className="lk01-tray-caption">{t.caption}</span>
              <span className="lk01-tray-count">{mine.length} kartu</span>
            </span>
          </>
        );
        return (
          <div key={id} className="lk01-trayslot">
            <div
              className="lk01-tray lk-target"
              data-over={trayDrop.over === id || undefined}
              ref={trayDrop.target(id)}
            >
              {screen === 2 ? (
                <button
                  type="button"
                  className="lk01-tray-head lk01-tray-btn"
                  // aria-disabled, not disabled: a pressed tray keeps keyboard focus; place() ignores it.
                  aria-disabled={!sorting || undefined}
                  aria-label={`Taruh kartu di: ${t.caption}`}
                  onClick={() => place(id)}
                >
                  {head}
                </button>
              ) : (
                <div className="lk01-tray-head">{head}</div>
              )}
              {/* Only the latest two chips; the count above holds the total. No chips, no chips area. */}
              {mine.length > 0 ? (
                <ul className="lk01-chips" aria-label={`Kartu di ${t.caption}`}>
                  {mine.slice(-2).map((p) => (
                    <li key={p.card} className="lk01-chip">
                      {SORT_CARDS[p.card].short}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );

  const frame = { title } as const;

  if (screen === 1) {
    return (
      <LangkahFrame
        {...frame}
        screen={1}
        pandu={kasusPick ? "Ada dua jenis catatan: yang belum diolah dan yang sudah diolah." : KASUS_01.question}
        action={{ label: "Lanjut", onClick: goTo(2), disabled: !kasusPick }}
      >
        {kasusPick ? (
          <>
            {trays}
            <div className="lk-result-slot" role="status">
              <Feedback tone={kasusPick === KASUS_01.answer ? "right" : "hint"} live={false}>
                {kasusPick === KASUS_01.answer ? KASUS_01.right : KASUS_01.wrong}
              </Feedback>
            </div>
          </>
        ) : (
          <div className="lk01-cardzone">
            <div className="lk01-card lk-material">
              <CardBody card={SORT_CARDS[0]} />
            </div>
            <div className="lk01-choices">
              {KASUS_01.choices.map((choice) => (
                <button key={choice} type="button" className="lk01-choice lk-choice" onClick={() => answerKasus(choice)}>
                  {choice}
                </button>
              ))}
            </div>
          </div>
        )}
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    return (
      <LangkahFrame
        {...frame}
        screen={2}
        pandu={
          allPlaced
            ? "Semua kartu sudah masuk kotaknya."
            : settled
              ? "Tekan Kartu berikutnya."
              : current === TRANSFER
              ? `${SORT_TRANSFER_CAPTION} Seret ke kotak yang pas.`
              : "Seret kartu ke kotak yang pas."
        }
        action={
          settled && !allPlaced
            ? { label: "Kartu berikutnya", onClick: () => setLast(null) }
            : { label: "Lanjut", onClick: goTo(3), disabled: !allPlaced }
        }
        back={goTo(1)}
      >
        {/* The card comes first, then the trays: the main target, closest to the thumb. The space of a
            placed card is held until the next card comes; after the last card nothing is held. */}
        {settled && !allPlaced ? (
          <div className="lk01-cardzone" style={{ minHeight: heldHeight }} aria-hidden="true" />
        ) : card ? (
          <div className="lk01-cardzone" ref={zoneRef}>
            <motion.div
              key={`${current}-${sort.placed.length}-${sort.sentBack.length}`}
              ref={cardEl}
              // While dragged, the card shrinks to its title so both trays stay in view.
              className={dragging ? "lk01-card lk01-card--drag lk-object is-dragging" : "lk01-card lk01-card--drag lk-object"}
              drag
              dragSnapToOrigin
              dragMomentum={false}
              dragElastic={1}
              initial={reduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              onPointerDown={markGrabPoint}
              onDragStart={() => setDragging(true)}
              whileDrag={{
                boxShadow: "0 10px 0 #0d2b45",
                outline: "3px solid #0b6fb0",
              }}
              onDrag={() => trayDrop.track(cardEl.current)}
              onDragEnd={onDragEnd}
            >
              <span className="lk01-grip" aria-hidden="true" />
              <CardBody card={card} />
            </motion.div>
          </div>
        ) : null}
        {trays}
        {/* The result closes the learning area: under the trays, never between the card and its target.
            Its slot keeps a fixed minimum height, so the centered stage does not jump when it appears,
            and is the live region that announces it. */}
        <div className="lk-result-slot" role="status">
          {result}
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    return (
      <LangkahFrame
        {...frame}
        screen={3}
        pandu="Mana yang paling cepat menjawab “Berapa kunjungan bulan ini?”"
        action={{ label: "Lanjut", onClick: goTo(4), disabled: !checkDone }}
        back={goTo(2)}
      >
        {/* The two things to compare are the choices themselves: one kind of object, all tappable. */}
        <div className="lk01-pick">
          {FASTEST_ANSWER.choices.map((choice) => {
            const isRegister = choice === "Buku register";
            const state = checkDone && choice === FASTEST_ANSWER.answer ? "right" : lastPick === choice && !checkDone ? "wrong" : undefined;
            return (
              <button
                key={choice}
                type="button"
                className="lk01-option lk-choice"
                data-state={state}
                aria-disabled={checkDone || undefined}
                onClick={() => answer(choice)}
              >
                {isRegister ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="lk01-option-img" src="/illustrations/kelas-0/buku-register.svg" alt="" width={88} height={88} />
                ) : (
                  <span className="lk01-option-num">412</span>
                )}
                <span className="lk01-option-label">{isRegister ? "Buku register, 412 baris" : "Angka 412 kunjungan"}</span>
              </button>
            );
          })}
        </div>
        <div className="lk-result-slot" role="status">
          {checkDone ? (
            <AnswerResult key="right" tone="right" text="Tepat!" reason={FASTEST_ANSWER.why} />
          ) : checkWrongs > 0 ? (
            <AnswerResult key={checkWrongs} tone="wrong" text="Belum tepat. Coba lagi." reason={FASTEST_ANSWER.mistake} />
          ) : null}
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    const open = defPause ?? defOrder.find((d) => !defNamed.includes(d));
    const allNamed = open === undefined;
    const lastDef = defNamed.length === DEFINITIONS_01.length;
    function nameDef(def: number, term: string) {
      // A drag that ends on the blank can also fire a click; answer each definition once.
      if (defNamed.includes(def)) return;
      if (DEFINITIONS_01[def].term === term) {
        setDefNamed((n) => (n.includes(def) ? n : [...n, def]));
        setDefPause(def);
        setDefMiss(null);
      } else {
        setDefMiss((m) => ({ def, n: (m?.n ?? 0) + 1 }));
      }
    }
    return (
      <LangkahFrame
        {...frame}
        screen={4}
        wide={allNamed}
        pandu={allNamed ? "Dua istilah ini yang kamu pakai dari tadi." : "Seret istilah yang pas ke titik-titik."}
        action={
          defPause !== null
            ? { label: lastDef ? "Lihat ringkasan" : "Berikutnya", onClick: () => setDefPause(null) }
            : { label: "Lanjut", onClick: goTo(5), disabled: !allNamed }
        }
        back={goTo(3)}
      >
        {allNamed ? (
          <div className="lk01-terms">
            {TRAY_IDS.map((id) => {
              const t = TRAYS[id];
              return (
                <article key={id} className="lk01-term lk-material">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="lk01-term-img" src={t.image} alt="" width={96} height={96} />
                  <h2 className="lk01-term-name">{t.lead}</h2>
                  <p className="lk01-term-def">{t.rest}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <>
            {/* Retrieval practice: the definition is the question and the biggest text; the terms are small pills
                dragged (or tapped) into its blank. Definition wording stays verbatim; only "disebut" is added. */}
            <p className="lk01-def lk-material">
              {/* Only the closing period moves after the blank; the wording itself is the source's. */}
              {DEFINITIONS_01[open].text.replace(/\.$/, ",")}{" "}
              <span className="lk01-def-join">disebut</span>{" "}
              <span
                ref={blank.target("blank")}
                className="lk-blank"
                data-over={blank.over === "blank" || undefined}
                data-state={defPause === open ? "right" : undefined}
              >
                {defPause === open ? DEFINITIONS_01[open].term : "........"}
              </span>
              .
            </p>
            <div className="lk01-pills">
              {(["Data", "Statistik"] as const).map((term) => (
                <motion.button
                  key={`${open}-${term}`}
                  type="button"
                  className="lk01-pill lk-object"
                  // aria-disabled keeps keyboard focus on the pressed pill; nameDef() ignores a named definition.
                  aria-disabled={defPause !== null || undefined}
                  drag={defPause === null}
                  dragSnapToOrigin
                  dragMomentum={false}
                  whileDrag={{ boxShadow: "0 8px 0 #0d2b45" }}
                  onDrag={(e) => blank.track(e.target as Element)}
                  onDragEnd={(e) => {
                    if (blank.release(e.target as Element) === "blank") nameDef(open, term);
                  }}
                  onClick={() => nameDef(open, term)}
                >
                  {term}
                </motion.button>
              ))}
            </div>
            <div className="lk-result-slot" role="status">
              {defMiss?.def === open ? (
                <AnswerResult
                  key={defMiss.n}
                  tone="wrong"
                  text="Belum tepat. Coba lagi."
                  reason={DEFINITIONS_01[open].mistake}
                />
              ) : defPause === open ? (
                <Feedback tone="right" live={false}>{`Tepat! Ini definisi ${DEFINITIONS_01[open].term}.`}</Feedback>
              ) : null}
            </div>
          </>
        )}
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(0, 1)!.takeaway;
  return (
    <LangkahFrame
      {...frame}
      screen={5}
      pandu="Ringkasannya sudah siap disimpan."
      action={finishing.action}
      back={finishing.saved ? undefined : goTo(4)}
    >
      <FinishSummary takeaway={takeaway} saved={finishing.saved} failed={finishing.failed} />
    </LangkahFrame>
  );
}
