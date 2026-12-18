"use client";

import { useState } from "react";
import { METHODS, NEEDS, RECAP_METHOD, methodFeedback, type Method } from "@/domain/learning/kelas-0";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { retryStage } from "@/domain/learning/retry-feedback";
import { FinishCard } from "./finish-card";
import { Feedback, LangkahFrame, SampleNote, type LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-3.css";

const NAMES: Record<Method, { lead: string; rest: string }> = {
  A: { lead: "Sensus", rest: ": semua unit didatangi dan dicatat. Sensus dilakukan oleh BPS." },
  B: { lead: "Survei", rest: ": sebagian unit (sampel) ditanya untuk memperkirakan keadaan semua." },
  C: {
    lead: "Kompromin",
    rest: " (Kompilasi Produk Administrasi): angka disusun dari catatan administrasi yang sudah ada, seperti buku register.",
  },
};

// Share of OPD output per method, illustrative (docs/content/kelas-0/langkah-3.md screen 3).
const SHARE: Record<Method, number> = { A: 3, B: 7, C: 90 };

const DOT_COUNT = 100;
// 37 and 71 are coprime with 100, so these pick exactly 15 and 70 dots, scattered the same way every time.
const isLit = (method: Method, i: number) =>
  method === "A" ? true : method === "B" ? (i * 37) % 100 < 15 : (i * 71 + 13) % 100 < 70;

type Play = { method: Method; key: number };

function DotGrid({ play }: { play: Play | null }) {
  const dots = Array.from({ length: DOT_COUNT }, (_, i) => i);
  const litCount = play ? dots.filter((i) => isLit(play.method, i)).length : 0;

  return (
    <div className="lk03-readout">
      <div className="lk03-ledger" data-on={play?.method === "C" ? "true" : "false"} aria-hidden="true" key={`l${play?.key ?? 0}`}>
        <svg viewBox="0 0 120 40" width="120" height="40">
          <rect x="4" y="4" width="36" height="32" rx="4" className="lk03-ledger-book" />
          <path d="M12 14h20M12 21h20M12 28h14" className="lk03-ledger-lines" />
          <path d="M48 20h56M96 12l8 8-8 8" className="lk03-ledger-arrow" />
        </svg>
      </div>
      <div
        className="lk03-grid"
        data-method={play?.method}
        key={play?.key ?? 0}
        role="img"
        aria-label={`100 warga, ${litCount} bertanda`}
      >
        {dots.map((i) => {
          const lit = play !== null && isLit(play.method, i);
          return (
            <span
              key={i}
              className={lit ? "lk03-dot lk03-dot--lit" : "lk03-dot"}
              style={lit ? { animationDelay: `${((i % 10) + Math.floor(i / 10)) * 16}ms` } : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}

function MethodButtons({
  onChoose,
  help,
  disabled,
}: {
  onChoose: (m: Method) => void;
  help: Method | null;
  disabled: boolean;
}) {
  return (
    <div className="lk03-methods">
      {METHODS.map((m) => (
        <button
          key={m.id}
          type="button"
          className={help === m.id ? "lk03-method is-help" : "lk03-method"}
          aria-label={`Cara: ${m.caption}`}
          disabled={disabled}
          onClick={() => onChoose(m.id)}
        >
          {m.caption}
        </button>
      ))}
    </div>
  );
}

export function Langkah03({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const [screen, setScreen] = useState(1);
  const [play, setPlay] = useState<Play | null>(null);
  const [needIndex, setNeedIndex] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "wrong" | "hint"; text: string } | null>(null);
  const [recapDone, setRecapDone] = useState(false);

  const need = NEEDS[needIndex];
  const lastNeed = needIndex === NEEDS.length - 1;
  const help = retryStage(wrongs) === "answer" && !solved ? (screen === 3 ? RECAP_METHOD.answer : need.method) : null;
  const playedResult = play ? METHODS.find((m) => m.id === play.method)!.result : null;

  const hints: Record<Method, string> = {
    A: "Petunjuk: tidak ada yang dilewati, semua didatangi.",
    B: "Petunjuk: hanya sebagian yang dipilih, lalu ditanya.",
    C: "Petunjuk: angkanya sudah ada di buku catatan.",
  };

  function replay(method: Method) {
    setPlay((p) => ({ method, key: (p?.key ?? 0) + 1 }));
  }

  // Both the need screen and the recap check share the same retry flow.
  function choose(method: Method, answer: Method, wrongText: string | null, onRight: () => void) {
    replay(method);
    if (method === answer) {
      setFeedback(null);
      onRight();
      return;
    }
    const attempts = wrongs + 1;
    setWrongs(attempts);
    const text = wrongText ?? "";
    setFeedback(
      retryStage(attempts) === "hint" ? { tone: "hint", text: `${text} ${hints[answer]}` } : { tone: "wrong", text },
    );
  }

  function chooseForNeed(method: Method) {
    choose(method, need.method, methodFeedback(needIndex, method), () => setSolved(true));
  }

  function chooseForRecap(method: Method) {
    choose(method, RECAP_METHOD.answer, method === RECAP_METHOD.answer ? null : RECAP_METHOD.wrong, () =>
      setRecapDone(true),
    );
  }

  function nextNeed() {
    setNeedIndex((n) => n + 1);
    setWrongs(0);
    setSolved(false);
    setFeedback(null);
    setPlay(null);
  }

  function toScreen(n: number) {
    setScreen(n);
    setWrongs(0);
    setFeedback(null);
  }

  const readout = <DotGrid play={play} />;
  const result = playedResult ? <p className="lk03-result">{playedResult}</p> : null;

  if (screen === 1) {
    return (
      <LangkahFrame
        kelas={0}
        langkah={3}
        title={title}
        screen={1}
        pandu="Angka bisa didapat dengan tiga cara. Kamu yang memilih cara untuk tiap kebutuhan."
        readout={readout}
        action={{ label: "Lanjut", onClick: () => toScreen(2) }}
      >
        <MethodButtons onChoose={replay} help={null} disabled={false} />
        {result}
        <p className="lk03-need">{NEEDS[0].text}</p>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    const open = !(solved && lastNeed);
    return (
      <LangkahFrame
        kelas={0}
        langkah={3}
        title={title}
        screen={2}
        pandu="Baca kebutuhannya, lalu pilih cara mendapatkan angkanya."
        readout={readout}
        action={open ? undefined : { label: "Lanjut", onClick: () => toScreen(3) }}
      >
        <p className="lk03-count">
          Kebutuhan {needIndex + 1} dari {NEEDS.length}
        </p>
        <p className="lk03-need">{need.text}</p>
        <MethodButtons onChoose={chooseForNeed} help={help} disabled={solved} />
        {result}
        {feedback ? <Feedback tone={feedback.tone}>{feedback.text}</Feedback> : null}
        {solved && !lastNeed ? (
          <button type="button" className="ps-btn lk03-next" onClick={nextNeed}>
            Lanjut
          </button>
        ) : null}
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    return (
      <LangkahFrame
        kelas={0}
        langkah={3}
        title={title}
        screen={3}
        pandu="Lihat seberapa sering tiap cara dipakai, lalu jawab satu pertanyaan."
        readout={readout}
        action={recapDone ? { label: "Lanjut", onClick: () => toScreen(4) } : undefined}
      >
        <figure className="lk03-share">
          <div className="lk03-bars">
            {METHODS.map((m) => (
              <div key={m.id} className={`lk03-bar lk03-bar--${m.id}`}>
                <span className="lk03-bar-label">{m.caption}</span>
                <span className="lk03-bar-track" aria-hidden="true">
                  <span className="lk03-bar-fill" style={{ width: `${SHARE[m.id]}%` }} />
                </span>
                {m.id === "A" ? <span className="lk03-bar-tag">dikerjakan BPS</span> : null}
              </div>
            ))}
          </div>
          <figcaption className="lk03-share-caption">Di OPD, sebagian besar angka datang dari catatan</figcaption>
          <SampleNote />
        </figure>
        <p className="lk03-need">Rekap kunjungan di Langkah 0.2 tadi didapat dengan cara apa?</p>
        <MethodButtons onChoose={chooseForRecap} help={help} disabled={recapDone} />
        {result}
        {feedback ? <Feedback tone={feedback.tone}>{feedback.text}</Feedback> : null}
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    return (
      <LangkahFrame
        kelas={0}
        langkah={3}
        title={title}
        screen={4}
        pandu="Rekap yang kamu buat tadi adalah Kompromin. Pekerjaan harianmu termasuk kegiatan statistik."
        readout={readout}
        action={{ label: "Lanjut", onClick: () => toScreen(5) }}
      >
        <ul className="lk03-names">
          {METHODS.map((m) => (
            <li key={m.id} className="lk03-name" data-reveal={m.id}>
              <span className="lk03-caption">{m.caption}</span>
              <span className="lk03-named">
                <strong>{NAMES[m.id].lead}</strong>
                {NAMES[m.id].rest}
              </span>
            </li>
          ))}
        </ul>
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(0, 3)!.takeaway;
  return (
    <LangkahFrame
      kelas={0}
      langkah={3}
      title={title}
      screen={5}
      pandu="Ringkasannya sudah siap disimpan."
      readout={readout}
    >
      <FinishCard kelas={0} langkah={3} takeaway={takeaway} nextHref={nextHref} nextLabel={nextLabel} />
    </LangkahFrame>
  );
}
