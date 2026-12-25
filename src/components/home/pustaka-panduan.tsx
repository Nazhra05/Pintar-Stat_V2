import Image from "next/image";
import { kelasVars } from "@/domain/learning/kelas-meta";
import { FoldPanel } from "./fold-panel";

const MONTHS = ["Okt", "Nov", "Des", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep"];

/**
 * The national stages of Satu Data in a year: `modul-01` section 5.1.3. BPS: not by itself the schedule of a
 * kabupaten. `bars` are the first and the last month of a stage, counted from October.
 */
const SDI_CALENDAR = [
  { months: "Oktober sampai Januari", color: "#009FE3", bars: [[1, 4]], work: "Menyusun Daftar Data dan menyerahkannya ke Diskominfo, paling lambat minggu pertama Januari." },
  { months: "Februari sampai Juni", color: "#36B9A0", bars: [[5, 9]], work: "Mengumpulkan data dan menyerahkannya ke Diskominfo bersama metadatanya." },
  { months: "Juni sampai Juli", color: "#FFC857", bars: [[9, 10]], work: "Diskominfo memeriksa datanya. Yang belum sesuai dikembalikan." },
  { months: "Juni sampai Oktober", color: "#6758E8", bars: [[9, 12], [1, 1]], work: "Diskominfo menerbitkan data yang sudah sesuai." },
] as const;

/** The eight phases of GSBPM beside the four stages of Satu Data: `modul-03` Bab 2. */
const GSBPM_PHASES = [
  { stage: "Perencanaan", phases: "Identifikasi Kebutuhan, Perancangan, Implementasi Rancangan", work: "Menyusun Daftar Data dan Standar Data, lalu menyiapkan formulirnya." },
  { stage: "Pengumpulan", phases: "Pengumpulan", work: "Mencatat, atau turun ke lapangan menurut rancangannya." },
  { stage: "Pemeriksaan", phases: "Proses, Analisis", work: "Merapikan tabel, menanyakan angka yang janggal, dan menjaga kerahasiaan." },
  { stage: "Penyebarluasan", phases: "Diseminasi, Evaluasi", work: "Menerbitkan data bersama metadatanya, lalu mereviunya." },
] as const;

/** Peraturan BPS 3/2022, article 5; meanings after the BPS slides on EPSS (2023). */
const EPSS_LEVELS = [
  { name: "1. Rintisan", meaning: "Belum semua bidang melakukannya." },
  { name: "2. Terkelola", meaning: "Semua melakukannya, dengan aturan masing-masing." },
  { name: "3. Terdefinisi", meaning: "Satu aturan untuk semua." },
  { name: "4. Terpadu dan Terukur", meaning: "Penerapannya direviu secara berkala." },
  { name: "5. Optimum", meaning: "Hasil reviunya dipakai untuk pemutakhiran." },
] as const;

const art = (name: string) => <Image src={`/illustrations/pustaka/${name}.svg`} alt="" width={56} height={56} />;

export function PustakaPanduan({ monthName }: { readonly monthName: string }) {
  const today = monthName.slice(0, 3);
  return (
    <div className="bd-folds">
      <FoldPanel title="Kalender nasional Satu Data" art={art("kalender")} style={kelasVars(0)} startsOpen>
        <div className="bd-guide">
          <p className="bd-guide-note">
            Ini pedoman nasional, bukan jadwal wajib di kabupaten. Untuk tanggal di Solok Selatan, tanya Diskominfo.
          </p>
          <div className="bd-year" aria-hidden="true">
            {MONTHS.map((month, i) => (
              <span key={month} className={month === today ? "bd-year-now" : ""} style={{ gridColumn: i + 1 }}>
                {month[0]}
                <span>{month.slice(1)}</span>
              </span>
            ))}
            {SDI_CALENDAR.flatMap(({ color, bars }, row) =>
              bars.map(([first, last]) => (
                <i key={`${row}-${first}`} style={{ gridArea: `${row + 2} / ${first} / auto / ${last + 1}`, background: color }} />
              )),
            )}
          </div>
          <dl>
            {SDI_CALENDAR.map(({ months, work, color }) => (
              <div key={months}>
                <dt>
                  <i style={{ background: color }} />
                  {months}
                </dt>
                <dd>{work}</dd>
              </div>
            ))}
          </dl>
          <p className="bd-muted-sm">
            Templat Daerah Dalam Angka punya waktunya sendiri: datang sekitar pergantian tahun dan selesai akhir Februari.
          </p>
        </div>
      </FoldPanel>

      <FoldPanel title="Delapan fase proses statistik (GSBPM)" art={art("peta-gsbpm")} style={kelasVars(8)}>
        <div className="bd-guide">
          <p className="bd-guide-note">
            GSBPM adalah peta kerja statistik yang dipakai banyak negara. Ini fase-fasenya di tiap tahap Satu Data Indonesia.
          </p>
          <dl>
            {GSBPM_PHASES.map(({ stage, phases, work }) => (
              <div key={stage}>
                <dt>{stage}</dt>
                <dd>
                  <strong>{phases}</strong>
                </dd>
                <dd>{work}</dd>
              </div>
            ))}
          </dl>
        </div>
      </FoldPanel>

      <FoldPanel title="Lima tingkat kematangan (EPSS)" art={art("tingkat-epss")} style={kelasVars(8)}>
        <div className="bd-guide">
          <p className="bd-guide-note">
            EPSS (Evaluasi Penyelenggaraan Statistik Sektoral) dilakukan BPS dan menilai kantornya, bukan orangnya.
          </p>
          <dl>
            {EPSS_LEVELS.map(({ name, meaning }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </FoldPanel>
    </div>
  );
}
