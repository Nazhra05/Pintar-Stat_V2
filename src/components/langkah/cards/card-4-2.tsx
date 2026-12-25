import { MONTHS } from "@/domain/beranda/period";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** A list with three rows; each row is renewed in the months in which its figure is new. */
function SummaryArt() {
  const rows = [
    { name: "Sumur bor", months: MONTHS.map((_, month) => month) },
    { name: "Saluran", months: [2, 5, 8, 11] },
    { name: "Pipa", months: [11] },
  ];
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Daftar dengan tiga data. Sumur bor diperbarui tiap bulan, saluran tiap tiga bulan, dan pipa sekali setahun."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M24 26 34 16h386v128l-10 10Z" fill="#0073A8" />
        <path d="M24 26h386v128H24Z" fill="#FFFFFF" />
        <path d="M24 26h386v22H24Z" fill="#BAE6FD" />
        <path d="M24 83h386M24 118h386" stroke="#DCE5EE" />
      </g>
      {rows.map(({ name, months }, i) => (
        <g key={name}>
          <text x="38" y={71 + i * 35} fontSize="16" fontWeight="700" fill="#0E1A2B">
            {name}
          </text>
          {MONTHS.map((month, at) => (
            <rect
              key={month}
              x={142 + at * 21.5}
              y={57 + i * 35}
              width="16"
              height="18"
              rx="4"
              fill={months.includes(at) ? "#009FE3" : "#EEF3F8"}
              stroke={months.includes(at) ? "#0E1A2B" : "#DCE5EE"}
              strokeWidth="1.4"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Daftar Data",
  art: <SummaryArt />,
  rule: "Daftarkan data yang dihasilkan kantormu sesuai tugasnya. Jadwal pemutakhirannya mengikuti kapan angka barunya ada, dan daftarnya disusun lagi tiap tahun.",
  note: <>
              Diskominfo memeriksa daftarnya, dan bupati menetapkannya. <strong>Jadwal Rilis</strong> adalah hal lain:
              kapan angkanya diterbitkan secara resmi.
            </>,
};
