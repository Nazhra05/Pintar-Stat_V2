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
  type IlaInstructionText,
} from "@/components/langkah/ila/ila-shell";
import { Person, Scene, personSrc, sceneSrc, type PersonName } from "@/components/langkah/ila/pictures";
import { usePicturesReady } from "@/components/langkah/ila/use-pictures-ready";
import {
  LESSON_82_TOTAL_STEPS,
  NO_PINS,
  NO_VERDICTS,
  VERDICTS,
  VERDICT_NAMES,
  fileCaseOf,
  fileHint,
  fileResults,
  filesOutcome,
  guideCaseOf,
  guideHint,
  guideOutcome,
  pinPhoto,
  sheetCaseOf,
  sheetHint,
  sheetOutcome,
  toggle,
  type DataFile,
  type FileArt,
  type FileResult,
  type GuideCase,
  type GuideScene,
  type Outcome,
  type Pins,
  type Place,
  type PlaceArt,
  type SheetScene,
  type Verdicts,
  type WifiPoint,
} from "@/domain/learning/kelas-8-2";
import { CARD } from "./cards/card-8-2";
import "./langkah-8-2.css";

/** What stands in front of a place, where another Langkah has the picture already. */
const SHARED_THINGS: Partial<Record<PlaceArt, { readonly name: string; readonly width: number; readonly height: number }>> = {
  goat: { name: "goat", width: 180, height: 144 },
  durian: { name: "durian", width: 120, height: 120 },
  letter: { name: "letter", width: 320, height: 240 },
};

const Thing = ({ art }: { readonly art: PlaceArt }) => (
  <Scene className="l82-thing" {...(SHARED_THINGS[art] ?? { name: `place-${art}`, width: 96, height: 96 })} />
);

function PlacePicture({ place: { wall, art }, number }: { readonly place: Place; readonly number: number }) {
  return (
    <span className="l82-place" aria-hidden="true">
      <Scene name={`town-house-${wall}`} width={168} height={156} />
      <Thing art={art} />
      <span className="l82-number">{number}</span>
    </span>
  );
}

/* ---------- Screens 1 and 2: what comes of it ---------- */

type StageScene = SheetScene | "calm" | GuideScene | "noted";

/** How the front half of a scene comes in; the others arrive from above. */
const MOTIONS: Partial<Record<StageScene, string>> = { wet: "l82-splash", night: "l82-buzz", gym: "l82-hops" };

const stagePictures = (scenes: readonly StageScene[]) =>
  scenes.flatMap((scene) => [sceneSrc(`review-${scene}`), sceneSrc(`review-${scene}-front`)]);

function Happening({ amiss, scene }: { readonly amiss: boolean; readonly scene: StageScene }) {
  return (
    <div className={`l82-happening ${amiss ? "l82-here" : ""}`}>
      <div className="l82-scene">
        <Scene name={`review-${scene}`} width={800} height={422} />
        <Scene className={MOTIONS[scene] ?? "l82-arrives"} name={`review-${scene}-front`} width={800} height={422} />
      </div>
    </div>
  );
}

/* ---------- Screen 1 ---------- */

