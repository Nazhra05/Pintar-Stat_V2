"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { NAV_ITEMS, type NavKey } from "./nav-items";
import { RoleSwitch } from "./role-switch";

export function isNavHrefActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function subscribeOnlineStatus(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getIsOfflineSnapshot(): boolean {
  return typeof navigator !== "undefined" ? !navigator.onLine : false;
}

function getIsOfflineServerSnapshot(): boolean {
  return false;
}

export function RailIcon({
  kind,
  active = false,
  size = 21,
}: {
  kind: NavKey;
  active?: boolean;
  size?: number;
}) {
  if (kind === "beranda") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 10.6 12 4l8 6.6V19a1.8 1.8 0 0 1-1.8 1.8h-3.7v-5.2a2.5 2.5 0 0 0-5 0v5.2H5.8A1.8 1.8 0 0 1 4 19v-8.4Z"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "belajar") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4.5 6.4c0-.9.7-1.6 1.6-1.6h3.2c1.5 0 2.7 1 2.7 2.4v11.6c0-1.1-1.1-1.9-2.4-1.9H6.1c-.9 0-1.6-.7-1.6-1.6V6.4Zm15 0c0-.9-.7-1.6-1.6-1.6h-3.2c-1.5 0-2.7 1-2.7 2.4v11.6c0-1.1 1.1-1.9 2.4-1.9h3.5c.9 0 1.6-.7 1.6-1.6V6.4Z"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "pustaka") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M7 3.8h10a1.4 1.4 0 0 1 1.4 1.4v15l-6.4-4-6.4 4v-15A1.4 1.4 0 0 1 7 3.8Z"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "peringkat") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M8 4.5h8v5a4 4 0 0 1-8 0v-5Z"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinejoin="round"
        />
        <path
          d="M8 6.5H5.2a1.8 1.8 0 0 0 0 3.6H8M16 6.5h2.8a1.8 1.8 0 0 1 0 3.6H16M12 13.5v4M9 19.5h6"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="8.2"
        r="3.6"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.9}
      />
      <path
        d="M5 19.2c.6-3.4 3.4-5.4 7-5.4s6.4 2 7 5.4"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Open-canvas App Shell navigation: Desktop Left Rail + Mobile Minimal Header.
export function Navbar({ isAdmin }: { readonly isAdmin: boolean }) {
  const pathname = usePathname();
  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getIsOfflineSnapshot,
    getIsOfflineServerSnapshot,
  );

  return (
    <>
      <aside className="app-rail" aria-label="Navigasi utama">
        <Link
          className="app-rail-brand"
          href="/beranda"
          aria-label="Beranda PINTAR-STAT BPS Kabupaten Solok Selatan"
          title="Kembali ke Beranda"
        >
          <Image
            className="topbar-brand-logo"
            src="/brand/pintar-stat-logo.png"
            alt=""
            width={398}
            height={120}
            priority
            unoptimized
          />
        </Link>

        <nav className="app-rail-nav" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const active = isNavHrefActive(pathname, item.href);
            return (
              <Link
                key={item.key}
                className="app-rail-link"
                href={item.href}
                aria-current={active ? "page" : undefined}
              >
                <RailIcon kind={item.key} active={active} size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {isOffline ? (
          <div className="app-rail-foot">
            <span className="topbar-offline-pill" role="status" aria-live="polite">
              <span className="topbar-offline-dot" aria-hidden="true" />
              Mode Luring
            </span>
          </div>
        ) : isAdmin ? (
          <div className="app-rail-foot">
            <RoleSwitch current="agen" />
          </div>
        ) : null}
      </aside>

      <header className="app-mobile-bar" aria-label="Header aplikasi">
        <Link
          className="topbar-brand"
          href="/beranda"
          aria-label="Beranda PINTAR-STAT BPS Kabupaten Solok Selatan"
        >
          <Image
            className="topbar-brand-logo"
            src="/brand/pintar-stat-logo.png"
            alt=""
            width={398}
            height={120}
            priority
            unoptimized
          />
        </Link>

        {isOffline ? (
          <span className="topbar-offline-pill" role="status" aria-live="polite">
            <span className="topbar-offline-dot" aria-hidden="true" />
            Mode Luring
          </span>
        ) : isAdmin ? (
          <RoleSwitch current="agen" />
        ) : null}
      </header>
    </>
  );
}

const LANDING_ANCHORS = [
  { label: "Beranda", href: "#beranda", active: true },
  { label: "Belajar", href: "/belajar", active: false },
  { label: "Fitur", href: "#kenapa", active: false },
  { label: "Tanya Jawab", href: "#tanya-jawab", active: false },
] as const;

// Mode A: Airy light landing navbar matching the reference layout.
export function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="ps-landing-nav" aria-label="Navigasi halaman utama">
      <div className="ps-landing-nav-inner">
        <Link className="topbar-brand" href="/" aria-label="PINTAR-STAT BPS Kabupaten Solok Selatan">
          <Image
            className="topbar-brand-logo"
            src="/brand/pintar-stat-logo.png"
            alt=""
            width={398}
            height={120}
            priority
            unoptimized
          />
        </Link>

        <nav className="ps-landing-links" aria-label="Bagian halaman utama">
          {LANDING_ANCHORS.map((item) =>
            item.href.startsWith("/") ? (
              <Link key={item.href} className="ps-landing-link" href={item.href}>
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                className={`ps-landing-link${item.active ? " ps-landing-link--active" : ""}`}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="ps-landing-actions">
          <Link className="ps-btn ps-btn--sm ps-btn--flat-pill" href="/beranda">
            Mulai Belajar
            <span className="ps-btn-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>

        <div className="ps-landing-mobile-controls">
          <Link className="ps-btn ps-btn--sm ps-btn--flat-pill" href="/beranda">
            Mulai
            <span className="ps-btn-arrow" aria-hidden="true">
              →
            </span>
          </Link>
          <button
            type="button"
            className="ps-landing-menu-btn"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-sheet"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path
                  d="M6 6l12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="landing-mobile-sheet"
          className="ps-landing-sheet"
          aria-label="Menu seluler halaman utama"
        >
          {LANDING_ANCHORS.map((item) =>
            item.href.startsWith("/") ? (
              <Link
                key={item.href}
                className="ps-landing-sheet-link"
                href={item.href}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
              </Link>
            ) : (
              <a
                key={item.href}
                className="ps-landing-sheet-link"
                href={item.href}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
              </a>
            ),
          )}
        </nav>
      ) : null}
    </header>
  );
}
