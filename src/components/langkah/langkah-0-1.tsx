"use client";

import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { useRef, useState } from "react";
import { FASTEST_ANSWER, KASUS_01, SORT_CARDS, SORT_TRANSFER_CAPTION, sortFeedback, type SortCard, type SortTray } from "@/domain/learning/kelas-0";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { practiceOrder, requeueFirst } from "@/domain/learning/practice-queue";
import { retryStage } from "@/domain/learning/retry-feedback";
import { FinishCard } from "./finish-card";
import { Feedback, LangkahFrame, type LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-1.css";

const TRAY_IDS: SortTray[] = ["mentah", "olah"];
const TRANSFER = SORT_CARDS.length - 1;

const TRAYS: Record<SortTray, { caption: string; image: string; lead: string; rest: string }> = {
  mentah: {
    caption: "Belum diolah",
    image: "/illustrations/kelas-0/belum-diolah.svg",
    lead: "Data",
    rest: "Kumpulan fakta atau catatan yang masih mentah, belum diolah.",
  },
  olah: {
    caption: "Sudah diolah",
    image: "/illustrations/kelas-0/sudah-diolah.svg",
    lead: "Statistik",
    rest: "Data yang sudah diolah menjadi ringkasan, misalnya jumlah, persentase, atau rata-rata.",
  },
};

// Second wrong attempt on the same card: one short nudge toward what the right tray means.
const HINTS: Record<SortTray, string> = {
  mentah: "Petunjuk: ini catatan satu per satu, belum ada yang dihitung.",
  olah: "Petunjuk: ini sudah satu angka hasil hitungan.",
};

type FeedbackState = { tray: SortTray; tone: "wrong" | "hint"; text: string };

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
  const [queue, setQueue] = useState<number[]>(() =>
    practiceOrder([1, 2, 3, 4, 5, 6], (i) => SORT_CARDS[i].tray, Math.random, [TRANSFER]),
  );
  const [wrongs, setWrongs] = useState<Record<number, number>>({});
  // Card 1 lands in "Belum diolah" once the Kasus prediction is answered.
  const [placed, setPlaced] = useState<{ card: number; tray: SortTray }[]>([]);
  const [kasusPick, setKasusPick] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [hover, setHover] = useState<SortTray | null>(null);
  const [checkWrongs, setCheckWrongs] = useState(0);
  const [checkDone, setCheckDone] = useState(false);
  const slotEls = useRef<Record<SortTray, HTMLDivElement | null>>({ mentah: null, olah: null });

  const current = queue[0] as number | undefined;
  const allPlaced = current === undefined;
  const card = allPlaced ? null : SORT_CARDS[current];
  const helpTray = card && retryStage(wrongs[current!] ?? 0) === "answer" ? card.tray : null;
  const checkHelp = !checkDone && retryStage(checkWrongs) === "answer";

  function place(tray: SortTray) {
    if (current === undefined || !card) return;
    const wrongText = sortFeedback(current, tray);
    setHover(null);
    if (wrongText === null) {
      setPlaced((p) => [...p, { card: current, tray }]);
      setQueue((q) => q.slice(1));
      setFeedback(null);
      return;
    }
    const attempts = (wrongs[current] ?? 0) + 1;
    setWrongs((w) => ({ ...w, [current]: attempts }));
    setQueue((q) => requeueFirst(q, [TRANSFER]));
    setFeedback(
      retryStage(attempts) === "hint"
        ? { tray, tone: "hint", text: `"${card.text}": ${wrongText} ${HINTS[card.tray]}` }
        : { tray, tone: "wrong", text: `"${card.text}": ${wrongText}` },
    );
  }

  function trayAt(point: { x: number; y: number }): SortTray | null {
    const x = point.x - window.scrollX;
    const y = point.y - window.scrollY;
    return (
      TRAY_IDS.find((id) => {
        const r = slotEls.current[id]?.getBoundingClientRect();
        return r !== undefined && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      }) ?? null
    );
  }

  function onDrag(_: unknown, info: PanInfo) {
    const over = trayAt(info.point);
    setHover((prev) => (prev === over ? prev : over));
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    const target = trayAt(info.point);
    setHover(null);
    if (target) place(target);
  }

  function answer(choice: string) {
    if (choice === FASTEST_ANSWER.answer) setCheckDone(true);
    else setCheckWrongs((n) => n + 1);
  }

  const goTo = (n: number) => () => setScreen(n);

  // A prediction, not a test: any answer moves on, and the reveal explains it.
  function answerKasus(choice: string) {
    setKasusPick(choice);
    setPlaced([{ card: 0, tray: "mentah" }]);
  }
  const sorting = screen === 2 && !allPlaced;

  // The two trays are also the drop targets: drag a card onto one, or press its button.
  const trays = (
    <div className="lk01-trays">
      {TRAY_IDS.map((id) => {
        const t = TRAYS[id];
        const mine = placed.filter((p) => p.tray === id);
        const fb = feedback?.tray === id ? feedback : null;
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
              className={["lk01-tray", hover === id ? "is-over" : "", helpTray === id ? "is-help" : ""].join(" ")}
              ref={(el) => {
                slotEls.current[id] = el;
              }}
            >
              {screen === 2 ? (
                <button
                  type="button"
                  className="lk01-tray-head lk01-tray-btn"
                  disabled={!sorting}
                  aria-label={`Taruh kartu di: ${t.caption}`}
                  onClick={() => place(id)}
                >
                  {head}
                </button>
              ) : (
                <div className="lk01-tray-head">{head}</div>
              )}
              {helpTray === id ? <span className="lk01-here">Taruh di sini</span> : null}
              <ul className="lk01-chips" aria-label={`Kartu di ${t.caption}`}>
                {/* Only the latest two chips; the count above holds the total, so the tray never scrolls. */}
                {mine.slice(-2).map((p) => (
                  <li key={p.card} className="lk01-chip">
                    {SORT_CARDS[p.card].short}
                  </li>
                ))}
              </ul>
            </div>
            {fb ? <Feedback tone={fb.tone}>{fb.text}</Feedback> : null}
          </div>
        );
      })}
    </div>
  );

  const frame = { kelas: 0, langkah: 1, title } as const;

  if (screen === 1) {
    return (
      <LangkahFrame
        {...frame}
        screen={1}
        pandu={kasusPick ? "Ada dua jenis catatan: yang belum diolah dan yang sudah diolah." : KASUS_01.question}
        action={kasusPick ? { label: "Lanjut", onClick: goTo(2) } : undefined}
      >
        {trays}
        {kasusPick ? (
          <Feedback tone={kasusPick === KASUS_01.answer ? "right" : "hint"}>
            {kasusPick === KASUS_01.answer ? KASUS_01.right : KASUS_01.wrong}
          </Feedback>
        ) : (
          <div className="lk01-cardzone">
            <div className="lk01-card">
              <CardBody card={SORT_CARDS[0]} />
            </div>
            <div className="lk01-choices">
              {KASUS_01.choices.map((choice) => (
                <button key={choice} type="button" className="lk01-choice" onClick={() => answerKasus(choice)}>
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
            ? "Semua kartu sudah masuk kotaknya. Lanjut."
            : "Belum diolah atau sudah diolah? Seret kartu ke kotaknya, atau ketuk kotaknya."
        }
        action={allPlaced ? { label: "Lanjut", onClick: goTo(3) } : undefined}
        back={goTo(1)}
      >
        {trays}
        {card ? (
          <div className="lk01-cardzone">
            <p className="lk01-count">
              Sisa {queue.length} kartu
              {current === TRANSFER ? `. ${SORT_TRANSFER_CAPTION}` : ""}
            </p>
            <motion.div
              key={`${current}-${queue.length}`}
              className="lk01-card lk01-card--drag"
              drag
              dragSnapToOrigin
              dragMomentum={false}
              dragElastic={1}
              whileDrag={reduceMotion ? undefined : { scale: 1.03 }}
              onDrag={onDrag}
              onDragEnd={onDragEnd}
            >
              <CardBody card={card} />
            </motion.div>
          </div>
        ) : null}
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    return (
      <LangkahFrame
        {...frame}
        screen={3}
        pandu="Kiri: catatan yang belum diolah. Kanan: ringkasannya."
        action={checkDone ? { label: "Lanjut", onClick: goTo(4) } : undefined}
        back={goTo(2)}
      >
        <div className="lk01-compare">
          <figure className="lk01-side">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="lk01-side-img" src="/illustrations/kelas-0/buku-register.svg" alt="" width={96} height={96} />
            <figcaption className="lk01-side-text">412 baris catatan</figcaption>
          </figure>
          <div className="lk01-side lk01-summary">
            <span className="lk01-summary-num">412</span>
            <span className="lk01-side-text">kunjungan</span>
          </div>
        </div>
        <p className="lk01-question">Mana yang menjawab &apos;Berapa kunjungan bulan ini?&apos; paling cepat?</p>
        <div className="lk01-choices">
          {FASTEST_ANSWER.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              className={checkHelp && choice === FASTEST_ANSWER.answer ? "lk01-choice is-help" : "lk01-choice"}
              disabled={checkDone}
              onClick={() => answer(choice)}
            >
              {choice}
            </button>
          ))}
        </div>
        {checkDone ? (
          <Feedback tone="right">Betul. Satu angka ringkas menjawabnya langsung.</Feedback>
        ) : checkWrongs > 0 ? (
          <Feedback tone="wrong">Bisa, tapi kamu harus menghitung 412 baris dulu.</Feedback>
        ) : null}
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    return (
      <LangkahFrame
        {...frame}
        screen={4}
        pandu="Langkah berikutnya, kamu sendiri yang mengolah data menjadi statistik."
        action={{ label: "Lanjut", onClick: goTo(5) }}
        back={goTo(3)}
      >
        <div className="lk01-terms">
          {TRAY_IDS.map((id) => {
            const t = TRAYS[id];
            return (
              <article key={id} className="lk01-term">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="lk01-term-img" src={t.image} alt="" width={96} height={96} />
                <h2 className="lk01-term-name">{t.lead}</h2>
                <p className="lk01-term-def">{t.rest}</p>
              </article>
            );
          })}
        </div>
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(0, 1)!.takeaway;
  return (
    <LangkahFrame {...frame} screen={5} pandu="Ringkasannya sudah siap disimpan.">
      <FinishCard kelas={0} langkah={1} takeaway={takeaway} nextHref={nextHref} nextLabel={nextLabel} />
    </LangkahFrame>
  );
}
