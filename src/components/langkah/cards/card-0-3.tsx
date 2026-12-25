import type { LangkahCard } from "./langkah-card";

function SummaryTriadIllustration() {
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Tiga kartu cara pengumpulan data: Sensus, Survei, dan Kompromin"
    >
      {/* Faint dashed orbital arc behind the asymmetric triad */}
      <path
        d="M18 118 Q220 -18 422 108"
        fill="none"
        stroke="#BAE6FD"
        strokeWidth="1.8"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <circle cx="28" cy="40" r="3.5" fill="#F59E0B" />
      <circle cx="414" cy="134" r="3" fill="#009FE3" />

      {/* Tile 1 (Left): Sensus — solid full dot grid */}
      <g>
        <rect x="34" y="34" width="112" height="106" rx="14" fill="#DCE5EE" />
        <rect
          x="30"
          y="30"
          width="112"
          height="106"
          rx="14"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <circle
              key={`s-${row}-${col}`}
              cx={56 + col * 20}
              cy={56 + row * 18}
              r="5.2"
              fill="#009FE3"
              stroke="#0E1A2B"
              strokeWidth="1.2"
            />
          ))
        )}
        <text
          x="86"
          y="120"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Sensus
        </text>
      </g>

      {/* Tile 2 (Center-bottom): Survei — scattered dots with estimation rings */}
      <g>
        <rect x="168" y="52" width="112" height="102" rx="14" fill="#FDE68A" />
        <rect
          x="164"
          y="48"
          width="112"
          height="102"
          rx="14"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        {/* Faint un-sampled population dots */}
        {[
          [190, 72],
          [232, 72],
          [252, 92],
          [190, 112],
          [211, 92],
          [232, 112],
        ].map(([cx, cy], idx) => (
          <circle key={`u-${idx}`} cx={cx} cy={cy} r="4" fill="#DCE5EE" />
        ))}
        {/* Sampled dots with dashed estimation halos */}
        {[
          [211, 72],
          [252, 72],
          [190, 92],
          [242, 108],
        ].map(([cx, cy], idx) => (
          <g key={`p-${idx}`}>
            <circle
              cx={cx}
              cy={cy}
              r="9.5"
              fill="none"
              stroke="#009FE3"
              strokeWidth="1.4"
              strokeDasharray="2.5 2.5"
            />
            <circle
              cx={cx}
              cy={cy}
              r="4.8"
              fill="#F59E0B"
              stroke="#0E1A2B"
              strokeWidth="1.3"
            />
          </g>
        ))}
        <text
          x="220"
          y="136"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Survei
        </text>
      </g>

      {/* Tile 3 (Right elevated): Kompromin — Sky Azure archival folder */}
      <g>
        <rect x="300" y="20" width="114" height="110" rx="14" fill="#005A85" />
        <rect
          x="296"
          y="16"
          width="114"
          height="110"
          rx="14"
          fill="#EBF8FE"
          stroke="#0E1A2B"
          strokeWidth="1.8"
        />
        <rect
          x="297"
          y="17"
          width="112"
          height="16"
          rx="13"
          fill="#009FE3"
        />
        <rect x="297" y="26" width="112" height="7" fill="#009FE3" />
        <line x1="296" y1="33" x2="410" y2="33" stroke="#0E1A2B" strokeWidth="1.4" />
        {/* Archival folder icon */}
        <path
          d="M322 54 H340 L345 60 H384 V94 H322 Z"
          fill="#FFFFFF"
          stroke="#0E1A2B"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="332" y="69" width="42" height="6" rx="3" fill="#0073A8" />
        <rect x="332" y="80" width="28" height="6" rx="3" fill="#F59E0B" />
        {/* Small amber accent dot */}
        <circle cx="395" cy="46" r="4" fill="#F59E0B" stroke="#0E1A2B" strokeWidth="1.2" />
        <text
          x="353"
          y="114"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#0E1A2B"
        >
          Kompromin
        </text>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Sensus, Survei, Kompromin",
  art: <SummaryTriadIllustration />,
  rule: "Sensus mendata semua. Survei menanya sebagian untuk memperkirakan semuanya. Kompromin merangkum catatan yang sudah ada.",
  note: <>
              Tadi kamu sudah menjalankan ketiganya. Di OPD kamu memakai survei atau Kompromin, dan rekap
              bulanan dari register atau laporan termasuk <strong>Kompromin</strong>.
            </>,
};
