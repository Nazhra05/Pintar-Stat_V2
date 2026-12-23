import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import "./auth.css";

/**
 * Frame of the sign-in and registration pages: the action side beside one illustration panel.
 * Registration screens are `mirrored`; the shared view transition names make the two sides slide past.
 */
export function AuthScreen({
  mirrored = false,
  record,
  children,
}: {
  mirrored?: boolean;
  record?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={`screen au-screen${mirrored ? " au-screen--mirrored" : ""}${record ? " au-screen--record" : ""}`}
    >
      <ViewTransition name="au-side" share="au-side" default="none">
        <div className="au-side">
          <header>
            <ViewTransition name="au-logo" share="au-fixed" default="none">
              <Link className="topbar-brand" href="/" aria-label="Halaman utama PINTAR-STAT">
                <Image
                  className="topbar-brand-logo"
                  src="/brand/pintar-stat-logo.png"
                  alt=""
                  width={398}
                  height={120}
                  loading="eager"
                  unoptimized
                />
              </Link>
            </ViewTransition>
          </header>
          <main className="au-main">{children}</main>
        </div>
      </ViewTransition>
      <ViewTransition name="au-panel" share="au-fixed" default="none">
        <div className="au-panel">
          {record ?? (
            <div className="au-scene" aria-hidden="true">
              <Image
                className="au-scene-office"
                src="/illustrations/bps-solsel-office.jpg"
                alt=""
                width={1152}
                height={864}
                sizes="(max-width: 959px) 100vw, 42vw"
                loading="eager"
              />
              <Image
                className="au-scene-pandu"
                src="/karakter/pandu-sambut.webp"
                alt=""
                width={536}
                height={780}
                loading="eager"
                unoptimized
              />
            </div>
          )}
        </div>
      </ViewTransition>
    </div>
  );
}
