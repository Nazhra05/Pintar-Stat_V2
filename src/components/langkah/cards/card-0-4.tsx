import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

function SummaryArt() {
  const makers = [
    { x: 76, name: "Dasar", who: "BPS" },
    { x: 220, name: "Sektoral", who: "Kantormu" },
    { x: 364, name: "Khusus", who: "Kampus, organisasi" },
  ];
  return (
    <svg
      viewBox="0 0 440 150"
      role="img"
      aria-label="Statistik dasar dari BPS, sektoral dari kantormu, khusus dari kampus atau organisasi"
    >
      <image href={sceneSrc("three-makers")} width="440" height="150" />
      {makers.map(({ x, name, who }) => (
        <g key={name} textAnchor="middle" fill="#0E1A2B">
          <text data-names x={x} y="126" fontSize="15" fontWeight="700">
            {name}
          </text>
          <text x={x} y="144" fontSize="13">
            {who}
          </text>
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Statistik Dasar, Sektoral, Khusus",
  art: <SummaryArt />,
  rule: "Statistik sektoral dibuat instansi pemerintah untuk tugasnya. Statistik dasar dibuat BPS untuk keperluan luas. Statistik khusus dibuat lembaga atau masyarakat untuk kebutuhannya sendiri.",
  fill: {
    words: ["khusus", "dasar", "sektoral"],
    hint: {
      explain: "Ingat angka untuk profil kabupaten tadi.",
      ask: "Angka itu datang dari pekerjaan siapa, dan untuk keperluan siapa?",
    },
  },
  note: <>
              Rekap yang kamu susun di OPD adalah <strong>statistik sektoral</strong>.
            </>,
};
