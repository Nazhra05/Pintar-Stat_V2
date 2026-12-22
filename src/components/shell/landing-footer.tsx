import Image from "next/image";

const FOOTER_LINKS = [
  { label: "Tentang", href: "#" },
  { label: "Bantuan", href: "#" },
  { label: "Kebijakan Privasi", href: "#" },
  { label: "Kontak", href: "#" },
] as const;

// Mode A: Clean institutional footer matching the reference layout.
// Placeholder links stay "#" until dedicated pages exist.
export function LandingFooter() {
  return (
    <footer className="ps-footer" aria-label="Informasi dan navigasi bawah">
      <div className="ps-footer-inner">
        <div className="ps-footer-brand">
          <Image
            src="/brand/logo-bps.png"
            alt="Logo BPS Kabupaten Solok Selatan"
            width={36}
            height={36}
            unoptimized
          />
          <div className="ps-footer-brand-copy">
            <span className="ps-footer-org">Badan Pusat Statistik</span>
            <span className="ps-footer-sub">Kabupaten Solok Selatan</span>
          </div>
        </div>

        <nav className="ps-footer-nav" aria-label="Tautan bawah">
          {FOOTER_LINKS.map((item) => (
            <a key={item.label} className="ps-footer-link" href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ps-footer-icons" aria-label="Kanal informasi">
          <a className="ps-footer-icon-btn" href="#" aria-label="YouTube" title="YouTube">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="currentColor" opacity="0.18" />
              <path d="M10 9v6l5.5-3L10 9Z" fill="currentColor" />
            </svg>
          </a>
          <a className="ps-footer-icon-btn" href="#" aria-label="Instagram" title="Instagram">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
              <circle cx="16.8" cy="7.2" r="1.1" fill="currentColor" />
            </svg>
          </a>
          <a className="ps-footer-icon-btn" href="#" aria-label="Situs Web" title="Situs Web">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
              <ellipse cx="12" cy="12" rx="3.5" ry="8" stroke="currentColor" strokeWidth="1.8" />
              <path d="M4.5 12h15" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
