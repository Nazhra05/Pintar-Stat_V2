import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { ClassIllustration } from "@/components/icons/class-illustration";
import { kelasVars } from "@/domain/learning/kelas-meta";
import { FoldPanel } from "./fold-panel";

const MONTHS = ["Okt", "Nov", "Des", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep"];

/** Who does what in a regency: `modul-01` section 3.2; Forum Satu Data: the same section, item 5. */
const PARTIES = [
  { name: "Kantormu", role: "Produsen Data", work: "Menghasilkan data sesuai tugasnya, lalu mengirimnya ke Diskominfo bersama metadatanya." },
  { name: "Diskominfo", role: "Walidata", work: "Memeriksa data dari semua kantor, mengembalikan yang belum sesuai, dan menerbitkannya." },
  { name: "BPS", role: "Pembina Data statistik", work: "Menetapkan standarnya, memberi rekomendasi sebelum survei dimulai, dan membimbing kantor lain." },
  { name: "Forum Satu Data", role: "tempat bersepakat", work: "Pembina Data dan Walidata bertemu di sini, dikoordinasikan badan perencanaan daerah. Hasilnya antara lain daftar data untuk tahun depan." },
] as const;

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

/** The eight phases of GSBPM under the four stages of Satu Data: `modul-03` Bab 2, table 1. */
const GSBPM = [
  {
    stage: "Perencanaan",
    color: "#009FE3",
    phases: [
      { name: "Identifikasi Kebutuhan", english: "Specify Needs", work: "Tentukan apa yang mau diketahui, dan cek apakah datanya sudah ada." },
      { name: "Perancangan", english: "Design", work: "Rancang artinya, siapa yang didata, dan caranya. Survei diajukan ke BPS lewat ROMANTIK di sini." },
      { name: "Implementasi Rancangan", english: "Build", work: "Buat formulirnya, lalu coba dulu sebelum dipakai." },
    ],
  },
  {
    stage: "Pengumpulan",
    color: "#36B9A0",
    phases: [{ name: "Pengumpulan", english: "Collect", work: "Latih petugas, lalu kumpulkan datanya." }],
  },
  {
    stage: "Pemeriksaan",
    color: "#FFC857",
    phases: [
      { name: "Proses", english: "Process", work: "Gabungkan isian, perbaiki yang keliru atau kosong, lalu hitung." },
      { name: "Analisis", english: "Analyse", work: "Susun tabelnya, baca artinya, dan pastikan tidak ada orang yang bisa dikenali." },
    ],
  },
  {
    stage: "Penyebarluasan",
    color: "#6758E8",
    phases: [
      { name: "Diseminasi", english: "Disseminate", work: "Cocokkan data dengan metadatanya, lalu terbitkan." },
      { name: "Evaluasi", english: "Evaluate", work: "Kumpulkan masukan, dan catat yang perlu diperbaiki untuk berikutnya." },
    ],
  },
] as const;

/** The six dimensions of quality of BPS: `modul-02` Bab 2. */
const QUALITY = [
  { name: "Relevansi", ask: "Apakah data ini menjawab yang ditanyakan?" },
  { name: "Akurasi", ask: "Apakah angkanya sesuai dengan keadaan sebenarnya?" },
  { name: "Aktualitas dan tepat waktu", ask: "Apakah datanya masih baru, dan sampai sesuai jadwalnya?" },
  { name: "Koherensi dan keterbandingan", ask: "Apakah artinya sama dengan tahun lalu dan dengan kantor lain, sehingga bisa dibandingkan?" },
  { name: "Aksesibilitas", ask: "Apakah data dan metadatanya mudah didapat?" },
  { name: "Interpretabilitas", ask: "Apakah orang lain memahaminya tanpa harus bertanya kepadamu?" },
] as const;

/** Peraturan BPS 3/2022, article 5; meanings after the BPS slides on EPSS (2023), told here for one habit. */
const EPSS_LEVELS = [
  { name: "Rintisan", meaning: "Baru sebagian bidang yang menulis arti datanya." },
  { name: "Terkelola", meaning: "Semua bidang menulisnya, dengan cara masing-masing." },
  { name: "Terdefinisi", meaning: "Semua bidang memakai satu aturan yang sama." },
  { name: "Terpadu dan Terukur", meaning: "Aturan itu direviu secara berkala." },
  { name: "Optimum", meaning: "Hasil reviunya dipakai untuk memperbarui aturannya." },
] as const;

/** Names and signs. The signs of the DDA: `docs/research/bps-answers-2026-12.md`. */
const WORDS = [
  ["DDA", "Daerah Dalam Angka, buku data tahunan yang disusun BPS dari data semua kantor."],
  ["EPSS", "Evaluasi Penyelenggaraan Statistik Sektoral, penilaian BPS terhadap cara kantor mengelola statistiknya."],
  ["GSBPM", "Generic Statistical Business Process Model, urutan kerja umum untuk membuat statistik."],
  ["INDAH", "Indonesia Data Hub, tempat metadata statistik dikumpulkan BPS."],
  ["IPS", "Indeks Pembangunan Statistik, nilai yang dihasilkan EPSS."],
  ["Kompromin", "Kompilasi produk administrasi, yaitu merangkum catatan yang sudah ada menjadi statistik."],
  ["Metadata", "Keterangan tentang data: artinya, cara mendapatnya, dan cara membacanya."],
  ["OPD", "Organisasi Perangkat Daerah, misalnya dinas atau badan."],
  ["ROMANTIK", "Rekomendasi Kegiatan Statistik, tempat BPS memeriksa rancangan survei sebelum dijalankan."],
  ["Satu Data Indonesia", "Aturan supaya data pemerintah punya arti, keterangan, dan kode yang sama, sehingga bisa dipakai bersama."],
  ["Statistik sektoral", "Statistik yang dibuat instansi pemerintah untuk menjalankan tugasnya."],
] as const;

const picture = (name: string) => <Image src={`/illustrations/pustaka/${name}.svg`} alt="" width={56} height={56} />;
const colored = (color: string) => ({ "--mark": color }) as CSSProperties;

export function PustakaPanduan({ monthName, partiesArt }: { readonly monthName: string; readonly partiesArt: ReactNode }) {
  const today = monthName.slice(0, 3);
  return (
    <div className="bd-folds">
      <FoldPanel
        title="Siapa mengerjakan apa"
        about="Kantormu, Diskominfo, dan BPS"
        art={<ClassIllustration position={4} size={56} />}
        style={kelasVars(4)}
      >
        <div className="bd-guide">
          <p className="bd-guide-note">
            Kalau bingung soal data, tanya Diskominfo dulu. Pertanyaan yang belum terjawab diteruskan Diskominfo ke BPS.
          </p>
          <div className="bd-guide-art">{partiesArt}</div>
          <dl>
            {PARTIES.map(({ name, role, work }) => (
              <div key={name}>
                <dt>
                  {name} <span>{role}</span>
                </dt>
                <dd>{work}</dd>
              </div>
            ))}
          </dl>
        </div>
      </FoldPanel>

      <FoldPanel
        title="Kalender nasional Satu Data"
        about="Kapan data disusun, dikumpulkan, dan diterbitkan"
        art={picture("kalender")}
        style={kelasVars(0)}
      >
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
          <dl className="bd-guide-marked">
            {SDI_CALENDAR.map(({ months, work, color }) => (
              <div key={months} style={colored(color)}>
                <dt>{months}</dt>
                <dd>{work}</dd>
              </div>
            ))}
          </dl>
          <p className="bd-muted-sm">
            Templat Daerah Dalam Angka punya waktunya sendiri: datang sekitar pergantian tahun dan selesai akhir Februari.
          </p>
        </div>
      </FoldPanel>

      <FoldPanel
        title="Delapan fase membuat statistik (GSBPM)"
        about="Dari pertanyaan sampai data terbit"
        art={picture("peta-gsbpm")}
        style={kelasVars(8)}
      >
        <div className="bd-guide">
          <p className="bd-guide-note">
            GSBPM singkatan dari <i>Generic Statistical Business Process Model</i>, urutan kerja umum untuk membuat statistik.
            Kantor statistik di banyak negara memakainya. Untukmu, gunanya melihat pekerjaanmu sedang sampai di mana.
          </p>
          {GSBPM.map(({ stage, color, phases }, s) => (
            <section key={stage} className="bd-stage" style={colored(color)}>
              <h3>{stage}</h3>
              <ol start={1 + GSBPM.slice(0, s).reduce((sum, before) => sum + before.phases.length, 0)}>
                {phases.map(({ name, english, work }) => (
                  <li key={name}>
                    <strong>{name}</strong> <i>{english}</i>
                    <p>{work}</p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <p className="bd-muted-sm">
            Merekap catatan yang sudah ada (Kompromin) lebih singkat daripada survei. Misalnya, tidak ada orang yang perlu
            dipilih untuk ditanyai.
          </p>
        </div>
      </FoldPanel>

      <FoldPanel
        title="Enam ukuran data yang baik"
        about="Yang perlu ditanyakan sebelum mengirim data"
        art={<ClassIllustration position={7} size={56} />}
        style={kelasVars(7)}
      >
        <div className="bd-guide">
          <p className="bd-guide-note">
            BPS menilai mutu statistik dari enam sisi. Ajukan enam pertanyaan ini pada datamu sebelum dikirim.
          </p>
          <dl>
            {QUALITY.map(({ name, ask }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{ask}</dd>
              </div>
            ))}
          </dl>
        </div>
      </FoldPanel>

      <FoldPanel
        title="Lima tingkat kematangan (EPSS)"
        about="Cara BPS menilai kantormu"
        art={picture("tingkat-epss")}
        style={kelasVars(8)}
      >
        <div className="bd-guide">
          <p className="bd-guide-note">
            EPSS singkatan dari Evaluasi Penyelenggaraan Statistik Sektoral. Yang dinilai kantornya, bukan orangnya. Hasilnya
            Indeks Pembangunan Statistik (IPS). Contoh di bawah tentang satu kebiasaan: menulis arti data.
          </p>
          <ol className="bd-levels">
            {EPSS_LEVELS.map(({ name, meaning }) => (
              <li key={name}>
                <strong>{name}</strong>
                <p>{meaning}</p>
              </li>
            ))}
          </ol>
        </div>
      </FoldPanel>

      <FoldPanel
        title="Singkatan, istilah, dan tanda"
        about="Kepanjangan dan artinya"
        art={<ClassIllustration position={5} size={56} />}
        style={kelasVars(5)}
      >
        <div className="bd-guide">
          <p className="bd-guide-note">
            Dua tanda di tabel Daerah Dalam Angka: <strong>-</strong> berarti nol, dan <strong>…</strong> berarti datanya tidak
            tersedia. Jangan sampai tertukar.
          </p>
          <dl>
            {WORDS.map(([word, meaning]) => (
              <div key={word}>
                <dt>{word}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </FoldPanel>
    </div>
  );
}
