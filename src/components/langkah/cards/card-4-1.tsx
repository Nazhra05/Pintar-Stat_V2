import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function BuildingShape({ light, dark }: { readonly light: string; readonly dark: string }) {
  return (
    <>
      <path d="M14 42 52 61v28L14 70Z" fill="#FFFFFF" />
      <path d="M90 42 52 61v28l38-19Z" fill="#EEF3F8" />
      <path d="M20 52l10 5v9l-10-5ZM35 59.5l10 5v9l-10-5Z" fill="#BAE6FD" />
      <path d="M60 67l12-6v18l-12 6Z" fill="#7B8CA0" />
      <path d="M10 38v5l42 21v-5Z" fill={light} />
      <path d="M94 38v5L52 64v-5Z" fill={dark} />
      <path d="M10 38 52 17l42 21-42 21Z" fill={light} />
    </>
  );
}

export function MonitorShape() {
  return (
    <>
      <path d="M40 74 58 65l18 9-18 9Z" fill="#7B8CA0" />
      <path d="M55 56h6v18h-6Z" fill="#B8C6D6" />
      <path d="M22 12l7-3 58 29-7 3Z" fill="#B8C6D6" />
      <path d="M80 41l7-3v31l-7 3Z" fill="#4A5B70" />
      <path d="M22 12 80 41v31L22 43Z" fill="#0073A8" />
      <path d="M27 20 75 44v20L27 40Z" fill="#EBF8FE" />
      <path d="M36 40v-9M46 45V31M56 50v-9M66 55V41" fill="none" stroke="#009FE3" strokeWidth="5" strokeLinecap="butt" />
    </>
  );
}

/** The table goes to Diskominfo and comes back the same way, also when BPS found something. */
function SummaryArt() {
  const offices = [
    { x: 12, name: "Kantormu", role: "Produsen Data", art: <BuildingShape light="#009FE3" dark="#0073A8" /> },
    { x: 168, name: "Diskominfo", role: "Walidata", art: <MonitorShape /> },
    { x: 324, name: "BPS", role: "Pembina Data", art: <BuildingShape light="#FFC857" dark="#F59E0B" /> },
  ];
  return (
    <svg
      viewBox="0 0 440 190"
      role="img"
      aria-label="Kantormu, Produsen Data, mengirim tabel ke Diskominfo, Walidata. Yang perlu diperbaiki kembali lewat jalan yang sama, juga yang datang dari BPS, Pembina Data."
    >
      <g {...INK}>
        {offices.map(({ x, name, art }) => (
          <g key={name} transform={`translate(${x} 24)`}>
            {art}
          </g>
        ))}
      </g>
      <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M126 60h34M151 51l9 9-9 9M282 60h34M307 51l9 9-9 9" stroke="#009FE3" />
        <path d="M160 88h-34M135 79l-9 9 9 9M316 88h-34M291 79l-9 9 9 9" stroke="#F59E0B" />
      </g>
      <g fill="#0E1A2B" textAnchor="middle">
        {offices.map(({ x, name, role }) => (
          <text key={name} x={x + 52} y="142" fontSize="17" fontWeight="700">
            {name}
            <tspan x={x + 52} dy="23" fontSize="16" fontWeight="500">
              {role}
            </tspan>
          </text>
        ))}
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Produsen Data dan Walidata",
  art: <SummaryArt />,
  rule: "Kirim datamu lewat Walidata. Kalau kembali, perbaiki dari catatanmu, lalu kirim lewat Walidata lagi.",
  note: <>
              <strong>Data Prioritas</strong> diperiksa sekali lagi oleh BPS, dan temuannya sampai kepadamu lewat Diskominfo.
            </>,
};
