import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import "./auth.css";

/** Frame of the sign-in and registration pages. `scene` continues the landing hero with Pandu. */
export function AuthScreen({ scene = false, children }: { scene?: boolean; children: ReactNode }) {
  return (
    <div className={`screen au-screen${scene ? " au-screen--scene" : ""}`}>
      {scene ? (
        <div className="au-art" aria-hidden="true">
          <Image
            className="au-art-img"
            src="/illustrations/landing-hero-pandu.jpg"
            alt=""
            width={1152}
            height={864}
            sizes="(max-width: 959px) 620px, 1200px"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      ) : null}
      <header className="au-top">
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
      </header>
      <main className={scene ? "au-main" : "au-main au-main--wide"}>{children}</main>
    </div>
  );
}
