"use client";

import { useState } from "react";
import { METHODS, NEEDS, RECAP_METHOD, methodFeedback, type Method } from "@/domain/learning/kelas-0";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { practiceOrder } from "@/domain/learning/practice-queue";
import { AnswerResult } from "./answer-result";
import { FinishSummary, useFinishLangkah } from "./finish-card";
import { ResultSlot } from "./result-slot";
import { LangkahFrame, type LangkahPlayerProps } from "./langkah-frame";
import "./langkah-0-3.css";

const NAMES: Record<Method, { term: string; definition: string; wrong: string }> = {
  A: {
    term: "Sensus",
    definition: "Semua unit didatangi dan dicatat. Sensus dilakukan oleh BPS.",
    wrong: "Sensus mendatangi semua unit, sedangkan di sini tidak ada yang didatangi.",
  },
  B: {
    term: "Survei",
    definition: "Sebagian unit (sampel) ditanya untuk memperkirakan keadaan semua.",
    wrong: "Survei menanyai sebagian unit, sedangkan di sini angkanya sudah ada di catatan.",
  },
  C: {
    term: "Kompromin",
    definition:
      "Kompilasi Produk Administrasi: angka disusun dari catatan administrasi yang sudah ada, seperti buku register.",
    wrong: "",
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

const TRANSFER_INDEX = NEEDS.length - 1;
const RIGHT_REASON = (m: Method) => METHODS.find((x) => x.id === m)!.result;

/** One question with free retries: the picks that missed stay marked, the answer is never shown. */
function useChoice<T>() {
  const [wrong, setWrong] = useState<T[]>([]);
  const [misses, setMisses] = useState(0);
  const [right, setRight] = useState<T | null>(null);
  return {
    wrong,
    misses,
    right,
    choose(value: T, answer: T) {
      if (right !== null) return;
      if (value === answer) setRight(value);
      else {
        setWrong((w) => (w.includes(value) ? w : [...w, value]));
        setMisses((n) => n + 1);
      }
    },
    reset() {
      setWrong([]);
      setMisses(0);
      setRight(null);
    },
  };
}

type Choice = ReturnType<typeof useChoice<Method>>;

function MethodChoices({
  onChoose,
  choice,
  pressed,
  seen,
}: {
  onChoose: (m: Method) => void;
  choice?: Choice;
  pressed?: Method | null;
  seen?: Method[];
}) {
  return (
    <div className="lk03-methods">
      {METHODS.map((m) => (
        <button
          key={m.id}
          type="button"
          className="lk03-method lk-choice"
          data-state={choice?.right === m.id ? "right" : choice?.wrong.includes(m.id) ? "wrong" : undefined}
          data-seen={seen?.includes(m.id) || undefined}
          aria-label={`Cara: ${m.caption}`}
          aria-pressed={pressed === undefined ? undefined : pressed === m.id}
          // aria-disabled, not disabled: a pressed choice keeps keyboard focus; the handler ignores it.
          aria-disabled={choice?.right != null || undefined}
          onClick={() => onChoose(m.id)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lk03-method-icon" src={ICONS[m.id]} alt="" />
          <span>{m.caption}</span>
        </button>
      ))}
    </div>
  );
}

/** Changes with every new result of a choice, so its ResultSlot scrolls the result into view. */
function choiceSignal(choice: Choice, scope: string): string | null {
  if (choice.right !== null) return `${scope}-right`;
  return choice.misses > 0 ? `${scope}-${choice.misses}` : null;
}

function ChoiceResult({ choice, wrongReason, rightReason }: { choice: Choice; wrongReason: string; rightReason: string }) {
  if (choice.right !== null) return <AnswerResult key="right" tone="right" text="Tepat!" reason={rightReason} />;
  if (choice.misses > 0) {
    return <AnswerResult key={choice.misses} tone="wrong" text="Belum tepat. Coba lagi." reason={wrongReason} />;
  }
  return null;
}

export function Langkah03({ title, nextHref, nextLabel }: LangkahPlayerProps) {
  const [screen, setScreen] = useState(1);
  const [explored, setExplored] = useState<Method | null>(null);
  // Kasus moves on only after all three methods were tapped once.
  const [seen, setSeen] = useState<Method[]>([]);
  // Needs 1 to 3 are shuffled once with no answer pattern; the transfer need stays last.
  const [order] = useState<number[]>(() =>
    practiceOrder(
      NEEDS.map((_, i) => i),
      (i) => NEEDS[i].method,
      Math.random,
      [TRANSFER_INDEX],
    ),
  );
  const [position, setPosition] = useState(0);
  const needChoice = useChoice<Method>();
  const recapChoice = useChoice<Method>();
  const nameChoice = useChoice<Method>();
  const finishing = useFinishLangkah(0, 3, nextHref, nextLabel);
  const [lastPick, setLastPick] = useState<Method | null>(null);

  const needIndex = order[position];
  const need = NEEDS[needIndex];
  const lastNeed = position === order.length - 1;
  const base = { title } as const;
  const goTo = (n: number) => () => setScreen(n);

  if (screen === 1) {
    const all = seen.length === METHODS.length;
    return (
      <LangkahFrame
        {...base}
        screen={1}
        pandu="Ketuk tiap cara untuk melihat bedanya."
        action={{ label: "Lanjut", onClick: goTo(2), disabled: !all }}
      >
        <MethodChoices
          pressed={explored}
          seen={seen}
          onChoose={(m) => {
            setExplored(m);
            setSeen((s) => (s.includes(m) ? s : [...s, m]));
          }}
        />
        <ResultSlot signal={explored}>
          {explored ? <p className="lk03-result">{RIGHT_REASON(explored)}</p> : null}
        </ResultSlot>
      </LangkahFrame>
    );
  }

  if (screen === 2) {
    return (
      <LangkahFrame
        {...base}
        screen={2}
        pandu="Pilih cara yang pas untuk kebutuhan ini."
        back={goTo(1)}
        action={
          lastNeed
            ? { label: "Lanjut", onClick: goTo(3), disabled: needChoice.right === null }
            : {
                label: "Berikutnya",
                onClick: () => {
                  setPosition((p) => p + 1);
                  needChoice.reset();
                },
                disabled: needChoice.right === null,
              }
        }
      >
        <p className="lk03-need lk-material">{need.text}</p>
        <MethodChoices choice={needChoice} onChoose={(m) => needChoice.choose(m, need.method)} />
        <ResultSlot signal={choiceSignal(needChoice, String(position))}>
          <ChoiceResult
            choice={needChoice}
            wrongReason={needChoice.wrong.length ? (methodFeedback(needIndex, needChoice.wrong[needChoice.wrong.length - 1]) ?? "") : ""}
            rightReason={RIGHT_REASON(need.method)}
          />
        </ResultSlot>
      </LangkahFrame>
    );
  }

  if (screen === 3) {
    return (
      <LangkahFrame
        {...base}
        screen={3}
        pandu="Rekap kunjungan di Langkah sebelumnya didapat dengan cara apa?"
        back={goTo(2)}
        action={{ label: "Lanjut", onClick: goTo(4), disabled: recapChoice.right === null }}
      >
        <MethodChoices choice={recapChoice} onChoose={(m) => recapChoice.choose(m, RECAP_METHOD.answer)} />
        <ResultSlot signal={choiceSignal(recapChoice, "recap")}>
          <ChoiceResult
            choice={recapChoice}
            wrongReason={RECAP_METHOD.wrong}
            rightReason={RIGHT_REASON(RECAP_METHOD.answer)}
          />
        </ResultSlot>
        <figure className="lk03-share">
          <figcaption className="lk03-share-title">Siapa memakai cara apa?</figcaption>
          <table className="lk03-table lk-material">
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
      </LangkahFrame>
    );
  }

  if (screen === 4) {
    const named = nameChoice.right !== null;
    return (
      <LangkahFrame
        {...base}
        screen={4}
        wide={named}
        pandu={
          named
            ? "Rekap yang kamu buat tadi adalah Kompromin. Pekerjaan harianmu termasuk kegiatan statistik."
            : "Pilih nama untuk cara ini."
        }
        back={goTo(3)}
        action={{ label: "Lanjut", onClick: goTo(5), disabled: !named }}
      >
        {named ? (
          <ul className="lk03-names">
            {METHODS.map((m) => (
              <li key={m.id} className="lk03-name lk-material">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="lk03-name-icon" src={ICONS[m.id]} alt="" />
                <p className="lk03-term">{NAMES[m.id].term}</p>
                <p className="lk03-definition">{NAMES[m.id].definition}</p>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <div className="lk03-name lk-material">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="lk03-name-icon" src={ICONS.C} alt="" />
              <p className="lk03-need">{METHODS[2].caption}</p>
              <p className="lk03-definition">{NAMES.C.definition}</p>
            </div>
            <div className="lk03-methods">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="lk03-term-choice lk-choice"
                  data-state={nameChoice.wrong.includes(m.id) ? "wrong" : undefined}
                  onClick={() => {
                    setLastPick(m.id);
                    nameChoice.choose(m.id, "C");
                  }}
                >
                  {NAMES[m.id].term}
                </button>
              ))}
            </div>
          </>
        )}
        <ResultSlot signal={choiceSignal(nameChoice, "name")}>
          <ChoiceResult
            choice={nameChoice}
            wrongReason={lastPick ? NAMES[lastPick].wrong : ""}
            rightReason={NAMES.C.definition}
          />
        </ResultSlot>
      </LangkahFrame>
    );
  }

  const takeaway = builtLangkah(0, 3)!.takeaway;
  return (
    <LangkahFrame
      {...base}
      screen={5}
      pandu="Ringkasannya sudah siap disimpan."
      action={finishing.action}
      back={finishing.saved ? undefined : goTo(4)}
    >
      <FinishSummary takeaway={takeaway} saved={finishing.saved} failed={finishing.failed} />
    </LangkahFrame>
  );
}
