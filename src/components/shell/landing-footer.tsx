import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

function LinkIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

// Same layout as the footer of bps1310.cloud: identity, contact, information, then the copyright line.
export function LandingFooter() {
  return (
    <footer className="ps-footer">
      <div className="ps-footer-inner">
        <div className="ps-footer-columns">
          <div>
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
            <ul className="ps-footer-list">
              <li>
                <a
                  className="ps-footer-link"
                  href="https://solokselatankab.bps.go.id/id"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <LinkIcon>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
                  </LinkIcon>
                  Website BPS Solok Selatan
                </a>
              </li>
              <li>
                <a
                  className="ps-footer-link"
                  href="https://www.instagram.com/bpssolsel"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <LinkIcon>
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <path d="M17.2 6.8h.01" />
                  </LinkIcon>
                  Instagram BPS Solok Selatan
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="ps-footer-heading">Kontak &amp; Bantuan</h2>
            <ul className="ps-footer-list">
              <li>
                <a
                  className="ps-footer-link"
                  href="https://wa.me/6282180001310"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <LinkIcon>
                    <path d="M3.5 20.5 4.8 16.3A8.5 8.5 0 1 1 8 19.4Z" />
                    <path d="M9.2 8.6c0 3.3 2.9 6.2 6.2 6.2l.6-1.7-1.9-1-.9.9a5.5 5.5 0 0 1-2.2-2.2l.9-.9-1-1.9Z" />
                  </LinkIcon>
                  WhatsApp BPS Solok Selatan
                </a>
              </li>
              <li>
                <a className="ps-footer-link" href="mailto:bps13100@gmail.com">
                  <LinkIcon>
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="m4 7.5 8 5.5 8-5.5" />
                  </LinkIcon>
                  Email BPS Solok Selatan
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="ps-footer-heading">Informasi</h2>
            <ul className="ps-footer-list">
              <li>
                <Link className="ps-footer-link" href="/privasi">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <a className="ps-footer-link" href="#tanya-jawab">
                  Tanya Jawab
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="ps-footer-copyright">
          © 2026 BPS Kabupaten Solok Selatan. Hak Cipta Dilindungi.
        </p>
      </div>
    </footer>
  );
}
