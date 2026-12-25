import { type ReactNode } from "react";
import { type SpotLook } from "@/domain/learning/kelas-5-1";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const SKINS = ["#F3D3B5", "#D9A679", "#E9BE95", "#C68F63"];

const SHIRTS = ["#6758E8", "#36B9A0", "#FF7970", "#009FE3", "#F59E0B"];

const SCARVES = ["#FFC857", "#BAE6FD", "#4C3EC4", "#0F766E", "#FFC4BF"];

function pick<T>(from: readonly T[], seed: number): T {
  return from[seed % from.length];
}

/** Stands with the feet on (x, y). The name decides the looks, so the same person always looks the same. */
export function Person({
  who,
  x,
  y,
  size = 1,
  shirt,
}: {
  readonly who: string;
  readonly x: number;
  readonly y: number;
  readonly size?: number;
  readonly shirt?: string;
}) {
  const seed = [...who].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const woman = /^(Bu|Uni|Nek)/.test(who);
  const covered = woman && seed % 4 !== 0;
  const hair = who.startsWith("Nek") || seed % 5 === 0 ? "#DCE5EE" : "#2B2118";
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {woman && !covered ? <path d="M-6-10v-12a6 6 0 0 1 12 0v12Z" fill={hair} /> : null}
      <path d="M-6 0v-12a6 6 0 0 1 12 0V0Z" fill={shirt ?? pick(SHIRTS, seed)} />
      {covered ? <path d="M-6.6-12.5c-1-10 2-15 6.6-15s7.6 5 6.6 15c-4 2.6-9.2 2.6-13.2 0Z" fill={pick(SCARVES, seed)} /> : null}
      <circle cy="-20.5" r={covered ? 3.8 : 4.7} fill={pick(SKINS, seed)} />
      {woman && !covered ? <path d="M-4.7-20.5c0-7 9.4-7 9.4 0-3-.6-5-1.8-6-3-1 1.4-2 2.2-3.4 3Z" fill={hair} /> : null}
      {!woman && seed % 3 === 0 ? <path d="M-4.7-21.5v-4.4c3-1.5 6.4-1.5 9.4 0v4.4c-3-1.2-6.4-1.2-9.4 0Z" fill="#0E1A2B" /> : null}
      {!woman && seed % 3 !== 0 ? <path d="M-4.8-20.5c-.4-7.6 10-7.6 9.6 0-1.4-1-2.2-2-2.6-3-2 1.4-4.4 2.2-7 3Z" fill={hair} /> : null}
    </g>
  );
}

export const ROOFS = [
  ["#009FE3", "#BAE6FD", "#0073A8"],
  ["#36B9A0", "#BFE9DE", "#0F766E"],
  ["#FF7970", "#FFC4BF", "#C23B32"],
  ["#8F83F2", "#C7C0FA", "#4C3EC4"],
] as const;

const GOODS = ["#10B981", "#FF7970", "#FFC857", "#8F83F2"];

function Goods({ x, y, seed }: { readonly x: number; readonly y: number; readonly seed: number }) {
  return [0, 5, 10, 2.5, 7.5].map((dx, i) => (
    <circle key={dx} cx={x + dx} cy={y - (i > 2 ? 4 : 0)} r="2.7" fill={pick(GOODS, seed)} strokeWidth=".9" />
  ));
}

export function Cardboard({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0h12v10H0Z" fill="#F0C48A" />
      <path d="M0 0l4-4h12l-4 4Z" fill="#FFF8E6" />
      <path d="M12 0l4-4v9l-4 5Z" fill="#D9A05B" />
      <path d="M6 0v4" />
    </g>
  );
}

export function Sack({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-8 0c-3-6-2-13 2-15H6c4 2 5 9 2 15Z" fill="#F0C48A" />
      <path d="M-6-15l-2-4h16l-2 4Z" fill="#D9A05B" />
    </g>
  );
}

