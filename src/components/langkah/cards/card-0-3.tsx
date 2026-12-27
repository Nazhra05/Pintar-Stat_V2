import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** Every house, some of the houses, or the books that are already there. */
function SummaryIllustration() {
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Sensus mendatangi semua rumah, survei sebagian rumah, dan Kompromin merangkum buku catatan"
    >
      <image href={sceneSrc("three-ways")} width="440" height="164" />
      <g data-names fontSize="15" fontWeight="700" textAnchor="middle" fill="#0E1A2B">
        <text x="78" y="138">
          Sensus
        </text>
        <text x="220" y="138">
          Survei
        </text>
        <text x="362" y="138">
          Kompromin
        </text>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Sensus, Survei, Kompromin",
  art: <SummaryIllustration />,
  rule: "Kompromin merangkum catatan yang sudah ada. Sensus mendata semua. Survei menanya sebagian untuk memperkirakan semuanya.",
  fill: {
    words: ["Survei", "Kompromin", "Sensus"],
    hint: {
      explain: "Ingat kartu keluarga baru tadi.",
      ask: "Kamu mendatangi rumah, atau membuka buku catatan?",
    },
  },
  note: <>
              Tadi kamu sudah menjalankan ketiganya. Di OPD kamu memakai survei atau Kompromin, dan rekap
              bulanan dari register atau laporan termasuk <strong>Kompromin</strong>.
            </>,
};
