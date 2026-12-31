"use client";

import { useEffect, useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { captionOf } from "@/domain/learning/caption";
import "./moments.css";

export interface Beat {
  readonly title?: string;
  /** Marked as `captionOf` reads it. */
  readonly say: string;
  /** Somebody in the picture says it. */
  readonly spoken?: boolean;
  /** What is seen for a moment before anything is told. */
  readonly first?: ReactNode;
  /** The picture, by how many of its things have been named. */
  readonly scene?: (named: number) => ReactNode;
}

const START_MS = 350;
const FIRST_MS = 1700;
const REST_MS = 450;

const LESS_MOTION = "(prefers-reduced-motion: reduce)";
const onLessMotion = (changed: () => void) => {
  const query = matchMedia(LESS_MOTION);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/** Outside the component, so that it runs once, when the button comes. */
const takeFocus = (button: HTMLButtonElement | null) => button?.focus({ preventScroll: true });

/** Something that comes in when it is named. */
export function Arrives({ on, className = "", children }: {
  readonly on: boolean;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return <div className={`moment-thing ${on ? "moment-thing--on" : ""} ${className}`}>{children}</div>;
}

/** Text, what it is about right below it, and the way on only once all of it has been told. */
function Moment({ beat, retry, label, onNext, children }: {
  readonly beat: Beat;
  readonly retry: boolean;
  readonly label: string;
  readonly onNext: () => void;
  readonly children?: ReactNode;
}) {
  const id = useId();
  // `useReducedMotion` answers before the page has taken over from the server, which draws no button yet
  const calm = useSyncExternalStore(onLessMotion, () => matchMedia(LESS_MOTION).matches, () => false);
  const words = captionOf(beat.say);
  const [count, setCount] = useState(0);
  const [rested, setRested] = useState(false);
  const said = calm ? words.length : count;
  const complete = said === words.length;
  const ready = calm || rested;
  const showsFirst = beat.first !== undefined && said === 0;

  let wait = said === 0 ? (beat.first === undefined ? START_MS : FIRST_MS) : words[said - 1].pause;
  if (complete) wait = REST_MS;
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => (complete ? setRested(true) : setCount(said + 1)), wait);
    return () => clearTimeout(timer);
  }, [ready, complete, said, wait]);

  return (
    // A tap shows the whole text at once, for whoever reads faster; the keyboard waits for the button
    <div className="moment" onClick={() => setCount(words.length)}>
      {beat.title ? <h2 id={`${id}-title`} className="moment-title">{beat.title}</h2> : null}
      <p
        id={`${id}-say`}
        className={`moment-say ${beat.spoken ? "moment-say--spoken" : ""} ${showsFirst ? "moment-say--later" : ""}`}
      >
        {words.map((word, i) => (
          <span key={i}>
            <span className={`moment-word ${i < said ? "moment-word--on" : ""} ${word.key ? "moment-word--key" : ""}`}>
              {word.text}
            </span>{" "}
          </span>
        ))}
      </p>
      {beat.scene ? (
        <div className="moment-scene">
          {showsFirst ? beat.first : beat.scene(words.slice(0, said).filter((word) => word.cue).length)}
        </div>
      ) : null}
      <div className="moment-actions">
        {ready ? (
          <>
            <button
              type="button"
              className={`ila-cta moment-next ${retry ? "ila-cta--retry" : ""}`}
              ref={takeFocus}
              aria-describedby={`${beat.title ? `${id}-title ` : ""}${id}-say`}
              onClick={onNext}
            >
              {label}
            </button>
            {children}
          </>
        ) : null}
      </div>
    </div>
  );
}

/** One or more beats after each other. `children` stands under the button of the last one. */
export function Moments({ beats, tone, label, onDone, children }: {
  readonly beats: readonly Beat[];
  readonly tone?: "right" | "wrong";
  readonly label: string;
  readonly onDone: () => void;
  readonly children?: ReactNode;
}) {
  const [at, setAt] = useState(0);
  const last = at === beats.length - 1;
  return (
    <div className={tone ? `moments moments--${tone}` : "moments"}>
      <Moment key={at} beat={beats[at]} retry={tone === "wrong"} label={last ? label : "Lanjut"} onNext={last ? onDone : () => setAt(at + 1)}>
        {last ? children : null}
      </Moment>
    </div>
  );
}
