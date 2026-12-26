import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** The table goes to Diskominfo and comes back the same way, also when BPS found something. */
function SummaryArt() {
  const offices = [
    { x: 12, name: "Kantormu", role: "Produsen Data", scene: "office-blue" },
    { x: 168, name: "Diskominfo", role: "Walidata", scene: "portal-screen" },
    { x: 324, name: "BPS", role: "Pembina Data", scene: "office-yellow" },
  ];
  return (
    <svg
      viewBox="0 0 440 190"
      role="img"
      aria-label="Kantormu, Produsen Data, mengirim tabel ke Diskominfo, Walidata. Yang perlu diperbaiki kembali lewat jalan yang sama, juga yang datang dari BPS, Pembina Data."
    >
      {offices.map(({ x, name, scene }) => (
        <image key={name} href={sceneSrc(scene)} x={x - 4} y="32" width="112" height="84" />
      ))}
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
