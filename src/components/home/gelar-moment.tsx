"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { StepIcon } from "@/components/icons/step-icons";
import { loadSound, playSound, type Sound } from "@/components/langkah/ila/sound";
import { gelarSrc, kelasVars, type StepKey } from "@/domain/learning/kelas-meta";
import { GelarParty } from "./gelar-party";
import { takeNewGelar } from "./new-gelar";
import "./beranda.css";
import "./gelar-moment.css";

/** When the first finished Langkah flies up, the time to the next one, and when it arrives, in ms. */
const FLIGHTS_FROM = 1300;
const FLIGHT_GAP = 340;
const ARRIVES = 420;
const JUMP = 980;

/** The last Kelas, whose Gelar shows all three mascots. */
const LAST = 8;

/** Five notes of the scale the sounds are in, as playback rates. */
const STEPS_UP = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];

const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

/** The end of a Kelas: every finished Langkah gives the picture some of its color, then it jumps for joy. */
export function GelarMoment({ position, gelar, line, origin, stepKeys, nextHref, nextLabel }: {
  readonly position: number;
  readonly gelar: string;
  readonly line: string;
  /** Who the learner is, for example "Agen Statistik Sektoral Dinas Sosial". */
  readonly origin: string;
  readonly stepKeys: readonly StepKey[];
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const stage = useRef<HTMLElement>(null);
  const skipped = useRef(false);
  const [ready, setReady] = useState(false);
  const count = stepKeys.length;
  const arrival = (i: number) => FLIGHTS_FROM + i * FLIGHT_GAP + ARRIVES;
  const jumpAt = arrival(count - 1) + 380;
  const topAt = jumpAt + JUMP * 0.42;
  const wordsAt = jumpAt + JUMP * 0.62;

  useEffect(() => {
    takeNewGelar();
    const picture = stage.current?.querySelector("img");
    void Promise.allSettled([picture?.decode(), loadSound("arrive"), loadSound(`gelar-${position}`)]).then(() => setReady(true));
  }, [position]);

  // Told by the animation itself, so that nothing is heard before it is seen
  const sound = (name: Sound, rate?: number) => {
    if (!skipped.current) void playSound(name, rate);
  };

  // A tap goes straight to the end: nobody has to wait
  const skip = () => {
    skipped.current = true;
    stage.current?.getAnimations({ subtree: true }).forEach((animation) => animation.finish());
  };

  const moves = [
    "gm-appear 520ms cubic-bezier(0.22, 1, 0.36, 1) 280ms backwards",
    ...stepKeys.slice(0, -1).map((_, i) => `gm-bump 300ms ease-out ${arrival(i)}ms`),
    `gm-jump ${JUMP}ms ${jumpAt}ms`,
  ].join(", ");

  return (
    <main
      ref={stage}
      className={`gm ${ready ? "gm--ready" : ""}`}
      style={{ ...kelasVars(position), ...vars({ "--count": count }) }}
      onClick={skip}
    >
      <div className="gm-scene" aria-hidden="true">
        <span
          className="gm-ring"
          style={vars({ "--at": `${topAt - 90}ms` })}
          onAnimationStart={() => sound(`gelar-${position}`)}
        />
        {position === LAST ? <span className="gm-rays" style={vars({ "--at": `${topAt}ms` })} /> : null}
        <GelarParty position={position} at={topAt} />
        <div className="gm-picture" style={vars({ "--moves": moves })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="gm-grey" src={gelarSrc(position)} alt="" width={480} height={480} />
          {stepKeys.map((key, i) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={key}
              className="gm-color"
              src={gelarSrc(position)}
              alt=""
              width={480}
              height={480}
              // Each Langkah that arrives sounds a little higher
              onAnimationStart={() => sound("arrive", STEPS_UP[i])}
              style={vars({
                "--from": `${100 - (100 * i) / count}%`,
                "--to": `${100 - (100 * (i + 1)) / count}%`,
                "--at": `${arrival(i)}ms`,
              })}
            />
          ))}
        </div>
        {stepKeys.map((key, i) => (
          <span
            key={key}
            className="gm-step"
            style={vars({
              "--place": i - (count - 1) / 2,
              "--in": `${640 + i * 80}ms`,
              "--at": `${FLIGHTS_FROM + i * FLIGHT_GAP}ms`,
            })}
          >
            <StepIcon stepKey={key} size={64} />
          </span>
        ))}
      </div>

      <div className="gm-words">
        <p className="gm-lead" style={vars({ "--at": `${wordsAt}ms` })}>
          Kamu sekarang
        </p>
        <h1 aria-label={gelar}>
          {gelar.split(" ").map((word, i) => (
            <span key={word} className="gm-word">
              <span style={vars({ "--at": `${wordsAt + 140 + i * 110}ms` })}>{word}</span>
            </span>
          ))}
        </h1>
        <p style={vars({ "--at": `${wordsAt + 560}ms` })}>
          <strong>{origin}</strong>
        </p>
        <p style={vars({ "--at": `${wordsAt + 660}ms` })}>{line}</p>
      </div>
      <Link className="bd-btn gm-next" href={nextHref} style={vars({ "--at": `${wordsAt + 900}ms` })}>
        {nextLabel}
      </Link>
    </main>
  );
}
