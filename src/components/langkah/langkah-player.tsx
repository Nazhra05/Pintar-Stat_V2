"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
// The shared styles come before those of any Langkah, in one order, whichever Langkah is opened first
import "./ila/desk-calculator.css";
import "./ila/moments.css";
import "./ila/ila-shell.css";
import "./ila/story-parts.css";
import "./ila/amount-input.css";

interface PlayerProps {
  readonly title: string;
  readonly opdName: string | null;
  readonly nextHref: string;
  readonly nextLabel: string;
}

// One file per Langkah for the browser. Next.js needs every path written out, and only splits them in a client component.
const PLAYERS: Record<string, ComponentType<PlayerProps>> = {
  "0.1": dynamic(() => import("./langkah-0-1").then((m) => m.Langkah01)),
  "0.2": dynamic(() => import("./langkah-0-2").then((m) => m.Langkah02)),
  "0.3": dynamic(() => import("./langkah-0-3").then((m) => m.Langkah03)),
  "0.4": dynamic(() => import("./langkah-0-4").then((m) => m.Langkah04)),
  "1.1": dynamic(() => import("./langkah-1-1").then((m) => m.Langkah11)),
  "1.2": dynamic(() => import("./langkah-1-2").then((m) => m.Langkah12)),
  "1.3": dynamic(() => import("./langkah-1-3").then((m) => m.Langkah13)),
  "1.4": dynamic(() => import("./langkah-1-4").then((m) => m.Langkah14)),
  "2.1": dynamic(() => import("./langkah-2-1").then((m) => m.Langkah21)),
  "2.2": dynamic(() => import("./langkah-2-2").then((m) => m.Langkah22)),
  "2.3": dynamic(() => import("./langkah-2-3").then((m) => m.Langkah23)),
  "2.4": dynamic(() => import("./langkah-2-4").then((m) => m.Langkah24)),
  "3.1": dynamic(() => import("./langkah-3-1").then((m) => m.Langkah31)),
  "3.2": dynamic(() => import("./langkah-3-2").then((m) => m.Langkah32)),
  "3.3": dynamic(() => import("./langkah-3-3").then((m) => m.Langkah33)),
  "4.1": dynamic(() => import("./langkah-4-1").then((m) => m.Langkah41)),
  "4.2": dynamic(() => import("./langkah-4-2").then((m) => m.Langkah42)),
  "5.1": dynamic(() => import("./langkah-5-1").then((m) => m.Langkah51)),
  "5.2": dynamic(() => import("./langkah-5-2").then((m) => m.Langkah52)),
  "5.3": dynamic(() => import("./langkah-5-3").then((m) => m.Langkah53)),
  "6.1": dynamic(() => import("./langkah-6-1").then((m) => m.Langkah61)),
  "6.2": dynamic(() => import("./langkah-6-2").then((m) => m.Langkah62)),
  "7.1": dynamic(() => import("./langkah-7-1").then((m) => m.Langkah71)),
  "7.2": dynamic(() => import("./langkah-7-2").then((m) => m.Langkah72)),
  "7.3": dynamic(() => import("./langkah-7-3").then((m) => m.Langkah73)),
  "7.4": dynamic(() => import("./langkah-7-4").then((m) => m.Langkah74)),
  "7.5": dynamic(() => import("./langkah-7-5").then((m) => m.Langkah75)),
  "8.1": dynamic(() => import("./langkah-8-1").then((m) => m.Langkah81)),
  "8.2": dynamic(() => import("./langkah-8-2").then((m) => m.Langkah82)),
  "8.3": dynamic(() => import("./langkah-8-3").then((m) => m.Langkah83)),
};

export function LangkahPlayer({ id, ...props }: PlayerProps & { readonly id: string }) {
  const Player = PLAYERS[id];
  return <Player {...props} />;
}
