import type { ReactNode } from "react";
import { Person, Scene, type Mood, type PersonName } from "@/components/langkah/ila/pictures";
import "./story-parts.css";

/** What stands beside the text while something is told (`moments.tsx`). */

/** Somebody of whom only the name is known, by how they are addressed. */
export const lookOf = (name: string): PersonName => (name.startsWith("Bu ") ? "resident" : "farmer");

/** Somebody who is told about, or says it themselves; `children` stands beside them. */
export function Teller({ name, mood, children }: {
  readonly name: PersonName;
  readonly mood?: Mood;
  readonly children?: ReactNode;
}) {
  return (
    <div className="story-duo">
      <Person className="story-person" name={name} mood={mood} />
      {children}
    </div>
  );
}

/** Somebody with their name or their work below. */
export function Named({ name, mood, children }: {
  readonly name: PersonName;
  readonly mood?: Mood;
  readonly children: ReactNode;
}) {
  return (
    <div className="story-named">
      <Person className="story-person" name={name} mood={mood} />
      <strong>{children}</strong>
    </div>
  );
}

/** A thing or a place, from the finished pictures. */
export function Thing({ name, width = 320, height = 240, className = "" }: {
  readonly name: string;
  readonly width?: number;
  readonly height?: number;
  readonly className?: string;
}) {
  return <Scene className={`story-thing ${className}`} name={name} width={width} height={height} />;
}

/** A small paper, book, table or board. */
export function Mini({ kind = "blue", title, children }: {
  readonly kind?: "blue" | "yellow" | "board";
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <div className={`story-mini story-mini--${kind}`}>
      <strong>{title}</strong>
      {children}
    </div>
  );
}

export function MiniRow({ name, value }: { readonly name: string; readonly value?: ReactNode }) {
  return (
    <span className="story-mini-row">
      {name} {value === undefined ? null : <b>{value}</b>}
    </span>
  );
}

/** The official name, put on the thing itself; `below` when it would cover something at the top. */
export function Stamped({ on, name, below = false, children }: {
  readonly on: boolean;
  readonly name: string;
  readonly below?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div className="story-stamped">
      {children}
      <span className={`story-stamp ${below ? "story-stamp--below" : ""} ${on ? "story-stamp--on" : ""}`}>{name}</span>
    </div>
  );
}
