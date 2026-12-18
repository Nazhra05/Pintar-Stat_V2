"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { NAV_ITEMS } from "./nav-items";
import { isNavHrefActive, RailIcon } from "./navbar";

export function BottomBar() {
  const pathname = usePathname();

  return (
    <nav
      className="bottom-bar"
      aria-label="Menu bawah"
      style={{ "--tab-count": NAV_ITEMS.length } as CSSProperties}
    >
      {NAV_ITEMS.map((item) => {
        const active = isNavHrefActive(pathname, item.href);
        return (
          <Link
            key={item.key}
            className="tab"
            href={item.href}
            aria-current={active ? "page" : undefined}
          >
            <span className="tab-indicator">
              <RailIcon kind={item.key} active={active} />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
