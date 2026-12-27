import Link from "next/link";
import { OpdPicture } from "@/components/icons/opd-picture";
import { briefOpdName, shortOpdName } from "@/components/shell/nav-items";
import { chase, type Chase, type OpdStanding } from "@/domain/beranda/standings";
import { ALL_STEP_KEYS } from "@/domain/learning/kelas-meta";
import { Icon } from "./icon";
import { PeringkatInfoBtn } from "./peringkat-info-btn";
import "./beranda.css";

const formatScore = (score: number) =>
  new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(score);

const NUMBER_WORDS = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh"];

const PLACES = 3;

/** Leaves of the wreath under a number, from the left over the bottom to the right. */
const LEAVES = [-78, -60, -42, -24, 24, 42, 60, 78];

/** The number on a block, with three stars above and a wreath around its foot. */
function PlaceMark({ place }: { readonly place: number }) {
  return (
    <svg viewBox="0 0 80 84" className="bd-podium-mark" aria-hidden="true" fill="#FFFFFF">
      {[24, 40, 56].map((x) => (
        <path
          key={x}
          transform={`translate(${x} ${x === 40 ? 6 : 10}) scale(${x === 40 ? 1 : 0.72})`}
          d="m0-6 1.8 3.9 4.2.5-3.1 2.9.8 4.2L0 3.4l-3.7 2.1.8-4.2L-6-1.6l4.2-.5Z"
        />
      ))}
      <text x="40" y="61" textAnchor="middle" fontSize="50">
        {place}
      </text>
      {LEAVES.map((angle) => (
        <ellipse
          key={angle}
          rx="6"
          ry="2.7"
          transform={`translate(40 44) rotate(${-angle}) translate(0 33) rotate(${angle < 0 ? -28 : 28})`}
        />
      ))}
    </svg>
  );
}

/** Where the own OPD stands, and what would bring it past the next one. */
function chaseText({ own, ahead, left, steps }: Chase, second: OpdStanding | undefined): readonly [string, string] {
  if (ahead) {
    const where = own.rank === null ? "OPD-mu belum mulai." : `OPD-mu nomor ${own.rank}.`;
    if (left === 0) return [where, "Semua agennya sudah menyelesaikan semua Langkah."];
    if (steps === null) return [where, `${NUMBER_WORDS[left] ?? left} Langkah lagi sampai semua agennya selesai.`];
    return [where, `${NUMBER_WORDS[steps] ?? steps} Langkah lagi untuk melewati ${shortOpdName(ahead.name)}.`];
  }
  if (own.rank === null) return ["Belum ada OPD yang mulai.", "Satu Langkah membawa OPD-mu ke nomor 1."];
  return ["OPD-mu nomor 1.", second ? `${shortOpdName(second.name)} tepat di belakangmu.` : ""];
}

export function PeringkatView({
  standings,
  userOpdId,
}: {
  readonly standings: readonly OpdStanding[];
  readonly userOpdId: string;
}) {
  const podium = Array.from({ length: PLACES }, (_, i) => standings.find(({ rank }) => rank === i + 1));
  const rest = standings.filter(({ rank }) => rank === null || rank > PLACES);
  const own = chase(standings, userOpdId, ALL_STEP_KEYS.length);
  const [where, goal] = own ? chaseText(own, podium[1]) : [];

  return (
    <div className="bd-column">
      <header className="bd-rank-head">
        <h1 className="bd-h1">Peringkat OPD</h1>
      </header>

      <ol className="bd-podium" aria-label="Tiga besar OPD">
        {podium.map((opd, i) => (
          <li key={i} className={opd ? "" : "bd-podium-free"}>
            {opd ? (
              <div className="bd-podium-who">
                <span className="bd-opd">
                  <OpdPicture slug={opd.slug} />
                </span>
                <span className={`bd-podium-name ${opd.id === userOpdId ? "bd-podium-own" : ""}`} aria-hidden="true">
                  {briefOpdName(opd.name)}
                </span>
                <span className="bd-sr">
                  Nomor {i + 1}: {shortOpdName(opd.name)}
                </span>
                <span className="bd-score">{formatScore(opd.score)}</span>
              </div>
            ) : (
              <span className="bd-sr">Nomor {i + 1} masih kosong</span>
            )}
            <div className="bd-podium-block">
              <PlaceMark place={i + 1} />
            </div>
          </li>
        ))}
      </ol>

      <p className="bd-rank-note">
        Rata-rata Langkah per agen. <PeringkatInfoBtn />
      </p>

      {own ? (
        <Link className="bd-go" href="/belajar">
          <span>
            {where} <strong>{goal}</strong>
          </span>
          <Icon name="next" />
        </Link>
      ) : null}

      {rest.length > 0 ? (
        <ol className="bd-ranks" aria-label="OPD lainnya">
          {rest.map(({ id, slug, name, rank, score, done, agents }) => (
            <li key={id} className={`${id === userOpdId ? "bd-ranks-own" : ""} ${rank === null ? "bd-ranks-idle" : ""}`}>
              <span className="bd-ranks-place">{rank}</span>
              <span className="bd-opd">
                <OpdPicture slug={slug} />
              </span>
              <span className="bd-ranks-who">
                <span className="bd-ranks-name">{shortOpdName(name)}</span>
                <span className="bd-ranks-done">
                  {rank === null ? "Belum mulai" : `${done} Langkah dari ${agents} agen`}
                </span>
              </span>
              {rank === null ? null : <span className="bd-score">{formatScore(score)}</span>}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
