"use client";

import { useState } from "react";
import { METHODS, NEEDS, RECAP_METHOD, methodFeedback, type Method } from "@/domain/learning/kelas-0";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { practiceOrder, requeueFirst } from "@/domain/learning/practice-queue";
import { retryStage } from "@/domain/learning/retry-feedback";
import { FinishCard } from "./finish-card";
import { LangkahFrame, type LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-3.css";

const NAMES: Record<Method, { term: string; definition: string }> = {
  A: { term: "Sensus", definition: "Semua unit didatangi dan dicatat. Sensus dilakukan oleh BPS." },
  B: { term: "Survei", definition: "Sebagian unit (sampel) ditanya untuk memperkirakan keadaan semua." },
  C: {
    term: "Kompromin",
    definition:
      "Kompilasi Produk Administrasi: angka disusun dari catatan administrasi yang sudah ada, seperti buku register.",
  },
};

const ICONS: Record<Method, string> = {
  A: "/illustrations/kelas-0/cara-datangi-semua.svg",
  B: "/illustrations/kelas-0/cara-tanya-sebagian.svg",
  C: "/illustrations/kelas-0/cara-ambil-catatan.svg",
};

// Who uses which method (docs/kurikulum/ringkasan-pembelajaran-pss.md:279-280), no percentages.
const USERS: { term: string; who: string }[] = [
  { term: "Sensus", who: "BPS" },
  { term: "Survei", who: "BPS dan OPD" },
  { term: "Kompromin", who: "BPS dan OPD" },
];

const HINTS: Record<Method, string> = {
  A: "Petunjuk: tidak ada yang dilewati, semua didatangi.",
  B: "Petunjuk: hanya sebagian yang dipilih, lalu ditanya.",
  C: "Petunjuk: angkanya sudah ada di buku catatan.",
};

const TRANSFER_INDEX = NEEDS.length - 1;

type Pick = { method: Method; right: boolean };
type Message = { tone: "wrong" | "hint"; text: string };

function MethodButtons({
  onChoose,
  selected,
  help,
  disabled,
}: {
  onChoose: (m: Method) => void;
  selected: Method | null;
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
          data-selected={selected === m.id ? "true" : undefined}
          aria-label={`Cara: ${m.caption}`}
          aria-pressed={selected === null ? undefined : selected === m.id}
          disabled={disabled}
          onClick={() => onChoose(m.id)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lk03-method-icon" src={ICONS[m.id]} alt="" />
          <span className="lk03-method-caption">{m.caption}</span>
        </button>
      ))}
    </div>
  );
}

