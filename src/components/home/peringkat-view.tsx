import { EditorialIllustration } from "@/components/icons/class-illustration";
import { shortOpdName } from "@/components/shell/nav-items";
import type { OpdStanding } from "@/infrastructure/db/opd-rank";
import { PeringkatInfoBtn } from "./peringkat-info-btn";
import "./beranda.css";

function formatScore(score: number): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(score);
}

const OTHER_BAR_COLORS = ["#6758E8", "#36B9A0", "#5869E8", "#62D3E8", "#FF7970"] as const;

export function PeringkatView({
  standings,
  userOpdId,
  period,
}: {
  readonly standings: readonly OpdStanding[];
  readonly userOpdId: string;
  readonly period: { readonly monthName: string; readonly daysLeft: number };
}) {
  const userStanding = standings.find((row) => row.id === userOpdId) ?? null;
  const maxScore = Math.max(1, ...standings.map((row) => row.score));
  const first = standings[0] ?? null;
  const second = standings[1] ?? null;
  const third = standings[2] ?? null;
  const rest = standings.slice(3);

  return (
    <div className="bd-stack-xl">
      <header className="bd-clean-head bd-clean-head--wrap">
        <div>
          <h1 className="bd-h1">Peringkat OPD</h1>
          <p className="bd-head-sub">
            {period.monthName} · {period.daysLeft} hari lagi
            {userStanding ? ` · Posisi OPD-mu #${userStanding.rank}` : ""}
          </p>
        </div>
        <PeringkatInfoBtn />
      </header>

      {/* Top 3 Stepped Editorial Podium */}
      {first ? (
        <section className="bd-podium" aria-label="Tiga besar OPD bulan ini">
          {second ? (
            <div
              className={`bd-podium-slot bd-podium-slot--2 ${second.id === userOpdId ? "bd-podium-slot--self" : ""}`}
            >
              <span className="bd-podium-rank">#2</span>
              <span className="bd-podium-name">{shortOpdName(second.name)}</span>
              {second.id === userOpdId ? <span className="bd-self-chip">OPD-mu</span> : null}
              <span className="bd-podium-score">{formatScore(second.score)}</span>
            </div>
          ) : null}

          <div
            className={`bd-podium-slot bd-podium-slot--1 ${first.id === userOpdId ? "bd-podium-slot--self" : ""}`}
          >
            <EditorialIllustration
              name="peringkat-podium"
              size={104}
              className="bd-podium-art"
            />
            <span className="bd-podium-rank bd-podium-rank--1">Juara #1</span>
            <span className="bd-podium-name bd-podium-name--1">{shortOpdName(first.name)}</span>
            {first.id === userOpdId ? <span className="bd-self-chip">OPD-mu</span> : null}
            <span className="bd-podium-score bd-podium-score--1">{formatScore(first.score)}</span>
          </div>

          {third ? (
            <div
              className={`bd-podium-slot bd-podium-slot--3 ${third.id === userOpdId ? "bd-podium-slot--self" : ""}`}
            >
              <span className="bd-podium-rank">#3</span>
              <span className="bd-podium-name">{shortOpdName(third.name)}</span>
              {third.id === userOpdId ? <span className="bd-self-chip">OPD-mu</span> : null}
              <span className="bd-podium-score">{formatScore(third.score)}</span>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Remaining Standings Board */}
      {rest.length > 0 ? (
        <section className="bd-standing-board" aria-label={`Klasemen lengkap ${period.monthName}`}>
          <ol className="bd-standing-list">
            {rest.map((row, idx) => {
              const isUser = row.id === userOpdId;
              const widthPct = Math.max(4, Math.round((row.score / maxScore) * 100));
              const barColor = isUser
                ? "#009FE3"
                : OTHER_BAR_COLORS[idx % OTHER_BAR_COLORS.length];

              return (
                <li
                  key={row.id}
                  className={`bd-standing-row ${isUser ? "bd-standing-row--self" : ""}`}
                >
                  <span className="bd-standing-pos">{row.rank}</span>
                  <div className="bd-standing-main">
                    <div className="bd-standing-head">
                      <span className="bd-standing-name">{shortOpdName(row.name)}</span>
                      {isUser ? <span className="bd-self-chip">OPD-mu</span> : null}
                    </div>
                    <div className="bd-standing-bar-track" aria-hidden="true">
                      <span
                        className="bd-standing-bar-fill"
                        style={{
                          width: `${row.score === 0 ? 0 : widthPct}%`,
                          background: barColor,
                        }}
                      />
                    </div>
                  </div>
                  <span className="bd-standing-score">{formatScore(row.score)}</span>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
