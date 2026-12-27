import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { GelarPicture } from "@/components/icons/class-illustration";
import { originLine } from "@/components/shell/nav-items";
import type { OpdKind } from "@/domain/account/registration";
import { kelasVars } from "@/domain/learning/kelas-meta";
import type { CourseOverview, LearnerPath } from "@/domain/learning/learner-path";
import { Icon } from "./icon";
import { SoundRow } from "./sound-row";
import "@/components/auth/auth.css";
import "./beranda.css";

export function ProfilView({
  fullName,
  opdName,
  opdKind,
  approved,
  path,
  overview,
  rank,
  email,
}: {
  readonly fullName: string;
  readonly opdName: string;
  readonly opdKind: OpdKind;
  readonly approved: boolean;
  readonly path: LearnerPath;
  readonly overview: CourseOverview;
  /** Null until the account is approved, and for everybody outside the OPD; without a number while the OPD has not begun this month. */
  readonly rank: { readonly rank: number | null; readonly total: number } | null;
  readonly email: string;
}) {
  const steps = overview.flatMap((kelas) => kelas.steps);
  const done = steps.filter(({ status }) => status === "done").length;
  // The picture of the last Gelar; before the first one, the Kelas that gives it
  const earned = overview.findLast((kelas) => kelas.title === path.title);
  const shown = earned ?? overview[0];
  // Beside the one above: the Gelar earned before it, latest first, then what comes next
  const others = overview.filter((kelas) => kelas !== shown);
  const collection = [
    ...others.filter(({ finishedAt }) => finishedAt).sort((a, b) => b.finishedAt!.getTime() - a.finishedAt!.getTime()),
    ...others.filter(({ finishedAt }) => !finishedAt),
  ].slice(0, 3);

  return (
    <div className="bd-column">
      <header className="bd-id" style={kelasVars(shown.position)}>
        <div>
          <h1 className="bd-h1">{fullName}</h1>
          <p className="bd-id-gelar">{earned ? earned.title : `Gelar pertamamu: ${shown.title}`}</p>
          <p>{originLine(opdKind, opdName)}</p>
        </div>
        <GelarPicture position={shown.position} size={128} muted={!earned} />
        <div className="bd-id-progress">
          <span className="bd-bar" aria-hidden="true">
            <span style={{ width: `${(done / steps.length) * 100}%` }} />
          </span>
          {done} dari {steps.length} Langkah selesai
        </div>
      </header>

      <Link className="bd-panel bd-koleksi" href="/profil/koleksi">
        <span className="bd-koleksi-words">
          <strong className="bd-section-title">Koleksi</strong>
          <span>
            {overview.filter(({ finishedAt }) => finishedAt).length} dari {overview.length} Gelar diraih
          </span>
        </span>
        <span className="bd-koleksi-art">
          {collection.map(({ position, finishedAt }) => (
            <GelarPicture key={position} position={position} size={72} muted={!finishedAt} />
          ))}
        </span>
        <Icon name="next" />
      </Link>

      <ul className="bd-panel bd-rows">
        {opdKind === "opd" ? (
          <li>
            {rank ? (
              <Link href="/peringkat">
                <span>Peringkat OPD bulan ini</span>
                <strong>{rank.rank === null ? "Belum mulai" : `${rank.rank} dari ${rank.total}`}</strong>
                <Icon name="next" />
              </Link>
            ) : (
              <p>Peringkat OPD terbuka setelah admin menyetujui akunmu.</p>
            )}
          </li>
        ) : null}
        {approved ? (
          <li>
            <Link href="/daftar/ubah">
              <span>{opdKind === "umum" ? "Agen OPD atau pegawai BPS?" : "Pindah tugas?"}</span>
              <strong>Ubah pendaftaran</strong>
              <Icon name="next" />
            </Link>
          </li>
        ) : null}
        <li>
          <SoundRow />
        </li>
        <li>
          <a href="https://wa.me/6282180001310" target="_blank" rel="noopener noreferrer">
            <span>Ada yang salah?</span>
            <strong>Hubungi kami</strong>
            <Icon name="next" />
          </a>
        </li>
        <li>
          <Link href="/privasi" target="_blank">
            <span>Kebijakan Privasi</span>
            <Icon name="next" />
          </Link>
        </li>
        <li>
          <p>Masuk sebagai {email}</p>
          <SignOutButton />
        </li>
      </ul>
    </div>
  );
}