export function Langkah03({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const [screen, setScreen] = useState(1);
  const [explored, setExplored] = useState<Method | null>(null);
  // Kasus moves on only after all three methods were tapped once.
  const [seen, setSeen] = useState<Method[]>([]);
  // Need indexes still to answer; a missed need goes to the end. The transfer need stays last.
  const [queue, setQueue] = useState<number[]>(() =>
    practiceOrder(
      NEEDS.map((_, i) => i),
      (i) => NEEDS[i].method,
      Math.random,
      [TRANSFER_INDEX],
    ),
  );
  const [misses, setMisses] = useState<Record<number, number>>({});
  const [pick, setPick] = useState<Pick | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [recapMisses, setRecapMisses] = useState(0);
  const [recapDone, setRecapDone] = useState(false);

  const needIndex = queue[0];
  const need = needIndex === undefined ? null : NEEDS[needIndex];
  const needHelp =
    need && needIndex !== undefined && retryStage(misses[needIndex] ?? 0) === "answer" && !pick?.right
      ? need.method
      : null;
  const recapHelp = retryStage(recapMisses) === "answer" && !recapDone ? RECAP_METHOD.answer : null;
  const resultOf = (m: Method | null) => (m ? METHODS.find((x) => x.id === m)!.result : null);

  // Right answers show the method's result sentence in the dock; wrong ones show the message.
  const dockFeedback = pick?.right
    ? { tone: "right" as const, text: resultOf(pick.method) ?? "" }
    : message;

  function toScreen(n: number) {
    setScreen(n);
    setPick(null);
    setMessage(null);
  }

  function chooseForNeed(method: Method) {
    if (!need || needIndex === undefined || pick) return;
    const right = method === need.method;
    setPick({ method, right });
    if (right) {
      setMessage(null);
      return;
    }
    const attempts = (misses[needIndex] ?? 0) + 1;
    setMisses((m) => ({ ...m, [needIndex]: attempts }));
    const text = methodFeedback(needIndex, method) ?? "";
    setMessage(
      retryStage(attempts) === "hint"
        ? { tone: "hint", text: `${text} ${HINTS[need.method]}` }
        : { tone: "wrong", text },
    );
  }

  function nextNeed() {
    const wasRight = pick?.right ?? false;
    setPick(null);
    setMessage(null);
    if (!wasRight) {
      setQueue((q) => requeueFirst(q, [NEEDS.length - 1]));
      return;
    }
    const rest = queue.slice(1);
    setQueue(rest);
    if (rest.length === 0) toScreen(3);
  }

  // The recap is a single question, so it keeps free retries.
  function chooseForRecap(method: Method) {
    setPick({ method, right: method === RECAP_METHOD.answer });
    if (method === RECAP_METHOD.answer) {
      setRecapDone(true);
      setMessage(null);
      return;
    }
    const attempts = recapMisses + 1;
    setRecapMisses(attempts);
    setMessage(
      retryStage(attempts) === "hint"
        ? { tone: "hint", text: `${RECAP_METHOD.wrong} ${HINTS[RECAP_METHOD.answer]}` }
        : { tone: "wrong", text: RECAP_METHOD.wrong },
    );
  }

  const base = { kelas: 0, langkah: 3, title } as const;

  if (screen === 1) {
    return (
      <LangkahFrame
        {...base}
        screen={1}
        pandu={
          seen.length === METHODS.length
            ? "Sudah lihat ketiganya. Sekarang pilih cara untuk tiap kebutuhan."
            : `Angka bisa didapat dengan tiga cara. Ketuk tiap cara untuk melihat bedanya (${seen.length} dari ${METHODS.length}).`
        }
        action={seen.length === METHODS.length ? { label: "Lanjut", onClick: () => toScreen(2) } : undefined}
      >
        <div className="lk03-group">
          <MethodButtons
            onChoose={(m) => {
              setExplored(m);
              setSeen((s) => (s.includes(m) ? s : [...s, m]));
            }}
            selected={explored}
            help={null}
            disabled={false}
          />
          {explored ? <p className="lk03-result">{resultOf(explored)}</p> : null}
        </div>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    const answered = pick !== null;
    return (
      <LangkahFrame
        {...base}
        screen={2}
        feedback={dockFeedback}
        pandu="Baca kebutuhannya, lalu pilih cara mendapatkan angkanya."
        back={() => toScreen(1)}
        action={
          !need
            ? { label: "Lanjut", onClick: () => toScreen(3) }
            : answered
              ? { label: "Lanjut", onClick: nextNeed }
              : undefined
        }
      >
        {need ? (
          <>
            <div className="lk03-group">
              <p className="lk03-need">{need.text}</p>
            </div>
            <MethodButtons
              onChoose={chooseForNeed}
              selected={pick?.method ?? null}
              help={needHelp}
              disabled={answered}
            />
          </>
        ) : (
          <p className="lk03-result">Semua kebutuhan sudah terjawab.</p>
        )}
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    return (
      <LangkahFrame
        {...base}
        screen={3}
        feedback={dockFeedback}
        pandu="Jawab satu pertanyaan, lalu lihat siapa memakai cara apa."
        back={() => toScreen(2)}
        action={recapDone ? { label: "Lanjut", onClick: () => toScreen(4) } : undefined}
      >
        <div className="lk03-group">
          <p className="lk03-need">Rekap kunjungan di Langkah 0.2 tadi didapat dengan cara apa?</p>
        </div>
        <MethodButtons
          onChoose={chooseForRecap}
          selected={recapDone ? RECAP_METHOD.answer : null}
          help={recapHelp}
          disabled={recapDone}
        />
        {recapDone ? (
          <figure className="lk03-share">
            <figcaption className="lk03-share-title">Siapa memakai cara apa?</figcaption>
            <table className="lk03-table">
              <thead>
                <tr>
                  <th scope="col">Cara</th>
                  <th scope="col">Dipakai oleh</th>
                </tr>
              </thead>
              <tbody>
                {USERS.map((u) => (
                  <tr key={u.term}>
                    <th scope="row">{u.term}</th>
                    <td>{u.who}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="lk03-share-caption">Sensus dikerjakan BPS. OPD memakai survei atau Kompromin.</p>
          </figure>
        ) : null}
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    return (
      <LangkahFrame
        {...base}
        screen={4}
        wide
        pandu="Rekap yang kamu buat tadi adalah Kompromin. Pekerjaan harianmu termasuk kegiatan statistik."
        back={() => toScreen(3)}
        action={{ label: "Lanjut", onClick: () => toScreen(5) }}
      >
        <ul className="lk03-names">
          {METHODS.map((m) => (
            <li key={m.id} className="lk03-name">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="lk03-name-icon" src={ICONS[m.id]} alt="" />
              <p className="lk03-term">{NAMES[m.id].term}</p>
              <p className="lk03-definition">{NAMES[m.id].definition}</p>
            </li>
          ))}
        </ul>
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(0, 3)!.takeaway;
  return (
    <LangkahFrame {...base} screen={5} pandu="Ringkasannya sudah siap disimpan.">
      <FinishCard kelas={0} langkah={3} takeaway={takeaway} nextHref={nextHref} nextLabel={nextLabel} />
    </LangkahFrame>
  );
}
