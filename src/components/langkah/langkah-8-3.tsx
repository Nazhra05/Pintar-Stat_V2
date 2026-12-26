"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useDragControls, type PanInfo } from "motion/react";
import { completeLangkah } from "@/app/belajar/actions";
import { dropTargetAt } from "@/components/langkah/ila/drop-target";
import {
  IlaShell,
  IlaSummaryCard,
  useLessonStepPersistence,
  type IlaDockFeedback,
  type IlaHint,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene as Picture, sceneSrc } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  ACTIONS,
  ACTION_NAMES,
  LESSON_83_TOTAL_STEPS,
  NO_DECISION,
  bannerOf,
  noteText,
  proposalCaseOf,
  proposalResults,
  repairCaseOf,
  repairOutcome,
  tableCaseOf,
  tableOutcome,
  type Decision,
  type Mishap,
  type Proposal,
  type ProposalResult,
  type Repair,
  type Scene,
  type StuckNote,
  type TableCase,
  type TopicArt,
} from "@/domain/learning/kelas-8-3";
import { CARD } from "./cards/card-8-3";
import "./langkah-8-3.css";

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ---------- The subjects of screens 2 and 3 ---------- */

/** Where another Langkah has the picture already. */
const SHARED_TOPICS: Partial<Record<TopicArt, { readonly name: string; readonly width: number; readonly height: number }>> = {
  waterfall: { name: "spring", width: 128, height: 112 },
  playground: { name: "file-slide", width: 144, height: 144 },
};

const topicPicture = (art: TopicArt) => SHARED_TOPICS[art] ?? { name: `topic-${art}`, width: 144, height: 144 };

/* ---------- What happens, in two halves with one frame ---------- */

/** What is there, and what comes into it with a motion of its own. */
interface Stage {
  readonly back: string;
  readonly front: string;
  readonly motion: string;
}

const stage = (name: string, motion = "l83-arrives"): Stage => ({ back: `update-${name}`, front: `update-${name}-front`, motion });

/** `children` lies on top, 440 by 232: the words, and the subject it is about. */
function StageArt({ stage: { back, front, motion }, children }: { readonly stage: Stage; readonly children?: ReactNode }) {
  return (
    <svg className="l83-scene" viewBox="0 0 440 232" aria-hidden="true">
      <image href={sceneSrc(back)} width="440" height="232" />
      <image className={motion} href={sceneSrc(front)} width="440" height="232" />
      {children}
    </svg>
  );
}

function Words({ x, y, size, children }: { readonly x: number; readonly y: number; readonly size: number; readonly children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill="#0E1A2B">
      {children}
    </text>
  );
}

/** The subject, standing with its middle at `x` and its foot at `y`. */
function Topic({ art, x, y, size }: { readonly art: TopicArt; readonly x: number; readonly y: number; readonly size: number }) {
  return <image href={sceneSrc(topicPicture(art).name)} x={x - size / 2} y={y - size} width={size} height={size} />;
}

/* ---------- Screen 1: what the office does with the table ---------- */

const TABLE_MOTIONS = {
  phone: { fooled: "l83-grows", done: "l83-grows" },
  bicycle: { fooled: "l83-rolls", done: "l83-rolls" },
  exercise: { fooled: "l83-grows", done: "l83-hops" },
  shelter: { fooled: "l83-falls", done: "l83-arrives" },
} as const;

const tableStage = (current: TableCase, how: "fooled" | "done") => stage(`${current.art}-${how}`, TABLE_MOTIONS[current.art][how]);

/** Left what the office does, right those who are not in the figure: they stay the same. */
function TableScene({ current, fooled }: { readonly current: TableCase; readonly fooled: boolean }) {
  return (
    <StageArt stage={tableStage(current, fooled ? "fooled" : "done")}>
      {fooled ? <Words x={109} y={41} size={25}>{bannerOf(current)}</Words> : null}
    </StageArt>
  );
}