const PAST_YEARS = [2024, 2025];
const THIS_YEAR = 2026;
const INITIALS = (
  <svg viewBox="0 0 52 28" aria-hidden="true">
    <path
      d="M4 22C8 2 16 2 14 16s-8 8-2 0 10-14 12-4-6 12 0 4 8-8 10 0 6 2 14-6"
      fill="none"
      stroke="#0073A8"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const WOMEN: readonly PersonName[] = ["resident", "clerk", "treasurer", "announcer", "cleaner"];
const MEN: readonly PersonName[] = ["driver", "storekeeper", "farmer", "analyst", "grandfather"];
/** The face of a keeper; no two of the six places have the same one. */
const keeperOf = (name: string, at: number) => (/^(Bu|Uni) /.test(name) ? WOMEN : MEN)[at % 5];

function Sheet({ points, marked, signed, onToggle }: {
  readonly points: readonly WifiPoint[];
  readonly marked: readonly number[];
  readonly signed: boolean;
  readonly onToggle: (row: number) => void;
}) {
  return (
    <section className="l82-sheet" aria-label="Lembar reviu tahunan">
      <h2>Reviu tahunan titik wifi, Januari {THIS_YEAR}</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Tempat</th>
            <th scope="col">Penjaga</th>
            <th scope="col">Nyala (pukul)</th>
            <th scope="col">Tanda</th>
          </tr>
        </thead>
        <tbody>
          {points.map(({ listed }, row) => (
            <tr key={listed.name} className={marked.includes(row) ? "l82-marked" : ""}>
              <th scope="row">
                {/* Without the house: its color is not what the sheet is about */}
                <Thing art={listed.art} />
                <strong>{row + 1}. {listed.name}</strong>
              </th>
              <td>{listed.keeper}</td>
              <td>{listed.hours}</td>
              <td>
                <button
                  type="button"
                  className="l82-button"
                  aria-label={`Tidak cocok: ${listed.name}`}
                  aria-pressed={marked.includes(row)}
                  disabled={signed}
                  onClick={() => onToggle(row)}
                >
                  Tidak cocok
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl>
        {[...PAST_YEARS, THIS_YEAR].map((year) => (
          <div key={year}>
            <dt>Paraf {year}</dt>
            <dd className={year === THIS_YEAR ? "l82-arrives" : ""} key={String(signed)}>
              {year < THIS_YEAR || signed ? INITIALS : null}
              <span className="ila-sr-only">{year < THIS_YEAR || signed ? "sudah diparaf" : "masih kosong"}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Town({ points }: { readonly points: readonly WifiPoint[] }) {
  const [visited, setVisited] = useState<number | null>(null);
  const point = visited === null ? null : points[visited];
  return (
    <div className="l82-town">
      <div className="l82-map" role="group" aria-label="Kota hari ini">
        {points.map(({ today, listed }, at) => (
          <button
            key={listed.name}
            type="button"
            aria-label={`Datangi titik ${at + 1}`}
            aria-pressed={visited === at}
            onClick={() => setVisited(visited === at ? null : at)}
          >
            <PlacePicture place={today} number={at + 1} />
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {point && visited !== null ? (
          <figure key={visited} className="l82-visit l82-arrives">
            <div className="l82-keeper">
              <PlacePicture place={point.today} number={visited + 1} />
              <Person name={keeperOf(point.today.keeper, visited)} mood="glad" />
            </div>
            <figcaption>
              <strong>{point.today.name}</strong>
              <span>“Saya {point.today.keeper}, saya yang menjaga wifi di sini.”</span>
              <span>Di pintu tertulis: wifi nyala {point.today.hours}.</span>
              <span>{point.remark}</span>
            </figcaption>
          </figure>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- Screen 2 ---------- */

const Photo = ({ art }: { readonly art: string }) => <Scene name={`photo-${art}`} width={640} height={448} />;

function lineUnder(event: Event, info: PanInfo): number | null {
  const stage = (event.target as Element).closest(".l82-stage");
  return dropTargetAt(stage?.querySelectorAll("[data-target]"), info);
}

function GuideWork({ current, pins, onPins }: {
  readonly current: GuideCase;
  readonly pins: Pins;
  readonly onPins: (pins: Pins) => void;
}) {
  const [active, setActive] = useState(0);
  const [over, setOver] = useState<number | null>(null);
  const dragged = useRef(false);
  const { title, year, lines, photos } = current;

  const carry = (photo: number) => ({
    drag: true,
    dragSnapToOrigin: true,
    dragMomentum: false,
    whileDrag: { scale: 0.8, zIndex: 20 },
    onDragStart: () => {
      dragged.current = true;
    },
    onDrag: (event: Event, info: PanInfo) => setOver(lineUnder(event, info)),
    onDragEnd: (event: Event, info: PanInfo) => {
      setOver(null);
      setActive(photo);
      const line = lineUnder(event, info);
      if (line !== null && pins[photo] !== line) onPins(pinPhoto(pins, photo, line));
    },
  });

  return (
    <div className="l82-guide">
      <div className="l82-photos">
        <motion.figure key={active} className="l82-photo" {...carry(active)}>
          <Photo art={photos[active].art} />
          <figcaption aria-live="polite">{photos[active].caption}</figcaption>
        </motion.figure>
        <div className="l82-tray" role="group" aria-label="Lima foto">
          {photos.map(({ art, caption }, photo) => (
            <motion.button
              key={art}
              type="button"
              className={pins[photo] === null ? "" : "l82-used"}
              aria-label={`Foto: ${caption}`}
              aria-pressed={active === photo}
              {...carry(photo)}
              onPointerDown={() => {
                dragged.current = false;
              }}
              onClick={(event) => {
                // The click that follows a drag is not a tap; one from the keyboard has no detail
                if (dragged.current && event.detail > 0) return;
                setActive(photo);
              }}
            >
              <Photo art={art} />
            </motion.button>
          ))}
        </div>
      </div>
      <section className="l82-paper" aria-label="Petunjuk">
        <h2>{title}, {year}</h2>
        <ol>
          {lines.map(({ text }, line) => (
            <li key={text} data-target={line} className={over === line ? "l82-over" : ""}>
              <button type="button" aria-label={`Baris: ${text}`} aria-pressed={pins[active] === line} onClick={() => onPins(pinPhoto(pins, active, line))}>
                {text}
              </button>
              {photos.map(({ art, caption }, photo) =>
                pins[photo] === line ? (
                  <button
                    key={art}
                    type="button"
                    className="l82-pinned"
                    aria-label={`Lepaskan foto: ${caption}`}
                    onClick={() => {
                      setActive(photo);
                      onPins(pinPhoto(pins, photo, line));
                    }}
                  >
                    <Photo art={art} />
                  </button>
                ) : null
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* ---------- Screen 3: files ---------- */

function FilePicture({ art }: { readonly art: FileArt }) {
  return art === "waterfall" ? <Scene name="spring" width={128} height={112} /> : <Scene name={`file-${art}`} width={144} height={144} />;
}

/** Who is glad that a file was judged rightly, one for every row. */
const GLAD_ONES: readonly PersonName[] = ["clerk", "analyst", "office-head", "storekeeper"];

/** What comes of a wrong answer: the file was left alone, somebody counted once more, or three days of meetings. */
const afterwards = ({ file, yours }: FileResult) =>
  `file-after-${yours === "fits" ? file.art : yours === "figure" ? "counted" : "meeting"}`;

function FilesWork({ files, verdicts, onVerdicts }: {
  readonly files: readonly DataFile[];
  readonly verdicts: Verdicts;
  readonly onVerdicts: (verdicts: Verdicts) => void;
}) {
  return (
    <ul className="l82-files">
      {files.map(({ art, name, count, before, ruleYear, counted, seen }, at) => (
        <li key={name}>
          <FilePicture art={art} />
          <div>
            <h2>{name}: {count}</h2>
            <p>{before === undefined ? null : `Tahun lalu ${before}. `}Aturannya dari {ruleYear}. Yang dihitung: {counted}.</p>
            <p className="l82-seen">{seen}</p>
          </div>
          <div role="group" aria-label={name}>
            {VERDICTS.map((verdict) => (
              <button
                key={verdict}
                type="button"
                className="l82-button"
                aria-pressed={verdicts[at] === verdict}
                onClick={() => onVerdicts(verdicts.map((one, i) => (i !== at ? one : one === verdict ? null : verdict)))}
              >
                {VERDICT_NAMES[verdict]}
              </button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function FileResults({ results }: { readonly results: readonly FileResult[] }) {
  return (
    <ul className="l82-outcomes">
      {results.map((result, at) => {
        const { file, yours, right, act } = result;
        return (
          <li key={file.name} className={right ? "l82-outcome--right" : "l82-outcome--wrong"}>
            <div className="l82-after">
              <FilePicture art={file.art} />
              {right ? <Person name={GLAD_ONES[at]} mood="glad" /> : <Scene name={afterwards(result)} width={240} height={192} />}
            </div>
            <div>
              <h2>{file.name}</h2>
              <p>{act}</p>
              <dl>
                <dt>Jawabanmu</dt>
                <dd>{VERDICT_NAMES[yours]}</dd>
                {right ? null : (
                  <>
                    <dt>Yang pas</dt>
                    <dd>{VERDICT_NAMES[file.truth]}</dd>
                  </>
                )}
              </dl>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- The Langkah ---------- */

/** One screen: which case, what was filled in, and whether it was sent. */
interface Work {
  readonly round: number;
  readonly marked: readonly number[];
  readonly pins: Pins;
  readonly verdicts: Verdicts;
  readonly sent: boolean;
}

const newWork = (round: number): Work => ({ round, marked: [], pins: NO_PINS, verdicts: NO_VERDICTS, sent: false });
const FIRST_WORK: readonly Work[] = Array.from({ length: LESSON_82_TOTAL_STEPS }, () => newWork(0));

/** The pictures that may show after sending. */
function laterPictures(step: number, round: number): readonly string[] {
  if (step === 0) {
    const scenes = sheetCaseOf(round).flatMap(({ trouble }) => (trouble ? [trouble.scene] : []));
    return stagePictures([...scenes, "roof", "technician", "calm"]);
  }
  if (step === 1) {
    const scenes = guideCaseOf(round).lines.flatMap(({ trouble }) => (trouble ? [trouble.scene] : []));
    return stagePictures([...scenes, "meeting", "noted"]);
  }
  return [
    ...GLAD_ONES.map((name) => personSrc(name, "glad")),
    ...fileCaseOf(round).filter(({ truth }) => truth !== "fits").map(({ art }) => sceneSrc(`file-after-${art}`)),
    sceneSrc("file-after-counted"),
    sceneSrc("file-after-meeting"),
  ];
}

export function Langkah82({
  title,
  nextHref,
  nextLabel,
}: {
  readonly title: string;
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const [step, setStep, clearStep] = useLessonStepPersistence("kelas-8-2", LESSON_82_TOTAL_STEPS);
  const [isCompleteView, setIsCompleteView] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTriggeredRef = useRef(false);
  const [works, setWorks] = useState(FIRST_WORK);

  const save = () => {
    completeLangkah(8, 2)
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("error"));
  };

  useEffect(() => {
    if (!isCompleteView || saveTriggeredRef.current) return;
    saveTriggeredRef.current = true;
    save();
  }, [isCompleteView]);

  const work = works[step];
  const { round, sent } = work;
  usePicturesReady(laterPictures(step, round));
  const change = (next: Partial<Work>) =>
    setWorks((now) => now.map((one, i) => (i === step ? { ...one, ...next } : one)));
  // What happens is drawn at the top of the stage; on a phone the learner may have scrolled down
  const changeAndLook = (next: Partial<Work>) => {
    change(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const nextRound = () => changeAndLook(newWork(round + 1));

  const handleReplay = () => {
    saveTriggeredRef.current = false;
    setSaveState("idle");
    setWorks(works.map((one) => newWork(one.round + 1)));
    setIsCompleteView(false);
    clearStep();
  };

  let instruction: IlaInstructionText | undefined;
  let feedback: IlaDockFeedback | null = null;
  let hint: IlaHint | undefined;
  let primaryLabel = "";
  let primaryDisabled = false;
  let onPrimary = () => changeAndLook({ sent: true });
  let screen: ReactNode = null;

  /** The result card and the button after sending, on the first two screens. */
  const judge = (outcome: Outcome<string> | null, retryLabel: string, right: IlaDockFeedback) => {
    if (outcome) {
      feedback = { kind: "wrong", label: outcome.label, whyText: outcome.why };
      primaryLabel = retryLabel;
      onPrimary = nextRound;
    } else {
      feedback = right;
      primaryLabel = "Lanjut";
      onPrimary = () => setStep(step + 1);
    }
  };

  if (step === 0) {
    const points = sheetCaseOf(round);
    const { marked } = work;
    instruction = {
      task: "Selesaikan lembar reviu tahunan.",
      onStage: sent
        ? "Lembarmu sudah diparaf, dan orang memakainya."
        : "Ketuk rumah di peta untuk berkunjung. Tandai baris yang keterangannya tidak cocok.",
      how: "Kalau sudah selesai, beri paraf.",
    };
    const sheet = <Sheet points={points} marked={marked} signed={sent} onToggle={(row) => change({ marked: toggle(marked, row) })} />;
    if (sent) {
      const outcome = sheetOutcome(points, marked);
      hint = sheetHint(points, marked) ?? undefined;
      judge(outcome, "Coba daftar lain", {
        kind: "right",
        label: "Orang datang ke tempat yang benar-benar ada wifinya.",
        whyText: "Kertasnya kamu bandingkan dengan keadaan hari ini, bukan dengan kertas tahun lalu.",
        term: { lead: "Memeriksa ulang seperti itu namanya", name: "Reviu" },
      });
      screen = (
        <section className="ila-card l82-stage" aria-label="Yang terjadi sesudah diparaf">
          <Happening amiss={outcome !== null} scene={outcome?.scene ?? "calm"} />
          {sheet}
        </section>
      );
    } else {
      primaryLabel = "Paraf";
      screen = (
        <section className="ila-card l82-stage l82-review" aria-label="Kota hari ini dan lembar reviu">
          <Town key={round} points={points} />
          {sheet}
        </section>
      );
    }
  } else if (step === 1) {
    const current = guideCaseOf(round);
    const { pins } = work;
    instruction = {
      task: "Baca petunjuknya bersama lima foto hari ini.",
      onStage: sent
        ? "Petugas bekerja menurut petunjuk dan catatanmu."
        : "Ada foto hari ini yang membantah petunjuknya? Tempelkan di barisnya.",
      how: "Ketuk fotonya, lalu barisnya, atau geser.",
    };
    if (sent) {
      const outcome = guideOutcome(current, pins);
      hint = guideHint(current, pins) ?? undefined;
      judge(outcome, "Baca petunjuk lain", {
        kind: "right",
        label: "Tiga baris tercatat, masing-masing dengan buktinya.",
        whyText: "Mencatat dengan teliti saja belum cukup, kalau aturannya tidak cocok lagi dengan hari ini. Karena itu aturannya ikut direviu.",
      });
      screen = (
        <section className="ila-card l82-stage" aria-label="Yang terjadi dengan petunjuknya">
          <Happening amiss={outcome !== null} scene={outcome?.scene ?? "noted"} />
        </section>
      );
    } else {
      primaryLabel = "Kirim catatan";
      screen = (
        <section className="ila-card l82-stage" aria-label="Lima foto dan petunjuk">
          <GuideWork key={round} current={current} pins={pins} onPins={(next) => change({ pins: next })} />
        </section>
      );
    }
  } else {
    const files = fileCaseOf(round);
    const { verdicts } = work;
    const given = verdicts.filter((one) => one !== null);
    if (sent) {
      const results = fileResults(files, given);
      const wrong = filesOutcome(results);
      if (wrong) {
        hint = fileHint(results) ?? undefined;
        feedback = { kind: "wrong", label: wrong };
        primaryLabel = "Buka berkas lain";
        onPrimary = nextRound;
      } else {
        feedback = {
          kind: "right",
          label: "Yang perlu ditulis sudah tertulis, dan sisanya dibiarkan tenang.",
          whyText: "Yang tua belum tentu usang, dan yang turun jauh belum tentu keliru. Keadaan hari ini yang menentukan.",
        };
        primaryLabel = "Lihat ringkasan";
        onPrimary = () => {
          clearStep();
          setIsCompleteView(true);
        };
      }
      screen = (
        <section className="ila-card" aria-label="Yang terjadi dengan empat berkas">
          <FileResults results={results} />
        </section>
      );
    } else {
      instruction = {
        task: "Reviu empat berkas.",
        onStage: "Cocokkah tiap berkas dengan yang terlihat hari ini? Pilih satu jawaban.",
        how: "Keempatnya dikirim sekaligus.",
      };
      primaryLabel = "Kirim keempatnya";
      primaryDisabled = given.length < verdicts.length;
      screen = (
        <section className="ila-card l82-stage" aria-label="Empat berkas">
          <FilesWork key={round} files={files} verdicts={verdicts} onVerdicts={(next) => change({ verdicts: next })} />
        </section>
      );
    }
  }

  return (
    <IlaShell
      title={title}
      stepId="8.2"
      resultCard
      wide
      currentStep={step}
      totalSteps={LESSON_82_TOTAL_STEPS}
      isCompleteView={isCompleteView}
      instruction={isCompleteView ? undefined : instruction}
      prompt={instruction || isCompleteView ? undefined : "Ini yang terjadi dengan keempat berkasnya."}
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
