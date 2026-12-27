import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** A row that changed with a note on it, and two offices with one list between them. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Satu baris tabel diperbaiki dan diberi catatan, dan dua kantor memegang satu daftar yang sama."
    >
      <image href={sceneSrc("update-summary")} width="440" height="170" />
      <g fontSize="16" fontWeight="700" textAnchor="middle" fill="#0E1A2B">
        <text x="100" y="104">14</text>
        <text x="133" y="104">12</text>
      </g>
      <path d="M88 104l24-12" stroke="#C23B32" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Pemutakhiran",
  art: <SummaryArt />,
  rule: "Perbaiki datamu sendiri, dan bicarakan dulu lewat Diskominfo kalau aturannya dipakai bersama. Tulis apa yang berubah, mulai kapan, dan kenapa.",
  fill: {
    words: ["bersama", "diam-diam", "sendiri"],
    hint: {
      explain: "Ingat tiga temuan reviu: ada yang kamu ubah langsung, ada yang dibawa ke Diskominfo.",
      ask: "Siapa saja yang memakai aturannya, kantormu saja atau kantor lain juga?",
    },
  },
  note: <>
              Dasarnya hasil reviu, paling sedikit setahun sekali. Diskominfo mengurusnya sebagai <strong>walidata</strong>. Kalau reviu tidak menemukan alasannya, biarkan.
            </>,
};
