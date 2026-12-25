"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { EditorialIllustration } from "@/components/icons/class-illustration";
import { StepIcon } from "@/components/icons/step-icons";
import { useDataku } from "@/domain/learning/dataku-store";
import { getKelasTheme, kelasHref, type StepKey } from "@/domain/learning/kelas-meta";
import { langkahHref } from "@/domain/learning/langkah-catalog";
import { DetailSheet } from "./detail-sheet";
import "./beranda.css";

export interface PustakaCardItem {
  readonly kelas: number;
  readonly kelasName: string;
  readonly langkah: number;
  readonly stepKey: StepKey | null;
  readonly title: string;
  readonly rule: string;
  readonly learned: string;
}

export interface PustakaViewProps {
  readonly cards: readonly PustakaCardItem[];
  readonly totalSteps: number;
  readonly nextStep: {
    readonly kelas: number;
    readonly langkah: number;
    readonly name: string;
    readonly stepKey: StepKey | null;
  } | null;
}

type PustakaTab = "kartu" | "dataku";

/** The national stages of Satu Data in a year: `modul-01` section 5.1.3. BPS: not by itself the schedule of a kabupaten. */
const SDI_CALENDAR = [
  { months: "Oktober sampai Januari", work: "Menyusun Daftar Data dan menyerahkannya ke Diskominfo, paling lambat minggu pertama Januari." },
  { months: "Februari sampai Juni", work: "Mengumpulkan data dan menyerahkannya ke Diskominfo bersama metadatanya." },
  { months: "Juni sampai Juli", work: "Diskominfo memeriksa datanya. Yang belum sesuai dikembalikan." },
  { months: "Juni sampai Oktober", work: "Diskominfo menerbitkan data yang sudah sesuai." },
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

function themeVars(position: number): CSSProperties {
  const t = getKelasTheme(position);
  return {
    "--kelas-accent": t.accent,
    "--kelas-deep": t.deep,
    "--kelas-soft": t.soft,
    "--kelas-border": t.border,
  } as CSSProperties;
}

function RuleCard({
  card,
  onSelect,
}: {
  readonly card: PustakaCardItem;
  readonly onSelect: (card: PustakaCardItem) => void;
}) {
  return (
    <button
      type="button"
      style={themeVars(card.kelas)}
      className="bd-lib-card"
      onClick={() => onSelect(card)}
    >
      <span className="bd-lib-art" aria-hidden="true">
        <StepIcon stepKey={card.stepKey} size={80} className="bd-step-lib-svg" />
      </span>
      <span className="bd-lib-body">
        <span className="bd-lib-title">{card.title}</span>
        <span className="bd-lib-excerpt">{card.rule}</span>
      </span>
    </button>
  );
}

export function PustakaView({ cards, totalSteps, nextStep }: PustakaViewProps) {
  const [tab, setTab] = useState<PustakaTab>("kartu");
  const [query, setQuery] = useState("");
  const [selectedKelas, setSelectedKelas] = useState<number | "all">("all");
  const [activeCard, setActiveCard] = useState<PustakaCardItem | null>(null);
  const [dataku] = useDataku();

  const hasMetadata = Object.values(dataku.metadataVariabel).some(
    (value) => value.trim().length > 0,
  );
  const metadataSummary = [
    dataku.metadataVariabel.namaVariabel.trim(),
    dataku.metadataVariabel.referensiWaktu.trim(),
    dataku.metadataVariabel.tipeData.trim(),
    dataku.metadataVariabel.aturanValidasi.trim(),
    dataku.metadataVariabel.aksesUmum
      ? `Akses Umum: ${dataku.metadataVariabel.aksesUmum}`
      : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const qualityChecks = [
    ["perbandingan dengan tahun lalu", dataku.qualityCheck.akurasiChecked],
    ["kecamatan yang belum masuk", dataku.qualityCheck.kelengkapanChecked],
    ["kolom nama dan NIK", dataku.qualityCheck.kerahasiaanChecked],
    ["format berkas", dataku.qualityCheck.formatTerbukaChecked],
  ] as const;
  const passedChecks = qualityChecks.filter(([, passed]) => passed).map(([name]) => name);
  const openChecks = qualityChecks.filter(([, passed]) => !passed).map(([name]) => name);
  const hasQualityCheck = passedChecks.length > 0;

  const hasDataku =
    dataku.daftarDataFilled ||
    Object.values(dataku.standarData).some((value) => value.trim().length > 0) ||
    hasMetadata ||
    hasQualityCheck;

  const showFilters = cards.length > 8;

  const kelasFilters = useMemo(() => {
    const map = new Map<number, string>();
    for (const card of cards) {
      if (!map.has(card.kelas)) map.set(card.kelas, card.kelasName);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [cards]);

  const filteredCards = useMemo(() => {
    if (!showFilters) return cards;
    const q = query.trim().toLowerCase();
    return cards.filter((card) => {
      if (selectedKelas !== "all" && card.kelas !== selectedKelas) return false;
      if (!q) return true;
      return (
        card.title.toLowerCase().includes(q) ||
        card.rule.toLowerCase().includes(q) ||
        card.kelasName.toLowerCase().includes(q)
      );
    });
  }, [cards, query, selectedKelas, showFilters]);

  const groupedByKelas = useMemo(() => {
    const map = new Map<number, { kelasName: string; items: PustakaCardItem[] }>();
    for (const card of filteredCards) {
      const existing = map.get(card.kelas);
      if (existing) {
        existing.items.push(card);
      } else {
        map.set(card.kelas, { kelasName: card.kelasName, items: [card] });
      }
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [filteredCards]);

  const isGroupedMode = selectedKelas === "all" && query.trim().length === 0;

  return (
    <div className="bd-stack-xl">
      <header className="bd-lib-header">
        <div>
          <h1 className="bd-h1">Pustaka</h1>
          <p className="bd-cat-sub">
            {cards.length}/{totalSteps} aturan statistik tersimpan sebagai pegangan kerja harian.
          </p>
        </div>

        <div className="bd-pill-tabs" role="tablist" aria-label="Kategori Pustaka">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "kartu"}
            className={`bd-pill-tab ${tab === "kartu" ? "bd-pill-tab--active" : ""}`}
            onClick={() => setTab("kartu")}
          >
            Aturan Statistik
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "dataku"}
            className={`bd-pill-tab ${tab === "dataku" ? "bd-pill-tab--active" : ""}`}
            onClick={() => setTab("dataku")}
          >
            Dataku OPD
          </button>
        </div>
      </header>

      {tab === "kartu" ? (
        <>
          {cards.length === 0 ? (
            <section className="bd-empty-open">
              <StepIcon stepKey={nextStep?.stepKey ?? "0.1"} size={120} />
              <h2 className="bd-section-title">Belum ada ringkasan aturan</h2>
              <Link
                className="bd-btn"
                href={nextStep ? langkahHref(nextStep.kelas, nextStep.langkah) : "/belajar"}
              >
                {nextStep ? `Mulai: ${nextStep.name}` : "Buka Belajar"}
              </Link>
            </section>
          ) : (
            <div className="bd-stack-lg">
              {showFilters ? (
                <div className="bd-filter-bar">
                  <label className="bd-search-wrap">
                    <span className="bd-sr">Cari aturan Pustaka</span>
                    <input
                      type="search"
                      className="bd-search-input"
                      placeholder="Cari judul atau aturan..."
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                  </label>

                  <div className="bd-filter-pills" role="group" aria-label="Filter Kelas">
                    <button
                      type="button"
                      className={`bd-filter-pill ${selectedKelas === "all" ? "bd-filter-pill--active" : ""}`}
                      aria-pressed={selectedKelas === "all"}
                      onClick={() => setSelectedKelas("all")}
                    >
                      Semua
                    </button>
                    {kelasFilters.map(([kelasPos, kelasName]) => {
                      const active = selectedKelas === kelasPos;
                      return (
                        <button
                          key={kelasPos}
                          type="button"
                          style={themeVars(kelasPos)}
                          className={`bd-filter-pill bd-filter-pill--themed ${active ? "bd-filter-pill--themed-active" : ""}`}
                          aria-pressed={active}
                          onClick={() => setSelectedKelas(kelasPos)}
                        >
                          <span className="bd-filter-dot" aria-hidden="true" />
                          {kelasName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {filteredCards.length === 0 ? (
                <section className="bd-empty-inline">
                  <p className="bd-muted-sm">Tidak ada aturan yang cocok.</p>
                  <button
                    type="button"
                    className="bd-quiet-link bd-quiet-btn"
                    onClick={() => {
                      setQuery("");
                      setSelectedKelas("all");
                    }}
                  >
                    Reset filter
                  </button>
                </section>
              ) : isGroupedMode ? (
                <div className="bd-stack-xl">
                  {groupedByKelas.map(([kelasPos, group]) => (
                    <section key={kelasPos} className="bd-section" style={themeVars(kelasPos)}>
                      <div className="bd-lib-group-head">
                        <span className="bd-lib-group-dot" aria-hidden="true" />
                        <h2 className="bd-section-title">{group.kelasName}</h2>
                        <span className="bd-plain-count">{group.items.length} aturan</span>
                      </div>

                      <div className="bd-lib-grid">
                        {group.items.map((card) => (
                          <RuleCard
                            key={`${card.kelas}.${card.langkah}`}
                            card={card}
                            onSelect={setActiveCard}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="bd-lib-grid">
                  {filteredCards.map((card) => (
                    <RuleCard
                      key={`${card.kelas}.${card.langkah}`}
                      card={card}
                      onSelect={setActiveCard}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          <section className="bd-section" style={themeVars(4)} aria-labelledby="kalender-title">
            <div className="bd-lib-group-head">
              <Image src="/illustrations/pustaka/kalender.svg" alt="" width={48} height={48} />
              <h2 id="kalender-title" className="bd-section-title">Kalender nasional Satu Data</h2>
            </div>
            <p className="bd-muted-sm">
              Ini pedoman nasional, bukan jadwal wajib di kabupaten. Untuk tanggal di Solok Selatan, tanya
              Diskominfo.
            </p>
            <dl className="bd-spec-grid">
              {SDI_CALENDAR.map((stage) => (
                <div key={stage.months} className="bd-spec-card">
                  <dt>{stage.months}</dt>
                  <dd>{stage.work}</dd>
                </div>
              ))}
            </dl>
            <p className="bd-muted-sm">
              Templat Daerah Dalam Angka punya waktunya sendiri: datang sekitar pergantian tahun dan
              selesai akhir Februari.
            </p>
          </section>
          <section className="bd-section" style={themeVars(8)} aria-labelledby="gsbpm-title">
            <div className="bd-lib-group-head">
              <Image src="/illustrations/pustaka/peta-gsbpm.svg" alt="" width={48} height={48} />
              <h2 id="gsbpm-title" className="bd-section-title">Delapan fase proses statistik (GSBPM)</h2>
            </div>
            <dl className="bd-spec-grid">
              {GSBPM_PHASES.map(({ stage, phases, work }) => (
                <div key={stage} className="bd-spec-card">
                  <dt>{stage}</dt>
                  <dd>{phases}</dd>
                  <dd className="bd-muted-sm">{work}</dd>
                </div>
              ))}
            </dl>
            <p className="bd-muted-sm">
              GSBPM adalah peta kerja statistik yang dipakai banyak negara. Judul tiap kotak adalah tahap
              Satu Data Indonesia, isinya fase GSBPM di tahap itu.
            </p>
          </section>
          <section className="bd-section" style={themeVars(8)} aria-labelledby="epss-title">
            <div className="bd-lib-group-head">
              <Image src="/illustrations/pustaka/tingkat-epss.svg" alt="" width={48} height={48} />
              <h2 id="epss-title" className="bd-section-title">Lima tingkat kematangan (EPSS)</h2>
            </div>
            <dl className="bd-spec-grid">
              {EPSS_LEVELS.map(({ name, meaning }) => (
                <div key={name} className="bd-spec-card">
                  <dt>{name}</dt>
                  <dd>{meaning}</dd>
                </div>
              ))}
            </dl>
            <p className="bd-muted-sm">
              EPSS (Evaluasi Penyelenggaraan Statistik Sektoral) dilakukan BPS dan menilai kantornya, bukan
              orangnya.
            </p>
          </section>
        </>
      ) : (
        <section className="bd-dataku-section" aria-label="Dataku OPD">
          {hasDataku ? (
            <>
              <div className="bd-dataku-hero">
                <EditorialIllustration
                  name="pustaka-dataku"
                  size={128}
                  className="bd-dataku-hero-img"
                />
                <div className="bd-dataku-hero-copy">
                  <span className="bd-dataku-kicker">Cetak Biru Data OPD</span>
                  <h2 className="bd-dataku-title">{dataku.name}</h2>
                  <p className="bd-muted-sm">
                    {dataku.producer}
                    {dataku.schedule ? ` · ${dataku.schedule}` : ""}
                  </p>
                </div>
              </div>

              <dl className="bd-spec-grid">
                {dataku.standarData.konsep ? (
                  <div className="bd-spec-card">
                    <span className="bd-spec-num">01</span>
                    <dt>Konsep</dt>
                    <dd>{dataku.standarData.konsep}</dd>
                  </div>
                ) : null}
                {dataku.standarData.definisi ? (
                  <div className="bd-spec-card">
                    <span className="bd-spec-num">02</span>
                    <dt>Definisi</dt>
                    <dd>{dataku.standarData.definisi}</dd>
                  </div>
                ) : null}
                {dataku.standarData.klasifikasi ? (
                  <div className="bd-spec-card">
                    <span className="bd-spec-num">03</span>
                    <dt>Klasifikasi</dt>
                    <dd>{dataku.standarData.klasifikasi}</dd>
                  </div>
                ) : null}
                {dataku.standarData.ukuran || dataku.standarData.satuan ? (
                  <div className="bd-spec-card">
                    <span className="bd-spec-num">04</span>
                    <dt>Ukuran &amp; Satuan</dt>
                    <dd>{[dataku.standarData.ukuran, dataku.standarData.satuan].filter(Boolean).join(", ")}</dd>
                  </div>
                ) : null}
                {hasMetadata ? (
                  <div className="bd-spec-card">
                    <span className="bd-spec-num">05</span>
                    <dt>Metadata Variabel</dt>
                    <dd>{metadataSummary}</dd>
                  </div>
                ) : null}
                <div className="bd-spec-card">
                  <span className="bd-spec-num">06</span>
                  <dt>Cek Kualitas Pra-Kirim</dt>
                  <dd>
                    {hasQualityCheck
                      ? `Menurut pemeriksaanmu, sudah lolos: ${passedChecks.join(", ")}. `
                      : "Belum ada pemeriksaan yang kamu nyatakan lolos. "}
                    {openChecks.length > 0
                      ? `Masih terbuka: ${openChecks.join(", ")}.`
                      : "Tidak ada yang masih terbuka."}
                  </dd>
                </div>
              </dl>

              <div className="ds-inline-links">
                <Link className="bd-btn bd-btn--secondary" href={kelasHref(4)}>
                  Ubah Daftar Data →
                </Link>
                <Link className="bd-btn bd-btn--secondary" href={kelasHref(5)}>
                  Perbarui Standar Data →
                </Link>
                <Link className="bd-btn bd-btn--secondary" href={kelasHref(6)}>
                  Perbarui Metadata →
                </Link>
                <Link className="bd-btn bd-btn--secondary" href={kelasHref(7)}>
                  Cek Kualitas →
                </Link>
              </div>
            </>
          ) : (
            <div className="bd-empty-open">
              <EditorialIllustration name="pustaka-dataku" size={144} />
              <h2 className="bd-section-title">Belum ada Dataku tersimpan</h2>
              <p className="bd-muted-sm">
                Pilih dataset OPD-mu di Kelas 4 agar Daftar Data dan Standar Data muncul di sini.
              </p>
              <Link className="bd-btn" href={kelasHref(4)}>
                Buka Kelas 4 →
              </Link>
            </div>
          )}
        </section>
      )}

      <DetailSheet
        open={activeCard !== null}
        onClose={() => setActiveCard(null)}
        eyebrow={activeCard?.kelasName}
        title={activeCard?.title ?? ""}
        icon={activeCard ? <StepIcon stepKey={activeCard.stepKey} size={120} /> : null}
        footer={
          activeCard ? (
            <Link
              className="bd-btn ds-footer-cta"
              href={langkahHref(activeCard.kelas, activeCard.langkah)}
            >
              Buka lagi Langkah ini
            </Link>
          ) : null
        }
      >
        {activeCard ? (
          <>
            <p className="ds-rule-box">{activeCard.rule}</p>
            <p className="ds-note">Kamu baru belajar: {activeCard.learned}</p>
          </>
        ) : null}
      </DetailSheet>
    </div>
  );
}
