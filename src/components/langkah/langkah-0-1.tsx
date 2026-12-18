"use client";

import { motion, useReducedMotion, type PanInfo } from "motion/react";
import { useRef, useState } from "react";
import { FASTEST_ANSWER, SORT_CARDS, sortFeedback, type SortTray } from "@/domain/learning/kelas-0";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { retryStage } from "@/domain/learning/retry-feedback";
import { FinishCard } from "./finish-card";
import { Feedback, LangkahFrame, type LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-1.css";

const TRAY_IDS: SortTray[] = ["mentah", "olah"];

const TRAYS: Record<SortTray, { caption: string; lead: string; rest: string }> = {
  mentah: {
    caption: "Belum diolah",
    lead: "Data",
    rest: ": kumpulan fakta atau catatan yang masih mentah, belum diolah.",
  },
  olah: {
    caption: "Sudah diolah",
    lead: "Statistik",
    rest: ": data yang sudah diolah menjadi ringkasan, misalnya jumlah, persentase, atau rata-rata.",
  },
};

// Second wrong attempt: one short nudge toward what the right tray means.
const HINTS: Record<SortTray, string> = {
  mentah: "Petunjuk: ini catatan satu per satu, belum ada yang dihitung.",
  olah: "Petunjuk: ini sudah satu angka hasil hitungan.",
};

type FeedbackState = { tray: SortTray; tone: "wrong" | "hint"; text: string };

export function Langkah01({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const reduceMotion = useReducedMotion();
  const [screen, setScreen] = useState(1);
  const [cardIndex, setCardIndex] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const [placed, setPlaced] = useState<{ card: number; tray: SortTray }[]>([]);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [hover, setHover] = useState<SortTray | null>(null);
  const [checkWrongs, setCheckWrongs] = useState(0);
  const [checkDone, setCheckDone] = useState(false);
  const slotEls = useRef<Record<SortTray, HTMLDivElement | null>>({ mentah: null, olah: null });

  const allPlaced = cardIndex >= SORT_CARDS.length;
  const card = allPlaced ? null : SORT_CARDS[cardIndex];
  const helpTray = card && retryStage(wrongs) === "answer" ? card.tray : null;
  const checkHelp = !checkDone && retryStage(checkWrongs) === "answer";

  function place(tray: SortTray) {
    if (!card) return;
    const wrongText = sortFeedback(cardIndex, tray);
    setHover(null);
    if (wrongText === null) {
      setPlaced((p) => [...p, { card: cardIndex, tray }]);
      setCardIndex((c) => c + 1);
      setWrongs(0);
      setFeedback(null);
      return;
    }
    const attempts = wrongs + 1;
    setWrongs(attempts);
    setFeedback(
      retryStage(attempts) === "hint"
        ? { tray, tone: "hint", text: `${wrongText} ${HINTS[card.tray]}` }
        : { tray, tone: "wrong", text: wrongText },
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

  const next = () => setScreen((s) => s + 1);

  // Two piles that grow with every right card: a long raw list, and short summary chips.
  const rawRows = placed.filter((p) => p.tray === "mentah").flatMap((p) => SORT_CARDS[p.card].preview.filter((l) => l !== "..."));
  const chips = placed.filter((p) => p.tray === "olah").map((p) => ({ card: p.card, text: SORT_CARDS[p.card].preview[0] }));
  // The two piles are also the drop targets: drag a card onto a pile, or press the pile's button.
  const sorting = screen === 2 && !allPlaced;
  const readout = (
    <div className="lk01-piles">
      {TRAY_IDS.map((id) => {
        const t = TRAYS[id];
        const fb = feedback?.tray === id ? feedback : null;
        return (
          <div
            key={id}
            className={["lk01-pile", hover === id ? "is-over" : "", helpTray === id ? "is-help" : ""].join(" ")}
            ref={(el) => {
              slotEls.current[id] = el;
            }}
          >
            {screen === 2 ? (
              <button
                type="button"
                className="lk01-pile-title lk01-pile-btn"
                disabled={!sorting}
                aria-label={`Taruh kartu di: ${t.caption}`}
                onClick={() => place(id)}
              >
                {t.caption}
                {helpTray === id ? <span className="lk01-here">Taruh di sini</span> : null}
              </button>
            ) : screen === 4 ? (
              <p className="lk01-name">
                <strong>{t.lead}</strong>
                {t.rest}
              </p>
            ) : (
              <p className="lk01-pile-title">{t.caption}</p>
            )}
            {fb ? <Feedback tone={fb.tone}>{fb.text}</Feedback> : null}
            {id === "mentah" ? (
              <ul className="lk01-rows" aria-label="Catatan yang belum diolah">
                {rawRows.map((line, i) => (
                  <li key={i} className="lk01-row">
                    {line}
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="lk01-chips" aria-label="Ringkasan yang sudah diolah">
                {chips.map((c) => (
                  <li key={c.card} className="lk01-chip">
                    {c.text}
                  </li>
                ))}
              </ul>
            )}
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
        pandu="Setiap hari kamu memegang banyak catatan dan angka. Tidak semuanya sama."
        readout={readout}
        action={{ label: "Lanjut", onClick: next }}
      >
        <div className="lk01-cardzone">
          <p className="lk01-count">Kartu 1 dari {SORT_CARDS.length}</p>
          <div className="lk01-card">
            {SORT_CARDS[0].text}
            <ul className="lk01-preview" aria-label="Isi kartu">
              {SORT_CARDS[0].preview.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </div>
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    return (
      <LangkahFrame
        {...frame}
        screen={2}
        pandu="Seret kartu ke kotak yang pas: masih mentah, atau sudah diringkas?"
        readout={readout}
        action={allPlaced ? { label: "Lanjut", onClick: next } : undefined}
      >
        {card ? (
          <div className="lk01-cardzone">
            <p className="lk01-count">
              Kartu {cardIndex + 1} dari {SORT_CARDS.length}
            </p>
            <motion.div
              key={cardIndex}
              className="lk01-card lk01-card--drag"
              drag
              dragSnapToOrigin
              dragMomentum={false}
              dragElastic={1}
              whileDrag={reduceMotion ? undefined : { scale: 1.03 }}
              onDrag={onDrag}
              onDragEnd={onDragEnd}
            >
              {card.text}
              <ul className="lk01-preview" aria-label="Isi kartu">
                {card.preview.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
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
        pandu="Yang kiri panjang dan mentah. Yang kanan pendek dan sudah diringkas."
        readout={readout}
        action={checkDone ? { label: "Lanjut", onClick: next } : undefined}
      >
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
        readout={readout}
        action={{ label: "Lanjut", onClick: next }}
      />
    );
  }

  const takeaway = builtLangkah(0, 1)!.takeaway;
  return (
    <LangkahFrame {...frame} screen={5} pandu="Ringkasannya sudah siap disimpan.">
      <FinishCard kelas={0} langkah={1} takeaway={takeaway} nextHref={nextHref} nextLabel={nextLabel} />
    </LangkahFrame>
  );
}
