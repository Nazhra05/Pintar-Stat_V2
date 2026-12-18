import Image from "next/image";
import Link from "next/link";
import { LandingFooter } from "@/components/shell/landing-footer";
import { LandingNavbar } from "@/components/shell/navbar";
import "./landing.css";

const LEARNING_STEPS = [
  {
    pill: "KASUS",
    pillTone: "ps-pill--lime",
    title: "Baca satu kasus OPD",
    desc: "Setiap Langkah dimulai dari satu situasi singkat yang dekat dengan pekerjaanmu di OPD.",
  },
  {
    pill: "COBA",
    pillTone: "ps-pill--yellow",
    title: "Ubah sendiri datanya",
    desc: "Ubah tabel atau angka, lalu lihat statistik di layar langsung bereaksi.",
  },
  {
    pill: "NAMAI",
    pillTone: "ps-pill--sky",
    title: "Kenali istilah resminya",
    desc: "Setelah idenya terasa jelas, baru kamu berkenalan dengan istilah resmi statistik.",
  },
  {
    pill: "SIMPAN",
    pillTone: "ps-pill--magenta",
    title: "Simpan kartu ke Pustaka",
    desc: "Aturan intinya tersimpan sebagai kartu ringkas yang bisa dibuka lagi saat bekerja.",
  },
] as const;

const FAQ_ITEMS = [
  {
    id: "durasi",
    question: "Berapa lama satu Langkah?",
    answer:
      "Setiap Langkah dirancang selesai dalam 2 sampai 4 menit, jadi mudah dikerjakan di sela tugas harian.",
  },
  {
    id: "nilai",
    question: "Apakah ada nilai atau ujian?",
    answer:
      "Tidak. Kamu boleh mengulang Langkah kapan saja tanpa nilai dan tanpa batas percobaan.",
  },
  {
    id: "pustaka",
    question: "Apa itu Pustaka?",
    answer:
      "Pustaka menyimpan kartu ringkas dari setiap Langkah yang sudah kamu selesaikan, supaya mudah dibuka lagi saat bekerja.",
  },
  {
    id: "tersedia",
    question: "Apakah semua Kelas sudah tersedia?",
    answer:
      "Belum. Saat ini baru sebagian Langkah di kelas pertama, Datamu Sudah Statistik, yang tersedia, dan kelas lainnya akan menyusul.",
  },
] as const;

export function LandingPage() {
  return (
    <div className="screen ps-landing-screen">
      <LandingNavbar />

      <main className="ps-landing-main">
        <section className="ps-landing-container" aria-label="Pengenalan PINTAR-STAT">
          <div className="ps-landing-hero-stage">
            <div className="ps-hero-copy">
              <div className="ps-hero-meta">
                <span className="ps-pill ps-pill--lime">BPS Kabupaten Solok Selatan</span>
              </div>

              <h1 className="ps-hero-h1">BELAJAR DATA DARI PEKERJAANMU SENDIRI</h1>

              <p className="ps-hero-subtitle">
                Langkah singkat berisi kasus dari OPD, tabel yang bisa kamu ubah, dan statistik yang
                bereaksi saat itu juga. Cocok untuk dikerjakan di sela tugas harian.
              </p>

              <div className="ps-hero-cta-row">
                <Link className="ps-btn" href="/beranda">
                  <span>Mulai Belajar</span>
                  <span className="ps-btn-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
                <a className="ps-btn ps-btn--secondary" href="#cara-kerja">
                  Lihat Cara Kerja
                </a>
              </div>

              <ul className="ps-hero-trust-strip" aria-label="Keunggulan utama aplikasi">
                <li className="ps-hero-trust-chip">
                  <span className="ps-hero-trust-dot ps-hero-trust-dot--lime" aria-hidden="true" />
                  <span>Ulang tanpa nilai</span>
                </li>
                <li className="ps-hero-trust-chip">
                  <span
                    className="ps-hero-trust-dot ps-hero-trust-dot--yellow"
                    aria-hidden="true"
                  />
                  <span>2-4 menit per Langkah</span>
                </li>
                <li className="ps-hero-trust-chip">
                  <span className="ps-hero-trust-dot ps-hero-trust-dot--sky" aria-hidden="true" />
                  <span>Kartu di Pustaka</span>
                </li>
              </ul>
            </div>

            <div className="ps-hero-visual">
              <div className="ps-hero-pod">
                <Image
                  src="/karakter/pandu-sambut.webp"
                  alt="Pandu, pemandu belajar statistik sektoral BPS Kabupaten Solok Selatan"
                  width={340}
                  height={425}
                  priority
                  unoptimized
                  className="ps-hero-pod-img"
                />
              </div>

              <div className="ps-hero-float-row">
                <div className="ps-hero-float-card">
                  <span
                    className="ps-hero-float-badge ps-hero-float-badge--lime"
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <span>Statistik bereaksi saat kamu mencoba</span>
                </div>
                <div className="ps-hero-float-card">
                  <span
                    className="ps-hero-float-badge ps-hero-float-badge--yellow"
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <span>Kartu ringkas tersimpan di Pustaka</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="ps-landing-container" aria-labelledby="cara-kerja-title">
          <div className="ps-stage ps-steps-stage">
            <div className="ps-steps-left">
              <span className="ps-pill ps-pill--sky">CARA KERJA</span>
              <h2 id="cara-kerja-title" className="ps-section-h2">
                SATU LANGKAH, EMPAT BAGIAN
              </h2>
              <p className="ps-section-intro">
                Tanpa teori panjang. Kamu belajar satu ide per Langkah, dari kasus yang dekat dengan
                pekerjaanmu.
              </p>
              <Link className="ps-btn" href="/beranda">
                <span>Mulai Belajar</span>
                <span className="ps-btn-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </div>

            <div className="ps-steps-grid">
              {LEARNING_STEPS.map((step) => (
                <article key={step.pill} className="ps-step-card">
                  <div className="ps-step-card-head">
                    <span className={`ps-pill ${step.pillTone}`}>{step.pill}</span>
                  </div>
                  <h3 className="ps-step-card-title">{step.title}</h3>
                  <p className="ps-step-card-desc">{step.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="tanya-jawab"
          className="ps-landing-container"
          aria-labelledby="tanya-jawab-title"
        >
          <div className="ps-section-head ps-section-head--center">
            <span className="ps-pill ps-pill--magenta">TANYA JAWAB</span>
            <h2 id="tanya-jawab-title" className="ps-section-h2">
              PERTANYAAN UMUM
            </h2>
          </div>

          <div className="ps-faq-wrap">
            <dl className="ps-faq-list">
              {FAQ_ITEMS.map((item) => (
                <div key={item.id} className="ps-faq-item">
                  <dt className="ps-faq-question">{item.question}</dt>
                  <dd className="ps-faq-answer">{item.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="ps-landing-container" aria-labelledby="final-cta-title">
          <div className="ps-final-cta">
            <div className="ps-final-cta-copy">
              <h2 id="final-cta-title" className="ps-final-cta-title">
                SIAP MENCOBA SATU LANGKAH?
              </h2>
              <p className="ps-final-cta-desc">
                Cukup 2 sampai 4 menit. Kartu yang kamu dapat tersimpan di Pustaka.
              </p>
            </div>

            <div className="ps-final-cta-actions">
              <Link className="ps-btn" href="/beranda">
                <span>Mulai Belajar</span>
                <span className="ps-btn-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
