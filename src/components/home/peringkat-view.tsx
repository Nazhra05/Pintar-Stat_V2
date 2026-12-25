import Link from "next/link";
import { shortOpdName } from "@/components/shell/nav-items";
import { chase, type Chase, type OpdStanding } from "@/domain/beranda/standings";
import { Icon } from "./icon";
import { PeringkatInfoBtn } from "./peringkat-info-btn";
import "./beranda.css";

const formatScore = (score: number) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(score);

const NUMBER_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh"];

const INK = "#0E1A2B";
/** Height and colors (top, left side, right side) of the three places. */
const PLACES = [
  { height: 74, colors: ["#FDE29B", "#FFC857", "#D99A1C"] },
  { height: 46, colors: ["#99DCF8", "#009FE3", "#0073A8"] },
  { height: 28, colors: ["#9CE7D6", "#36B9A0", "#0F766E"] },
] as const;
const FREE = ["#F4F7FA", "#DCE5EE", "#C3CFDB"] as const;

const CUP = (
  <>
    <path d="M-13-10 0-3 13-10 13-4 0 3-13-4Z" fill={INK} />
    <path d="M-13-10 0-3 13-10 0-17Z" fill="#4A5B70" />
    <path d="M-3-11h6v-10h-6Z" fill="#D99A1C" />
    <path d="M-15-44c-9-1-10 13 3 15M15-44c9-1 10 13-3 15" fill="none" />
    <path d="M-15-48c0 17 5 27 15 27s15-10 15-27Z" fill="#FFC857" />
    <path d="M4-22c7-3 11-11 11-26H6c0 13 0 20-2 26Z" fill="#D99A1C" stroke="none" />
    <ellipse cy="-48" rx="15" ry="6" fill="#FFE7AE" />
  </>
);

/** One place of the podium, a block in the drawing style of the illustrations. Grey while nobody stands there. */
function Block({ place, taken }: { readonly place: number; readonly taken: boolean }) {
  const { height, colors } = PLACES[place];
  const [top, left, right] = taken ? colors : FREE;
  const y = 150 - height;
  return (
    <svg viewBox="0 0 120 182" className="bd-podium-block" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      <path d="M8 150 60 120l52 30-52 30Z" fill="rgba(14, 26, 43, 0.1)" />
      <g stroke={INK} strokeWidth="2.6">
        <path d={`M13 ${y}l47 27v${height}l-47-27Z`} fill={left} />
        <path d={`M107 ${y}l-47 27v${height}l47-27Z`} fill={right} />
        <path d={`M13 ${y}l47-27 47 27-47 27Z`} fill={top} />
      </g>
      <text
        transform={`matrix(.867 .5 0 1 36.5 ${y + height / 2 + 22.5})`}
        textAnchor="middle"
        fontSize="27"
        fill="#FFFFFF"
        stroke={taken ? INK : "#7B8CA0"}
        strokeWidth="3.4"
        paintOrder="stroke"
      >
        {place + 1}
      </text>
      {taken && place === 0 ? (
        <g transform={`translate(60 ${y})`} stroke={INK} strokeWidth="2.6">
          <g className="bd-podium-cup">{CUP}</g>
        </g>
      ) : null}
    </svg>
  );
}

/** Where the own OPD stands, and what would bring it past the next one. */
function chaseText({ own, ahead, steps }: Chase, second: OpdStanding | undefined): readonly [string, string] {
  if (ahead) {
    const where = own.rank === null ? "OPD-mu belum mulai bulan ini." : `OPD-mu nomor ${own.rank}.`;
    return [where, `${NUMBER_WORDS[steps] ?? steps} Langkah lagi untuk melewati ${shortOpdName(ahead.name)}.`];
  }
  if (own.rank === null) return ["Belum ada OPD yang mulai bulan ini.", "Satu Langkah membawa OPD-mu ke nomor 1."];
  return ["OPD-mu nomor 1 bulan ini.", second ? `${shortOpdName(second.name)} tepat di belakangmu.` : ""];
}

export function PeringkatView({
  standings,
  userOpdId,
  period,
}: {
  readonly standings: readonly OpdStanding[];
  readonly userOpdId: string;
  readonly period: { readonly monthName: string; readonly daysLeft: number };
}) {
  const podium = PLACES.map((_, place) => standings.find(({ rank }) => rank === place + 1));
  const rest = standings.filter(({ rank }) => rank === null || rank > PLACES.length);
  const own = chase(standings, userOpdId);
  const [where, goal] = own ? chaseText(own, podium[1]) : [];

  return (
    <div className="bd-column">
      <header>
        <h1 className="bd-h1">Peringkat OPD</h1>
        <div className="bd-lead">
          Rata-rata Langkah per agen di bulan {period.monthName}. Tersisa {period.daysLeft} hari. <PeringkatInfoBtn />
        </div>
      </header>

      <ol className="bd-podium" aria-label="Tiga besar OPD bulan ini">
        {podium.map((opd, place) => (
          <li key={place} className={opd?.id === userOpdId ? "bd-podium-own" : ""}>
            <Block place={place} taken={opd !== undefined} />
            {opd ? (
              <>
                <span className="bd-score">{formatScore(opd.score)}</span>
                <span className="bd-podium-name">
                  <span className="bd-sr">Nomor {place + 1}: </span>
                  {shortOpdName(opd.name)}
                </span>
              </>
            ) : (
              <span className="bd-sr">Nomor {place + 1} masih kosong</span>
            )}
          </li>
        ))}
      </ol>

      {own ? (
        <Link className="bd-go" href="/belajar">
          <span>
            {where} <strong>{goal}</strong>
          </span>
          <Icon name="next" />
        </Link>
      ) : null}

      {rest.length > 0 ? (
        <ol className="bd-panel bd-ranks" aria-label="OPD lainnya">
          {rest.map(({ id, name, rank, score }) => (
            <li key={id} className={`${id === userOpdId ? "bd-ranks-own" : ""} ${rank === null ? "bd-ranks-idle" : ""}`}>
              <span className="bd-ranks-place">{rank}</span>
              <span className="bd-ranks-name">{shortOpdName(name)}</span>
              {rank === null ? <span>Belum mulai</span> : <span className="bd-score">{formatScore(score)}</span>}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
