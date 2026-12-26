"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type AnimationEvent, type CSSProperties } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { loadSound, playSound } from "@/components/langkah/ila/sound";
import { kelasHref, kelasVars } from "@/domain/learning/kelas-meta";
import { Icon } from "./icon";
import "./beranda.css";
import "./all-open.css";

/** When the first Kelas lights up, and the time from one to the next, in ms. */
const LIGHTS_FROM = 800;
const LIGHT_GAP = 150;

/** Where the cubes of a Kelas fly to, in px from the middle of its picture. */
const CUBES = [
  [-46, -52],
  [8, -72],
  [50, -44],
] as const;

const at = (ms: number) => ({ "--at": `${ms}ms` }) as CSSProperties;

/** After the first Langkah: the nine Kelas light up one after the other, and each can be opened from here. */
export function AllOpen({
  courses,
  nextHref,
  nextLabel,
}: {
  readonly courses: readonly { readonly position: number; readonly name: string }[];
  readonly nextHref: string;
  readonly nextLabel: string;
}) {
  // A new agent comes straight from the registration: the pictures may not be there yet
  const grid = useRef<HTMLUListElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const pictures = [...(grid.current?.querySelectorAll("img") ?? [])];
    void Promise.allSettled([...pictures.map((picture) => picture.decode()), loadSound("open")]).then(() => setReady(true));
  }, []);

  const startNotes = (event: AnimationEvent) => {
    if (event.animationName === "ao-hop") void playSound("open");
  };
  const lit = LIGHTS_FROM + courses.length * LIGHT_GAP;

  return (
    <main className={`ao ${ready ? "ao--ready" : ""}`}>
      <div className="ao-words">
        <h1 className="bd-h1" style={at(lit + 150)}>
          Semua Kelas terbuka
        </h1>
        <p style={at(lit + 400)}>Pilih yang mana saja. Selesaikan semua Langkahnya untuk meraih Gelar Kelas itu.</p>
      </div>

      <ul className="ao-grid" ref={grid}>
        {courses.map(({ position, name }, i) => (
          <li
            key={position}
            style={{ ...kelasVars(position), ...at(LIGHTS_FROM + i * LIGHT_GAP) }}
            // One note for each Kelas that lights up, begun by the first one itself
            onAnimationStart={i === 0 ? startNotes : undefined}
          >
            <Link href={kelasHref(position)}>
              <span className="ao-art">
                <span className="ao-grey">
                  <ClassIllustration position={position} size={88} muted />
                </span>
                <span className="ao-color">
                  <ClassIllustration position={position} size={88} />
                </span>
                <span className="ao-lock">
                  <Icon name="lock" />
                </span>
                {CUBES.map(([x, y]) => (
                  <svg
                    key={x}
                    className="ao-cube"
                    viewBox="0 0 40 40"
                    aria-hidden="true"
                    style={{ "--x": `${x}px`, "--y": `${y}px` } as CSSProperties}
                  >
                    <path d="M4 13 20 4l16 9-16 9Z" fill="var(--kelas-border)" />
                    <path d="M4 13v14l16 9V22Z" fill="var(--kelas-accent)" />
                    <path d="M36 13v14l-16 9V22Z" fill="var(--kelas-deep)" />
                  </svg>
                ))}
              </span>
              <span className="ao-name">{name}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link className="bd-btn ao-next" href={nextHref} style={at(lit + 650)}>
        {nextLabel}
      </Link>
    </main>
  );
}
