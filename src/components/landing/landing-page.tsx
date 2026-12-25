import Image from "next/image";
import Link from "next/link";
import { LandingFooter } from "@/components/shell/landing-footer";
import { LandingNavbar } from "@/components/shell/navbar";
import "./landing.css";

const WHY_CARDS = [
  {
    id: "interaktif",
    tone: "sky",
    title: "Belajar Interaktif",
    desc: "Materi dikemas dalam aktivitas seru dari kasus OPD yang langsung bereaksi.",
  },
  {
    id: "tantangan",
    tone: "amber",
    title: "Tanpa Nilai & Ujian",
    desc: "Satu Langkah cukup 2 sampai 4 menit, bebas diulang kapan saja tanpa tekanan.",
  },
  {
    id: "progres",
    tone: "emerald",
    title: "Pantau Progres",
    desc: "Lihat perkembangan belajarmu dan simpan kartu aturan inti di Pustaka.",
  },
] as const;

const START_STEPS = [
  {
    number: "1",
    image: "/illustrations/landing-step-1.jpg",
    alt: "Ilustrasi laptop membuka aplikasi Pintar-Stat",
    title: "Masuk ke Pintar-Stat",
    desc: "Akses platform dengan mudah melalui browser kantor atau ponselmu.",
  },
  {
    number: "2",
    image: "/illustrations/landing-step-2.jpg",
    alt: "Ilustrasi kartu materi interaktif dengan tombol putar",
    title: "Pelajari Materi",
    desc: "Ikuti Langkah interaktif dari kasus nyata yang dekat dengan tugasmu.",
  },
  {
    number: "3",
    image: "/illustrations/landing-step-3.jpg",
    alt: "Ilustrasi piala emas pencapaian belajar",
    title: "Simpan ke Pustaka",
    desc: "Kumpulkan kartu ringkas aturan inti untuk dibuka lagi saat bekerja.",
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
      "Ya. Mulai dari Kenal Data, lalu pilih sendiri mau lanjut ke Olah dan Sajikan Data atau Kerjaku sebagai Agen.",
  },
] as const;

function WhyIcon({ id }: { id: (typeof WHY_CARDS)[number]["id"] }) {
  if (id === "interaktif") {
    return (
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M10.5 9.5h11a7.5 7.5 0 0 1 7.1 9.9l-.6 1.8a3.8 3.8 0 0 1-6.2 1.5l-2.3-2.2a2.5 2.5 0 0 0-1.7-.7h-3.6a2.5 2.5 0 0 0-1.7.7l-2.3 2.2A3.8 3.8 0 0 1 4 21.2l-.6-1.8a7.5 7.5 0 0 1 7.1-9.9Z"
          fill="#0073A8"
        />
        <path d="M11 13.5v5M8.5 16h5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="20.5" cy="14.5" r="1.6" fill="#FFFFFF" />
        <circle cx="23.5" cy="17.2" r="1.6" fill="#BAE6FD" />
      </svg>
    );
  }
  if (id === "tantangan") {
    return (
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M9.5 6.5h13v6.5a6.5 6.5 0 0 1-13 0V6.5Z"
          fill="#F59E0B"
        />
        <path d="M12.5 9v4.5c0 1.9 1 3.4 2.4 4.2" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
        <path
          d="M9.5 8.5H6a3.5 3.5 0 0 0 3.5 6M22.5 8.5H26a3.5 3.5 0 0 1-3.5 6"
          stroke="#D97706"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <rect x="14" y="19" width="4" height="4.5" fill="#D97706" />
        <rect x="10.5" y="23" width="11" height="3.2" rx="1.6" fill="#B45309" />
      </svg>
    );
  }
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="5.5" y="17.5" width="5.2" height="8.5" rx="2.2" fill="#34D399" />
      <rect x="13.4" y="12" width="5.2" height="14" rx="2.2" fill="#10B981" />
      <rect x="21.3" y="6" width="5.2" height="20" rx="2.2" fill="#047857" />
    </svg>
  );
}

