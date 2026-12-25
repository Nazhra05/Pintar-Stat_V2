"use client";

import Link from "next/link";
import { StepIcon } from "@/components/icons/step-icons";
import type { LangkahCard } from "@/components/langkah/cards/langkah-card";
import { getKelasTheme, type StepKey } from "@/domain/learning/kelas-meta";
import { langkahHref } from "@/domain/learning/langkah-catalog";
import type { PathStepStatus } from "@/domain/learning/learner-path";
import { CardCarousel } from "./card-carousel";
import { Icon } from "./icon";
import "@/components/langkah/ila/ila-shell.css";
import "./beranda.css";

interface Step {
  readonly langkah: number;
  readonly name: string;
  readonly status: PathStepStatus;
  readonly stepKey: StepKey | null;
  /** Null until the Langkah is done. */
  readonly card: LangkahCard | null;
}

function Card({ href, step: { name, status, stepKey, card }, isActive }: { readonly href: string; readonly step: Step; readonly isActive: boolean }) {
  const tabIndex = isActive ? undefined : -1;
  if (!card) {
    return (
      <section className="bd-home-card bd-home-card--locked bd-card-closed">
        <StepIcon stepKey={stepKey} size={120} className="bd-muted-art" />
        <h2 className="bd-home-card-title bd-home-card-title--locked">{name}</h2>
        <p className="bd-home-next">Kartu ini terbuka setelah Langkahnya selesai.</p>
        {status === "current" ? (
          <Link href={href} className="ila-cta" tabIndex={tabIndex}>
            Mulai Langkah ini
          </Link>
        ) : null}
      </section>
    );
  }
  return (
    <section className="ila-summary">
      <div className="ila-summary-art">{card.art}</div>
      <h2 className="ila-summary-title">{card.title}</h2>
      <div className="ila-summary-rule-box">
        <p className="ila-summary-rule">{card.rule}</p>
      </div>
      <p className="ila-summary-note">{card.note}</p>
      <div className="ila-summary-actions">
        <Link href={href} className="ila-cta ila-summary-next" tabIndex={tabIndex}>
          Ulangi Langkah ini
        </Link>
      </div>
    </section>
  );
}

/** The cards of one Kelas side by side, as they stood at the end of each Langkah. */
export function PustakaKelas({
  position,
  name,
  opened,
  steps,
}: {
  readonly position: number;
  readonly name: string;
  /** The place of the card that was tapped. */
  readonly opened: number;
  readonly steps: readonly Step[];
}) {
  const { accent, deep } = getKelasTheme(position);
  return (
    <>
      <Link className="bd-path-back" href="/pustaka">
        <Icon name="back" />
        Pustaka
      </Link>
      <CardCarousel
        className="bd-cards"
        heading={name}
        noun="Kartu"
        initialIndex={opened}
        slides={steps.map((step) => ({
          key: step.langkah,
          name: step.name,
          glow: accent,
          dot: deep,
          card: (isActive) => <Card step={step} href={langkahHref(position, step.langkah)} isActive={isActive} />,
        }))}
      />
    </>
  );
}