export function Guitar({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-28)`}>
      <path d="M4-1.4h20v2.8H4Z" fill="#8A5A2B" />
      <ellipse cx="0" cy="0" rx="8" ry="6" fill="#F59E0B" />
      <circle r="2" fill="#0E1A2B" />
    </g>
  );
}

/** A little shop: open with someone behind the counter, or with its shutter down. */
export function ShopShape({
  roof,
  shutter = 0,
  goods,
  children,
}: {
  readonly roof: readonly [string, string, string];
  /** How far the shutter is down. */
  readonly shutter?: number;
  /** The colour of what lies on the counter; without it there is no counter. */
  readonly goods?: number;
  readonly children?: ReactNode;
}) {
  return (
    <>
      <path d="M6 18h42v37H6Z" fill="#EBF8FE" />
      <path d="M48 18l8-9v37l-8 9Z" fill="#B8C6D6" />
      {children}
      {shutter > 0 ? (
        <>
          <path d={`M6 18h42v${shutter}H6Z`} fill="#DCE5EE" />
          <path
            d={Array.from({ length: Math.floor((shutter - 6) / 5) }, (_, i) => `M8 ${28 + i * 5}h38`).join("")}
            stroke="#7B8CA0"
          />
        </>
      ) : null}
      {goods === undefined ? null : (
        <>
          <path d="M4 42h46v13H4Z" fill="#F0C48A" />
          <path d="M4 42l5-5h46l-5 5Z" fill="#FFF8E6" />
          <path d="M50 42l5-5v12l-5 6Z" fill="#D9A05B" />
          <Goods x={35} y={39} seed={goods} />
        </>
      )}
      <path d="M2 18 10 5h50l-8 13Z" fill={roof[0]} />
      <path d="M2 18h50v6H2Z" fill={roof[1]} />
      <path d="M52 18l8-13v6l-8 13Z" fill={roof[2]} />
    </>
  );
}

/** One spot of the old market, or one figure on a sketch. */
export function SpotShape({ look, who, seed }: { readonly look: SpotLook | "helper" | "supplier"; readonly who: string; readonly seed: number }) {
  if (look === "kiosk") {
    return (
      <ShopShape roof={pick(ROOFS, seed)} goods={seed}>
        <Person who={who} x={21} y={55} size={1.1} />
      </ShopShape>
    );
  }
  if (look === "closed") return <ShopShape roof={pick(ROOFS, seed)} shutter={37} />;
  if (look === "storage") {
    return (
      <ShopShape roof={pick(ROOFS, seed)} shutter={17}>
        <path d="M6 30h42v25H6Z" fill="#005A85" />
        <Cardboard x={10} y={45} />
        <Cardboard x={27} y={45} />
        <Cardboard x={18} y={37} />
      </ShopShape>
    );
  }
  if (look === "table") {
    return (
      <>
        <Person who={who} x={30} y={46} size={1.3} />
        <path d="M9 42v13M48 42v13M56 34v13" strokeWidth="2.6" />
        <path d="M5 40 14 31h45l-9 9Z" fill="#F0C48A" />
        <path d="M5 40h45v5H5Z" fill="#D9A05B" />
        <path d="M50 40l9-9v5l-9 9Z" fill="#B9803F" />
        <Goods x={15} y={36} seed={seed} />
        <Goods x={37} y={36} seed={seed} />
      </>
    );
  }
  if (look === "mat") {
    return (
      <>
        <path d="M2 55 14 36h46L48 55Z" fill="#C7C0FA" />
        <path d="M8 52 16 39M42 52l8-13" stroke="#6758E8" strokeWidth="2" />
        <Person who={who} x={32} y={44} size={1.2} />
        <ellipse cx="32" cy="43" rx="10" ry="4" fill="#4A5B70" />
        <Goods x={12} y={51} seed={seed} />
        <Goods x={31} y={52} seed={seed + 1} />
      </>
    );
  }
  if (look === "cart") {
    return (
      <>
        <Person who={who} x={51} y={54} size={1.3} />
        <path d="M8 34V10M38 34V10" strokeWidth="1.8" />
        <path d="M2 14C6 3 40 3 44 14Z" fill={pick(ROOFS, seed)[0]} />
        <path d="M10 22h18v12H10Z" fill="#BAE6FD" />
        <path d="M13 30h4M20 28h4" strokeWidth="2.4" stroke="#F59E0B" />
        <path d="M4 34h38v14H4Z" fill="#FFFFFF" />
        <path d="M4 38h38" stroke={pick(ROOFS, seed)[0]} strokeWidth="2.6" />
        <circle cx="13" cy="50" r="6" fill="#4A5B70" />
        <circle cx="33" cy="50" r="6" fill="#4A5B70" />
      </>
    );
  }
  return (
    <>
      <ellipse cx="31" cy="55" rx="17" ry="3" fill="#DCE5EE" stroke="none" />
      <Person who={who} x={28} y={55} size={1.7} />
      {look === "porter" ? <Sack x={42} y={30} /> : null}
      {look === "singer" ? <Guitar x={27} y={42} /> : null}
      {look === "supplier" ? (
        <>
          <Cardboard x={34} y={45} />
          <Cardboard x={34} y={35} />
        </>
      ) : null}
      {look === "helper" ? <path d="M20 41h16l-2 10H22ZM22 41c0-8 12-8 12 0" fill="#FFF8E6" /> : null}
    </>
  );
}

/** A rope around those who count; the boxes and the porter stay outside it. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Tali mengelilingi tiga penjual yang dihitung. Gudang dan kuli angkut ada di luar tali."
    >
      <ellipse cx="150" cy="86" rx="146" ry="80" fill="#EBF8FE" stroke="#009FE3" strokeWidth="5" strokeDasharray="13 9" />
      {(["kiosk", "mat", "cart"] as const).map((look, i) => (
        <g key={look} {...INK}>
          <g transform={`translate(${32 + i * 80} 50) scale(1.2)`}>
            <SpotShape look={look} who={["Pak Rizal", "Bu Erna", "Mas Budi"][i]} seed={i + 1} />
          </g>
          <circle cx={70 + i * 80} cy="34" r="13" fill="#FFC857" />
          <text x={70 + i * 80} y="40" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0E1A2B" stroke="none">
            {i + 1}
          </text>
        </g>
      ))}
      <g {...INK}>
        <g transform="translate(304 58) scale(1.15)">
          <SpotShape look="storage" who="" seed={3} />
        </g>
        <g transform="translate(372 58) scale(1.15)">
          <SpotShape look="porter" who="Da Men" seed={0} />
        </g>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Definisi",
  art: <SummaryArt />,
  rule: "Tulis batasnya sebelum menghitung: siapa yang ikut dan siapa yang tidak. Kalau batasnya berubah, angkanya tidak bisa langsung dibandingkan.",
  note: <>
              Sebelum menulis <strong>definisi</strong> sendiri, lihat dulu apakah BPS sudah punya.
            </>,
};
