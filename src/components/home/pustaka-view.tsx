"use client";

import Link from "next/link";
import { useState } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { StepIcon } from "@/components/icons/step-icons";
import { kelasVars, type StepKey } from "@/domain/learning/kelas-meta";
import { langkahHref } from "@/domain/learning/langkah-catalog";
import { FoldPanel } from "./fold-panel";
import { Icon } from "./icon";
import { PustakaDataku } from "./pustaka-dataku";
import { PustakaPanduan } from "./pustaka-panduan";
import "./beranda.css";

export interface PustakaCardItem {
  readonly kelas: number;
  readonly langkah: number;
  readonly stepKey: StepKey | null;
  readonly title: string;
  readonly rule: string;
  /** Holds the official terms, so that a search for one of them finds the rule. */
  readonly learned: string;
}

export interface PustakaViewProps {
  readonly cards: readonly PustakaCardItem[];
  readonly kelasNames: Readonly<Record<number, string>>;
  readonly monthName: string;
  /** Null when every Langkah is done. */
  readonly nextStep: {
    readonly kelas: number;
    readonly langkah: number;
    readonly name: string;
    readonly stepKey: StepKey | null;
  } | null;
}

const TABS = ["Aturan", "Panduan", "Dataku"] as const;

const has = (text: string, query: string) => text.toLowerCase().includes(query.toLowerCase());

/** The text with every place where the query stands marked. */
function Marked({ text, query }: { readonly text: string; readonly query: string }) {
  if (!query) return text;
  const parts: string[] = [];
  let rest = text;
  for (let at = rest.toLowerCase().indexOf(query.toLowerCase()); at >= 0; at = rest.toLowerCase().indexOf(query.toLowerCase())) {
    parts.push(rest.slice(0, at), rest.slice(at, at + query.length));
    rest = rest.slice(at + query.length);
  }
  return [...parts, rest].map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

function Rules({ cards, query = "" }: { readonly cards: readonly PustakaCardItem[]; readonly query?: string }) {
  return (
    <ul className="bd-rules">
      {cards.map(({ kelas, langkah, stepKey, title, rule, learned }) => (
        <li key={`${kelas}.${langkah}`} style={kelasVars(kelas)}>
          <StepIcon stepKey={stepKey} size={60} />
          <div>
            <h3>
              <Link href={langkahHref(kelas, langkah)}>
                <Marked text={title} query={query} />
                <span className="bd-sr">, buka lagi Langkah ini</span>
                <Icon name="next" />
              </Link>
            </h3>
            <p>
              <Marked text={rule} query={query} />
            </p>
            {query && !has(title + rule, query) ? (
              <p className="bd-muted-sm">
                Di Langkah ini: <Marked text={learned} query={query} />
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function PustakaAturan({ cards, kelasNames, nextStep }: Omit<PustakaViewProps, "monthName">) {
  const [text, setText] = useState("");
  const query = text.trim();

  if (cards.length === 0) {
    return (
      <div className="bd-empty-open">
        <StepIcon stepKey={nextStep?.stepKey ?? "0.1"} size={120} />
        <h2 className="bd-section-title">Belum ada aturan di sini</h2>
        <p className="bd-muted-sm">Setiap Langkah yang kamu selesaikan menambah satu aturan.</p>
        <Link className="bd-btn" href={nextStep ? langkahHref(nextStep.kelas, nextStep.langkah) : "/belajar"}>
          {nextStep ? `Mulai: ${nextStep.name}` : "Buka Belajar"}
        </Link>
      </div>
    );
  }

  const kelasWithRules = [...new Set(cards.map(({ kelas }) => kelas))];
  const found = cards.filter(({ title, rule, learned }) => has(title, query) || has(rule, query) || has(learned, query));

  return (
    <>
      {cards.length > 8 ? (
        <label className="bd-search">
          <Icon name="search" />
          <span className="bd-sr">Cari aturan</span>
          <input type="search" placeholder="Cari, misalnya “persen”" value={text} onChange={(event) => setText(event.target.value)} />
        </label>
      ) : null}

      {query ? (
        <div className="bd-panel bd-found" aria-live="polite">
          {found.length > 0 ? <Rules cards={found} query={query} /> : <p>Tidak ada aturan yang memuat “{query}”. Coba kata lain.</p>}
        </div>
      ) : (
        <div className="bd-folds">
          {kelasWithRules.map((kelas) => (
            <FoldPanel
              key={kelas}
              title={kelasNames[kelas]}
              art={<ClassIllustration position={kelas} size={56} />}
              style={kelasVars(kelas)}
              startsOpen={kelas === kelasWithRules.at(-1)}
            >
              <Rules cards={cards.filter((card) => card.kelas === kelas)} />
            </FoldPanel>
          ))}
        </div>
      )}

      {nextStep && !query ? <p className="bd-foot">Aturan baru masuk ke sini setiap kali kamu menyelesaikan satu Langkah.</p> : null}
    </>
  );
}

export function PustakaView({ cards, kelasNames, monthName, nextStep }: PustakaViewProps) {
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
      {tab === "Aturan" ? <PustakaAturan cards={cards} kelasNames={kelasNames} nextStep={nextStep} /> : null}
      {tab === "Panduan" ? <PustakaPanduan monthName={monthName} /> : null}
      {tab === "Dataku" ? <PustakaDataku kelasNames={kelasNames} /> : null}
    </div>
  );
}
