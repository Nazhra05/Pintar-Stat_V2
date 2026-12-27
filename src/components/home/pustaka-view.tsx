"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { StepIcon } from "@/components/icons/step-icons";
import type { DatakuState } from "@/domain/learning/dataku-store";
import { kelasVars, type StepKey } from "@/domain/learning/kelas-meta";
import { cardHref, langkahHref } from "@/domain/learning/langkah-catalog";
import type { PathStepStatus } from "@/domain/learning/learner-path";
import { FoldPanel } from "./fold-panel";
import { Icon } from "./icon";
import { PustakaDataku } from "./pustaka-dataku";
import { PustakaPanduan } from "./pustaka-panduan";
import "./beranda.css";

/** One Langkah in Pustaka. Its card opens once it is done. */
interface PustakaCard {
  readonly kelas: number;
  readonly langkah: number;
  readonly stepKey: StepKey;
  readonly name: string;
  readonly status: PathStepStatus;
  readonly rule: string;
  /** Holds the official terms, so that a search for one of them finds the card. */
  readonly learned: string;
}

const TABS = ["Aturan", "Panduan", "Dataku"] as const;

const has = (text: string, query: string) => text.toLowerCase().includes(query.toLowerCase());

/** The text with every place where the query stands marked. */
function Marked({ text, query }: { readonly text: string; readonly query: string }) {
  const parts: string[] = [];
  let rest = text;
  for (let at = rest.toLowerCase().indexOf(query.toLowerCase()); at >= 0; at = rest.toLowerCase().indexOf(query.toLowerCase())) {
    parts.push(rest.slice(0, at), rest.slice(at, at + query.length));
    rest = rest.slice(at + query.length);
  }
  return [...parts, rest].map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

/** What the search found, with the rule itself, so that the answer may be read here already. */
function Found({ cards, query }: { readonly cards: readonly PustakaCard[]; readonly query: string }) {
  const found = cards.filter(({ name, rule, learned }) => has(name, query) || has(rule, query) || has(learned, query));
  if (found.length === 0) return <p>Tidak ada aturan yang memuat “{query}”. Coba kata lain.</p>;
  return (
    <ul className="bd-rules">
      {found.map(({ kelas, langkah, stepKey, name, rule, learned }) => (
        <li key={stepKey} style={kelasVars(kelas)}>
          <StepIcon stepKey={stepKey} size={60} />
          <div>
            <h3>
              <Link href={cardHref(kelas, langkah)}>
                <Marked text={name} query={query} />
                <span className="bd-sr">, buka kartunya</span>
                <Icon name="next" />
              </Link>
            </h3>
            <p>
              <Marked text={rule} query={query} />
            </p>
            {has(name + rule, query) ? null : (
              <p className="bd-muted-sm">
                Di Langkah ini: <Marked text={learned} query={query} />
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function PustakaAturan({ cards, kelasNames }: { readonly cards: readonly PustakaCard[]; readonly kelasNames: Readonly<Record<number, string>> }) {
  const [text, setText] = useState("");
  const query = text.trim();
  const done = cards.filter(({ status }) => status === "done");
  const next = cards.find(({ status }) => status === "current");

  if (done.length === 0) {
    return (
      <div className="bd-empty-open">
        <StepIcon stepKey={next?.stepKey ?? "0.1"} size={120} />
        <h2 className="bd-section-title">Belum ada kartu di sini</h2>
        <p className="bd-muted-sm">Setiap Langkah yang kamu selesaikan menambah satu kartu.</p>
        <Link className="bd-btn" href={next ? langkahHref(next.kelas, next.langkah) : "/belajar"}>
          {next ? `Mulai: ${next.name}` : "Buka Belajar"}
        </Link>
      </div>
    );
  }

  const kelasWithCards = [...new Set(done.map(({ kelas }) => kelas))];
  return (
    <>
      {done.length > 8 ? (
        <label className="bd-search">
          <Icon name="search" />
          <span className="bd-sr">Cari aturan</span>
          <input type="search" placeholder="Cari, misalnya “persen”" value={text} onChange={(event) => setText(event.target.value)} />
        </label>
      ) : null}

      {query ? (
        <div className="bd-panel bd-found" aria-live="polite">
          <Found cards={done} query={query} />
        </div>
      ) : (
        <div className="bd-folds">
          {kelasWithCards.map((kelas) => (
            <FoldPanel
              key={kelas}
              title={kelasNames[kelas]}
              art={<ClassIllustration position={kelas} size={56} />}
              style={kelasVars(kelas)}
              startsOpen={kelas === kelasWithCards.at(-1)}
            >
              <ul className="bd-minis">
                {cards
                  .filter((card) => card.kelas === kelas)
                  .map(({ langkah, stepKey, name, status }) => (
                    <li key={stepKey}>
                      {status === "done" ? (
                        <Link className="bd-mini" href={cardHref(kelas, langkah)}>
                          <StepIcon stepKey={stepKey} size={84} />
                          {name}
                        </Link>
                      ) : (
                        <div className="bd-mini bd-mini--closed">
                          <StepIcon stepKey={stepKey} size={84} className="bd-muted-art" />
                          {name}
                          <span className="bd-sr">, belum selesai</span>
                        </div>
                      )}
                    </li>
                  ))}
              </ul>
            </FoldPanel>
          ))}
        </div>
      )}

      {next && !query ? <p className="bd-foot">Kartu baru masuk ke sini setiap kali kamu menyelesaikan satu Langkah.</p> : null}
    </>
  );
}

export function PustakaView({
  cards,
  dataku,
  kelasNames,
  monthName,
  partiesArt,
}: {
  readonly cards: readonly PustakaCard[];
  readonly dataku: DatakuState | null;
  readonly kelasNames: Readonly<Record<number, string>>;
  readonly monthName: string;
  /** Kantormu, Diskominfo and BPS, as on the card of 4.1. */
  readonly partiesArt: ReactNode;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Aturan");
  return (
    <div className="bd-column">
      <h1 className="bd-h1">Pustaka</h1>
      <div className="bd-tabs" role="group" aria-label="Isi Pustaka">
        {TABS.map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </div>
      {tab === "Aturan" ? <PustakaAturan cards={cards} kelasNames={kelasNames} /> : null}
      {tab === "Panduan" ? <PustakaPanduan monthName={monthName} partiesArt={partiesArt} /> : null}
      {tab === "Dataku" ? <PustakaDataku dataku={dataku} kelasNames={kelasNames} /> : null}
    </div>
  );
}
