"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { initialsOf, NAV_ITEMS, type NavKey, shortOpdName } from "./nav-items";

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

export interface NavbarProps {
  fullName: string;
  opdName: string;
}

// Mode B: Floating pill App Workspace Navbar with offline status pill.
export function Navbar({ fullName, opdName }: NavbarProps) {
  const pathname = usePathname();
  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getIsOfflineSnapshot,
    getIsOfflineServerSnapshot,
  );
  const shortOpd = shortOpdName(opdName);

  return (
    <header className="topbar" aria-label="Navigasi utama">
      <div className="topbar-inner">
        <Link
          className="topbar-brand"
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

        <nav className="topbar-nav" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const active = isNavHrefActive(pathname, item.href);
            return (
              <Link
                key={item.key}
                className="topbar-link"
                href={item.href}
                aria-current={active ? "page" : undefined}
              >
                <RailIcon kind={item.key} active={active} size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="topbar-actions">
          {isOffline ? (
            <span className="topbar-offline-pill" role="status" aria-live="polite">
              <span className="topbar-offline-dot" aria-hidden="true" />
              Mode Luring
            </span>
          ) : null}

          <span className="topbar-opd-pill" title={opdName}>
            {shortOpd}
          </span>

          <span className="topbar-avatar" title={`${fullName} (${shortOpd})`}>
            <span className="topbar-avatar-badge" aria-hidden="true">
              {initialsOf(fullName)}
            </span>
            <span className="topbar-avatar-label">{fullName}</span>
          </span>
        </div>
      </div>
    </header>
  );
}

const LANDING_ANCHORS = [
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Tanya Jawab", href: "#tanya-jawab" },
] as const;

// Mode A: Public / First-Time Entry Landing Navbar.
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
          {LANDING_ANCHORS.map((item) => (
            <a key={item.href} className="ps-landing-link" href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ps-landing-actions">
          <Link className="ps-btn ps-btn--sm" href="/beranda">
            Mulai Belajar
            <span className="ps-btn-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>

        <div className="ps-landing-mobile-controls">
          <Link className="ps-btn ps-btn--sm" href="/beranda">
            Mulai
            <span className="ps-btn-arrow" aria-hidden="true">
              ↗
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
          {LANDING_ANCHORS.map((item) => (
            <a
              key={item.href}
              className="ps-landing-sheet-link"
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