/** The table on the desk. Without `held` the years cannot be pressed; without `onTake` nothing can. */
function YearTable({ current, note, held = null, over = null, onStick, onTake }: {
  readonly current: TableCase;
  readonly note: StuckNote | null;
  readonly held?: number | null;
  readonly over?: number | null;
  readonly onStick?: (year: number) => void;
  readonly onTake?: () => void;
}) {
  const { title, total, unit, years, values, sentences } = current;
  return (
    <div className="l83-table" role="group" aria-label={`Tabel ${title}`}>
      <h2>{title}</h2>
      <p>Dari {total} {unit}</p>
      {years.map((year, at) => (
        <div key={year} className={`l83-row ${over === at ? "l83-row--over" : ""}`} data-year>
          <button
            type="button"
            className="l83-year"
            aria-label={`Tahun ${year}: ${values[at]} ${unit}`}
            disabled={held === null}
            onClick={() => onStick?.(at)}
          >
            <span>{year}</span>
            <strong>{values[at]}</strong>
          </button>
          {note?.year === at ? (
            <button
              type="button"
              className="l83-stuck"
              aria-label={`Lepas catatan dari ${year}: ${sentences[note.sentence].text}`}
              disabled={!onTake}
              onClick={onTake}
            >
              {sentences[note.sentence].text}
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

const yearAt = (event: Event, info: PanInfo) =>
  dropTargetAt((event.target as Element).closest(".l83-stage")?.querySelectorAll("[data-year]"), info);

/** A sentence of the pad: tap it and then a year, or drag it there. */
function Slip({ text, held, onTap, onHover, onDrop }: {
  readonly text: string;
  readonly held: boolean;
  readonly onTap: () => void;
  readonly onHover: (year: number | null) => void;
  readonly onDrop: (year: number | null) => void;
}) {
  const dragged = useRef(false);
  const controls = useDragControls();
  return (
    <motion.button
      type="button"
      className="l83-slip"
      aria-pressed={held}
      drag
      dragControls={controls}
      dragListener={false}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 0.94, zIndex: 20 }}
      onPointerDown={(event) => {
        dragged.current = false;
        // The words have to let the page scroll: five slips fill the screen of a phone
        if (event.pointerType === "mouse" || (event.target as Element).closest(".l83-grip")) controls.start(event);
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(event, info) => onHover(yearAt(event, info))}
      onDragEnd={(event, info) => {
        onHover(null);
        onDrop(yearAt(event, info));
      }}
      onClick={(event) => {
        // The click that follows a drag is not a tap; one from the keyboard has no detail
        if (dragged.current && event.detail > 0) return;
        onTap();
      }}
    >
      <svg className="l83-grip" viewBox="0 0 16 24" aria-hidden="true">
        <path d="M5 6h.1M11 6h.1M5 12h.1M11 12h.1M5 18h.1M11 18h.1" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span>{text}</span>
    </motion.button>
  );
}

function PublishScene({ current, note, onNote }: {
  readonly current: TableCase;
  readonly note: StuckNote | null;
  readonly onNote: (note: StuckNote | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const stick = (sentence: number | null, year: number | null) => {
    if (sentence === null || year === null) return;
    onNote({ sentence, year });
    setHeld(null);
  };
  return (
    <>
      <div className="l83-strip">
        <Person name="analyst" />
        <p>Rekanmu: “{current.colleague}”</p>
      </div>
      <YearTable
        current={current}
        note={note}
        held={held}
        over={over}
        onStick={(year) => stick(held, year)}
        onTake={() => {
          setHeld(note?.sentence ?? null);
          setOpen(true);
          onNote(null);
        }}
      />
      <div className="l83-desk">
        <button type="button" className="l83-pad" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Picture name="sticky-notes" width={144} height={120} />
          Kertas catatan
        </button>
        {open ? (
          <div className="l83-slips" role="group" aria-label="Lima kalimat">
            <p>Pilih satu kalimat, lalu tempel di salah satu tahun.</p>
            {current.sentences.map(({ text }, at) =>
              note?.sentence === at ? null : (
                <Slip
                  key={text}
                  text={text}
                  held={held === at}
                  onTap={() => {
                    setHeld(held === at ? null : at);
                    // On a phone the years are above the edge by now
                    if (held !== at) {
                      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                      document.querySelector(".l83-table")?.scrollIntoView({ block: "nearest", behavior: calm ? "instant" : "smooth" });
                    }
                  }}
                  onHover={setOver}
                  onDrop={(year) => stick(at, year)}
                />
              )
            )}
          </div>
        ) : null}
      </div>
    </>
  );
}

/* ---------- Screens 2 and 3: what went wrong ---------- */

const MISHAP_MOTIONS: Partial<Record<Scene, string>> = {
  reader: "l83-sways",
  searcher: "l83-sways",
  pingpong: "l83-hops",
  takraw: "l83-hops",
  vitamin: "l83-hops",
  slide: "l83-slides",
  stump: "l83-pulses",
};

function mishapStage({ scene, cargo }: Mishap): Stage {
  if (scene === "truck") return { back: "update-truck", front: `update-truck-${cargo}`, motion: "l83-rolls" };
  // The car wash of 8.2: the pupils still do their homework there
  if (scene === "laundry") return { back: "review-wet", front: "review-wet-front", motion: "l83-falls" };
  return stage(scene, MISHAP_MOTIONS[scene]);
}

/** Where the subject stands in a scene; the others show it themselves. */
const TOPIC_PLACES: Partial<Record<Scene, { readonly x: number; readonly y: number; readonly size: number }>> = {
  meeting: { x: 220, y: 70, size: 60 },
  clash: { x: 220, y: 120, size: 84 },
  clerks: { x: 220, y: 206, size: 104 },
  searcher: { x: 67, y: 85, size: 66 },
  waiting: { x: 220, y: 63, size: 56 },
};

/** Where the two figures stand in a scene. */
const FIGURE_PLACES: Partial<Record<Scene, { readonly xs: readonly [number, number]; readonly ys: readonly [number, number]; readonly size: number }>> = {
  clash: { xs: [118, 322], ys: [176, 176], size: 34 },
  clerks: { xs: [100, 340], ys: [39, 39], size: 25 },
  reader: { xs: [81, 359], ys: [159, 131], size: 38 },
};

function MishapScene({ mishap, art }: { readonly mishap: Mishap; readonly art: TopicArt }) {
  const topic = TOPIC_PLACES[mishap.scene];
  const place = FIGURE_PLACES[mishap.scene];
  return (
    <div className="l83-here">
      <StageArt stage={mishapStage(mishap)}>
        {topic ? <Topic art={art} {...topic} /> : null}
        {place && mishap.figures
          ? mishap.figures.map((figure, i) => <Words key={i} x={place.xs[i]} y={place.ys[i]} size={place.size}>{figure}</Words>)
          : null}
      </StageArt>
    </div>
  );
}

const DELIVERY_MOTIONS = { pingpong: "l83-hops", slide: "l83-slides", takraw: "l83-hops", carpet: "l83-arrives" } as const;

/* ---------- Screens 2 and 3: the desk ---------- */

const allDecided = (decisions: readonly Decision[]): decisions is readonly (Decision & { readonly action: NonNullable<Decision["action"]> })[] =>
  decisions.every(({ action }) => action !== null);

function DecisionList({ topics, decisions, noteOf, onChange }: {
  readonly topics: readonly (Repair | Proposal)[];
  readonly decisions: readonly Decision[];
  /** With it a sheet for a note lies beside every topic. */
  readonly noteOf?: (at: number) => string;
  readonly onChange: (decisions: readonly Decision[]) => void;
}) {
  const change = (at: number, next: Partial<Decision>) =>
    onChange(decisions.map((one, i) => (i === at ? { ...one, ...next } : one)));
  return (
    <ul className="l83-topics">
      {topics.map(({ art, name, text }, at) => {
        const { action, noted } = decisions[at];
        return (
          <li key={name}>
            <Picture {...topicPicture(art)} />
            <p>
              <strong>{name}</strong> {text}
            </p>
            <div className="l83-actions" role="group" aria-label={name}>
              {ACTIONS.map((one) => (
                <button
                  key={one}
                  type="button"
                  className="l83-button"
                  aria-pressed={action === one}
                  onClick={() => change(at, { action: action === one ? null : one })}
                >
                  {ACTION_NAMES[one]}
                </button>
              ))}
            </div>
            {noteOf ? (
              <button
                type="button"
                className={`l83-sheet ${noted ? "l83-sheet--written" : ""}`}
                aria-label={`Kertas catatan, ${name}${noted ? `: ${noteOf(at)}` : ""}`}
                aria-pressed={noted}
                onClick={() => change(at, { noted: !noted })}
              >
                <Picture name="sticky-notes" width={144} height={120} />
                {noted ? noteOf(at) : "Kertas catatan"}
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function ProposalResults({ results }: { readonly results: readonly ProposalResult[] }) {
  return (
    <ul className="l83-outcomes">
      {results.map(({ proposal: { art, name, done }, mishap, yours, fits }) => (
        <li key={name} className={mishap ? "l83-outcome--wrong" : "l83-outcome--right"}>
          <Picture {...topicPicture(art)} />
          <div>
            <h2>{name}</h2>
            <p>{mishap ? mishap.label : done}</p>
            <dl>
              <dt>Jawabanmu</dt>
              <dd>{yours}</dd>
              {mishap ? (
                <>
                  <dt>Yang pas</dt>
                  <dd>{fits}</dd>
                </>
              ) : null}
            </dl>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The reader has the old and the new figure, and the sheet that lies between them. */
function ExplainedScene({ proposals }: { readonly proposals: readonly Proposal[] }) {
  const [before, after] = proposals.find(({ silent }) => silent)?.silent?.figures ?? ["", ""];
  return (
    <StageArt stage={stage("explained")}>
      <Words x={58} y={163} size={34}>{before}</Words>
      <Words x={382} y={163} size={34}>{after}</Words>
    </StageArt>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly note: StuckNote | null;
  readonly decisions: readonly Decision[];
  readonly sent: boolean;
}

/** How many decisions each screen asks for. */
const DECISIONS_ON = [0, 3, 4];
const newWork = (step: number, round: number): Work => ({
  round,
  note: null,
  decisions: times(DECISIONS_ON[step]).map(() => NO_DECISION),
  sent: false,
});
const FIRST_WORK: readonly Work[] = times(LESSON_83_TOTAL_STEPS).map((step) => newWork(step, 0));

/** The pictures that may show after sending. */
function laterPictures(step: number, round: number): readonly string[] {
  const topics: readonly (Repair | Proposal)[] = step === 0 ? [] : step === 1 ? repairCaseOf(round).repairs : proposalCaseOf(round);
  const mishaps = topics.flatMap((topic) => [
    ...ACTIONS.flatMap((action) => topic.mishaps[action] ?? []),
    ...("silent" in topic && topic.silent ? [topic.silent] : []),
  ]);
  const stages =
    step === 0
      ? [tableStage(tableCaseOf(round), "fooled"), tableStage(tableCaseOf(round), "done")]
      : [...mishaps.map(mishapStage), stage(step === 1 ? `${repairCaseOf(round).delivery}-done` : "explained")];
  return stages.flatMap(({ back, front }) => [sceneSrc(back), sceneSrc(front)]);
}

export function Langkah83({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-8-3", LESSON_83_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(8, 3)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const { round, note, decisions, sent } = works[step];
  usePicturesReady(laterPictures(step, round));
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const changeAndLook = (next: Partial<Work>) => {
    change(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one, i) => newWork(i, one.round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: { task: string; how: string } | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = () => changeAndLook({ sent: true });
  let screen: ReactNode = null;

  const tryAgain = (label: string) => {
    primaryLabel = label;
    onPrimary = () => changeAndLook(newWork(step, round + 1));
  };
  const goOn = () => {
    primaryLabel = "Lanjut";
    onPrimary = () => setStep(step + 1);
  };

  if (step === 0) {
    const current = tableCaseOf(round);
    instruction = {
      task: "Terbitkan tabel ini.",
      how: "Tabelnya ditunggu banyak pembaca.",
    };
    if (sent) {
      const outcome = tableOutcome(current, note);
      if (outcome) {
        hint = {
          explain: "Pembaca hanya melihat tabelnya, tidak mendengar penjelasan rekanmu. Buka “Kertas catatan”, lalu tempel kalimat yang isinya cocok dengan penjelasan itu.",
          ask: "Dari tabelmu, tahukah pembaca apa yang berubah, mulai kapan, dan kenapa?",
        };
        feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
        tryAgain("Coba tabel lain");
      } else {
        feedback = {
          kind: "right",
          label: current.done.label,
          whyText: current.done.why,
          term: {
            lead: "Angka yang boleh dibandingkan dari tahun ke tahun, itu namanya",
            name: "Keterbandingan",
            note: "Kalau aturannya berganti, pembaca harus diberi tahu.",
          },
        };
        goOn();
      }
      screen = (
        <section className="ila-card l83-stage" aria-label="Yang terjadi setelah tabelnya terbit">
          <div className={outcome ? "l83-here" : ""}>
            <TableScene current={current} fooled={outcome !== null} />
          </div>
          <YearTable current={current} note={note} />
        </section>
      );
    } else {
      primaryLabel = "Terbitkan";
      screen = (
        <section className="ila-card l83-stage" aria-label="Tabel di mejamu">
          <PublishScene key={round} current={current} note={note} onNote={(next) => change({ note: next })} />
        </section>
      );
    }
  } else if (step === 1) {
    const current = repairCaseOf(round);
    instruction = {
      task: "Selesaikan tiga temuan reviu.",
      how: "Ubah sendiri lalu kirim ulang, bicarakan dulu lewat Diskominfo, atau biarkan. Ketiganya dikirim sekaligus.",
    };
    if (sent && allDecided(decisions)) {
      const outcome = repairOutcome(current, decisions.map(({ action }) => action));
      if (outcome) {
        hint = {
          explain: "Lihat dulu apakah memang ada yang perlu diperbaiki. Kalau ada, cari siapa yang memakainya: kantormu saja, atau kantor lain juga.",
          ask: "Kalau kamu mengubahnya sendiri, apakah jadi berbeda dengan yang dipakai kantor lain?",
        };
        feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
        tryAgain("Coba temuan lain");
      } else {
        feedback = { kind: "right", label: current.done.label, whyText: current.done.why, term: current.term };
        goOn();
      }
      screen = (
        <section className="ila-card l83-stage" aria-label="Yang terjadi setelah dikirim">
          {outcome ? (
            <MishapScene mishap={outcome} art={current.repairs[outcome.at].art} />
          ) : (
            <StageArt stage={stage(`${current.delivery}-done`, DELIVERY_MOTIONS[current.delivery])} />
          )}
        </section>
      );
    } else {
      primaryLabel = "Kirim ketiganya";
      primaryDisabled = !allDecided(decisions);
      screen = (
        <section className="ila-card l83-stage" aria-label="Tiga temuan">
          <DecisionList key={round} topics={current.repairs} decisions={decisions} onChange={(next) => change({ decisions: next })} />
        </section>
      );
    }
  } else {
    const proposals = proposalCaseOf(round);
    if (sent && allDecided(decisions)) {
      const results = proposalResults(proposals, decisions);
      const wrong = results.filter(({ mishap }) => mishap !== null);
      const first = wrong[0];
      if (first?.mishap) {
        hint = {
          explain: "Lihat alasannya: ada yang perlu diperbaiki, atau cuma soal selera. Lihat juga apakah OPD lain memakainya. “Kertas catatan” bisa diketuk untuk menulis alasan perubahannya.",
          ask: "Kalau warga masih memegang angka lama, dari mana mereka tahu kenapa angkanya berubah?",
        };
        feedback = {
          kind: "wrong",
          label: first.mishap.label,
          whyText: `${first.mishap.why}${wrong.length > 1 ? " Itu belum semuanya, lihat daftarnya." : ""}`,
        };
        tryAgain("Coba usul lain");
      } else {
        feedback = {
          kind: "right",
          label: "Tidak ada yang bertanya “Yang mana?”.",
          whyText: "Setiap perubahan ada alasannya, dan alasannya bisa dibaca. Yang dipakai bersama dibicarakan dulu.",
          term: { lead: "Memperbaiki data yang sudah terbit, dengan waktu dan alasannya, itu namanya", name: "Revisi Data" },
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = (
        <section className="ila-card l83-stage" aria-label="Yang terjadi dengan empat usul">
          {first?.mishap ? (
            <MishapScene mishap={first.mishap} art={first.proposal.art} />
          ) : (
            <ExplainedScene proposals={proposals} />
          )}
          <ProposalResults results={results} />
        </section>
      );
    } else {
      instruction = {
        task: "Putuskan empat usul.",
        how: "Ubah, bicarakan dulu, atau biarkan. Keempatnya dikirim sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = !allDecided(decisions);
      screen = (
        <section className="ila-card l83-stage" aria-label="Empat usul">
          <DecisionList
            key={round}
            topics={proposals}
            decisions={decisions}
            noteOf={(at) => {
              const { action } = decisions[at];
              return action === null ? "Siap ditulis setelah kamu memutuskan." : noteText(proposals[at], action);
            }}
            onChange={(next) => change({ decisions: next })}
          />
        </section>
      );
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="8.3"
      resultCard
      currentStep={step}
      totalSteps={LESSON_83_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan keputusanmu."}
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
