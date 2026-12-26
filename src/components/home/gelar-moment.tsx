"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { StepIcon } from "@/components/icons/step-icons";
import { playSound } from "@/components/langkah/ila/sound";
import { gelarSrc, kelasVars, type StepKey } from "@/domain/learning/kelas-meta";
import "./beranda.css";
import "./gelar-moment.css";

/** When the first finished Langkah flies up, the time to the next one, and when it arrives, in ms. */
const FLIGHTS_FROM = 1300;
const FLIGHT_GAP = 340;
const ARRIVES = 380;
const JUMP = 980;

/** Where the cubes fly to, as a share of the picture. */
const CUBES = Array.from({ length: 14 }, (_, i) => {
  const angle = -Math.PI * (1.04 - (1.08 * (i + 0.5)) / 14);
  const far = 0.62 + (i % 4) * 0.1;
  return { x: Math.cos(angle) * far, y: Math.sin(angle) * far * 0.85 - 0.05, size: [26, 17, 21][i % 3], gold: i % 2 === 1 };
});

const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

/** The end of a Kelas: every finished Langkah gives the picture some of its color, then it jumps for joy. */
export function GelarMoment({ position, gelar, line, opdName, stepKeys, nextHref, nextLabel }: {
  readonly position: number;
  readonly gelar: string;
  readonly line: string;
  readonly opdName: string;
  readonly stepKeys: readonly StepKey[];
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  const stage = useRef<HTMLElement>(null);
  const notes = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [ready, setReady] = useState(false);
  const count = stepKeys.length;
  const arrival = (i: number) => FLIGHTS_FROM + i * FLIGHT_GAP + ARRIVES;
  const jumpAt = arrival(count - 1) + 380;
  const topAt = jumpAt + JUMP * 0.42;
  const wordsAt = jumpAt + JUMP * 0.62;

  useEffect(() => {
    const picture = stage.current?.querySelector("img");
    void Promise.resolve(picture?.decode()).catch(() => undefined).then(() => setReady(true));
  }, []);
  useEffect(() => {
    if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    notes.current = [
      ...stepKeys.map((_, i) => setTimeout(() => void playSound("put"), FLIGHTS_FROM + i * FLIGHT_GAP + ARRIVES)),
      setTimeout(() => void playSound("done"), topAt),
    ];
    return () => notes.current.forEach(clearTimeout);
  }, [ready, stepKeys, topAt]);

  // A tap goes straight to the end: nobody has to wait
  const skip = () => {
    notes.current.forEach(clearTimeout);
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
        <span className="gm-ring" style={vars({ "--at": `${topAt - 90}ms` })} />
        {CUBES.map(({ x, y, size, gold }, i) => (
          <svg
            key={i}
            className={`gm-cube ${gold ? "gm-cube--gold" : ""}`}
            viewBox="0 0 40 40"
            width={size}
            height={size}
            style={vars({ "--x": x, "--y": y, "--at": `${topAt - 60 + (i % 3) * 25}ms` })}
          >
            <path d="M4 13 20 4l16 9-16 9Z" fill="var(--top)" />
            <path d="M4 13v14l16 9V22Z" fill="var(--left)" />
            <path d="M36 13v14l-16 9V22Z" fill="var(--right)" />
          </svg>
        ))}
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
          <strong>Agen Statistik Sektoral {opdName}</strong>
        </p>
        <p style={vars({ "--at": `${wordsAt + 660}ms` })}>{line}</p>
      </div>
      <Link className="bd-btn gm-next" href={nextHref} style={vars({ "--at": `${wordsAt + 900}ms` })}>
        {nextLabel}
      </Link>
    </main>
  );
}