export function LandingPage() {
  return (
    <div id="beranda" className="screen ps-landing-screen">
      <LandingNavbar />

      <main className="ps-landing-main">
        {/* Section 1: Full-Bleed Balanced Hero Band */}
        <section className="ps-hero-band" aria-label="Pengenalan PINTAR-STAT">
          {/* Right-anchored hero illustration spanning top-to-bottom behind right half */}
          <div className="ps-hero-art-layer">
            <Image
              src="/illustrations/landing-hero-pandu.jpg"
              alt="Pandu, pemandu belajar statistik sektoral BPS Kabupaten Solok Selatan bersama grafik dan kantor BPS"
              width={1152}
              height={864}
              priority
              unoptimized
              className="ps-hero-art-img"
            />
          </div>

          <div className="ps-landing-container ps-hero-grid">
            <div className="ps-hero-copy">
              <div className="ps-hero-title-wrap">
                <h1 className="ps-hero-h1">
                  <span className="ps-hero-line1">
                    Belajar Statistik
                    <svg className="ps-hero-burst" viewBox="0 0 38 38" fill="none" aria-hidden="true">
                      <path d="M9 28 5 13M20 22l5-15M27 29l9-5" stroke="#009FE3" strokeWidth="3.4" strokeLinecap="round" />
                    </svg>
                  </span>
                  <br />
                  Jadi Lebih Seru!
                </h1>
              </div>

              <p className="ps-hero-subtitle">
                Jelajahi dunia data dari pekerjaan OPD, kuasai konsep statistik, dan selesaikan
                Langkah interaktif bersama PINTAR-STAT.
              </p>

              <div className="ps-hero-cta-row">
                <Link className="ps-btn ps-btn--flat-pill" href="/beranda">
                  <span>Mulai Sekarang</span>
                  <span className="ps-btn-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
                <a className="ps-hero-more" href="#kenapa">
                  <span>Pelajari Lebih Lanjut</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="m6 9 6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Foreground wave layer: 100% opaque so Pandu's lower vest never ghosts through */}
          <svg className="ps-hero-fg-wave" viewBox="0 0 1440 130" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M0 106C280 116 560 80 860 54C1090 34 1290 28 1440 42V130H0V106Z"
              fill="#D5EEFD"
            />
            <path
              d="M0 84C320 120 650 116 990 94C1200 80 1340 78 1440 86V130H0V84Z"
              fill="#FFFFFF"
            />
          </svg>
        </section>

        {/* Section 2: Kenapa Pintar-Stat? (3 Soft Pastel Rounded Cards) */}
        <section id="kenapa" className="ps-landing-section" aria-labelledby="kenapa-title">
          <div className="ps-landing-container">
            <div className="ps-section-head ps-section-head--center">
              <h2 id="kenapa-title" className="ps-section-h2">
                Kenapa Pintar-Stat?
              </h2>
              <p className="ps-section-intro">
                Karena belajar statistik bisa lebih mudah dan menyenangkan!
              </p>
            </div>

            <div className="ps-why-grid">
              {WHY_CARDS.map((card) => (
                <article key={card.id} className={`ps-step-card ps-why-card ps-why-card--${card.tone}`}>
                  <span className="ps-why-icon">
                    <WhyIcon id={card.id} />
                  </span>
                  <div className="ps-why-copy">
                    <h3 className="ps-why-title">{card.title}</h3>
                    <p className="ps-why-desc">{card.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Cara Mulai (Borderless Studio Spot Illustrations on Pure White) */}
        <section id="cara-kerja" className="ps-landing-section ps-landing-section--tight" aria-labelledby="cara-kerja-title">
          <div className="ps-landing-container">
            <div className="ps-section-head ps-section-head--center">
              <h2 id="cara-kerja-title" className="ps-section-h2">
                Cara Mulai
              </h2>
              <p className="ps-section-intro">Hanya dalam beberapa langkah!</p>
            </div>

            <div className="ps-start-flow">
              {START_STEPS.map((step, index) => (
                <div key={step.number} className="ps-start-item">
                  <div className="ps-start-col">
                    <span className="ps-start-badge" aria-hidden="true">
                      {step.number}
                    </span>
                    <div className="ps-start-art">
                      <Image
                        src={step.image}
                        alt={step.alt}
                        width={1152}
                        height={864}
                        unoptimized
                        className="ps-step-illus-img"
                      />
                    </div>
                    <h3 className="ps-start-title">{step.title}</h3>
                    <p className="ps-start-desc">{step.desc}</p>
                  </div>
                  {index < START_STEPS.length - 1 ? (
                    <span className="ps-start-arrow" aria-hidden="true">
                      →
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Compact Minimal Hairline FAQ (#tanya-jawab) */}
        <section id="tanya-jawab" className="ps-landing-section ps-landing-section--faq" aria-labelledby="tanya-jawab-title">
          <div className="ps-landing-container ps-faq-wrap">
            <h2 id="tanya-jawab-title" className="ps-faq-heading">
              Pertanyaan Umum
            </h2>
            <div className="ps-faq-list">
              {FAQ_ITEMS.map((item) => (
                <details key={item.id} className="ps-faq-item">
                  <summary className="ps-faq-question">{item.question}</summary>
                  <p className="ps-faq-answer">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: Full-Bleed Vivid Sky Azure Gradient Banner CTA */}
        <section className="ps-landing-section ps-landing-section--cta" aria-labelledby="final-cta-title">
          <div className="ps-landing-container">
            <div className="ps-final-cta">
              <Image
                src="/illustrations/landing-cta-art.jpg"
                alt=""
                aria-hidden="true"
                width={753}
                height={575}
                unoptimized
                className="ps-final-cta-art-img"
              />

              <div className="ps-final-cta-copy">
                <h2 id="final-cta-title" className="ps-final-cta-title">
                  Siap mengolah data lebih mantap?
                </h2>
                <p className="ps-final-cta-desc">
                  Mulai perjalanan belajarmu bersama PINTAR-STAT sekarang juga!
                </p>
                <Link className="ps-cta-white-btn" href="/beranda">
                  <span>Mulai Sekarang</span>
                  <span className="ps-btn-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
