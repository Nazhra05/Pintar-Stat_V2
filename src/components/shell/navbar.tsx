"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  getNavItemsForRole,
  initialsOf,
  type NavKey,
  SAYA_HREF,
  shortOpdName,
} from "./nav-items";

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
  if (kind === "modul") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4.5 6.4c0-.9.7-1.6 1.6-1.6h3.2c1.5 0 2.7 1 2.7 2.4v11.6c0-1.1-1.1-1.9-2.4-1.9H6.1c-.9 0-1.6-.7-1.6-1.6V6.4Zm15 0c0-.9-.7-1.6-1.6-1.6h-3.2c-1.5 0-2.7 1-2.7 2.4v11.6c0-1.1 1.1-1.9 2.4-1.9h3.5c.9 0 1.6-.7 1.6-1.6V6.4Z"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "alat-bantu") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="5.2"
          y="4.8"
          width="13.6"
          height="15.2"
          rx="2.2"
          stroke="currentColor"
          strokeWidth={1.9}
        />
        <path
          d="M9 4.8V3.8a1.2 1.2 0 0 1 1.2-1.2h3.6A1.2 1.2 0 0 1 15 3.8v1M8.8 10.2h6.4M8.8 14.4h4.4"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.8 5.2 6.6v5.2c0 4.2 2.9 7.8 6.8 8.8 3.9-1 6.8-4.6 6.8-8.8V6.6L12 3.8Z"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
      <path
        d="m9.2 12.2 2 2 3.8-4"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface NavbarProps {
  fullName: string;
  opdName?: string;
  roleTier?: number | null;
  /** @deprecated Legacy compat prop retained until remaining callers are updated. */
  title?: string | null;
  /** @deprecated Legacy compat prop retained until remaining callers are updated. */
  monthName?: string;
  /** @deprecated Legacy compat prop retained until remaining callers are updated. */
  daysLeft?: number;
}

// Mode B: Floating pill App Workspace Navbar with role-aware links and offline status pill.
export function Navbar({ fullName, opdName, roleTier }: NavbarProps) {
  const pathname = usePathname();
  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getIsOfflineSnapshot,
    getIsOfflineServerSnapshot,
  );
  const navItems = getNavItemsForRole(roleTier);
  const sayaActive = isNavHrefActive(pathname, SAYA_HREF);
  const shortOpd = opdName ? shortOpdName(opdName) : null;
  const avatarTitle = shortOpd ? `${fullName} (${shortOpd})` : fullName;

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
          {navItems.map((item) => {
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

          {shortOpd ? (
            <span className="topbar-opd-pill" title={opdName}>
              {shortOpd}
            </span>
          ) : null}

          <Link
            className="topbar-avatar"
            href={SAYA_HREF}
            aria-label={`Profil: ${fullName}`}
            aria-current={sayaActive ? "page" : undefined}
            title={avatarTitle}
          >
            <span className="topbar-avatar-badge" aria-hidden="true">
              {initialsOf(fullName)}
            </span>
            <span className="topbar-avatar-label">Profil</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export interface LandingNavbarProps {
  hasProfile?: boolean;
}

const LANDING_ANCHORS = [
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Untuk Siapa", href: "#untuk-siapa" },
  { label: "Tanya Jawab", href: "#tanya-jawab" },
] as const;

// Mode A: Public / First-Time Entry Landing Navbar.
export function LandingNavbar({ hasProfile = false }: LandingNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const berandaLabel = hasProfile ? "Lanjutkan di Beranda" : "Buka Beranda";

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
          <Link className="ps-btn ps-btn--secondary ps-btn--sm" href="/beranda">
            {berandaLabel}
          </Link>
          <Link className="ps-btn ps-btn--sm" href="/mulai">
            Mulai Sekarang
            <span className="ps-btn-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>

        <div className="ps-landing-mobile-controls">
          <Link className="ps-btn ps-btn--sm" href="/mulai">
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
          <Link
            className="ps-landing-sheet-link"
            href="/beranda"
            onClick={() => setMenuOpen(false)}
          >
            <span>{berandaLabel}</span>
            <span aria-hidden="true">→</span>
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
