import { personSrc, sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** The card of one column, with the gatekeeper beside it. */
function SummaryArt() {
  const lines = [
    ["Waktu", "Selama sebulan"],
    ["Tipe data", "Angka"],
    ["Aturan", "0 sampai 120"],
  ];
  return (
    <svg
      viewBox="0 0 440 190"
      role="img"
      aria-label="Kartu sebuah kolom dengan waktu, tipe data, dan aturannya. Di sampingnya berdiri penjaga pintu."
    >
      <image href={sceneSrc("column-card")} width="440" height="190" />
      <g fontSize="16" fill="#0E1A2B">
        <text x="46" y="49" fontWeight="700">
          Satu kolom, satu kartu
        </text>
        {lines.map(([label, value], i) => (
          <g key={label}>
            <text x="46" y={85 + i * 39}>{label}</text>
            <text x="138" y={85 + i * 39} fontWeight="700">{value}</text>
          </g>
        ))}
      </g>
      <image href={personSrc("gatekeeper", "usual")} x="304" y="28" width="130" height="156" />
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Metadata Variabel",
  art: <SummaryArt />,
  rule: "Tulis waktunya, tipe datanya, dan aturan isinya. Aturan menahan yang mustahil, bukan yang jarang. Angka yang tidak pernah dijumlahkan, seperti nomor telepon, disimpan sebagai teks.",
  fill: {
    words: ["jarang", "dijumlahkan", "mustahil"],
    hint: {
      explain: "Ingat angka paling kecil dan paling besar yang kamu tentukan.",
      ask: "Yang perlu ditolak itu angka yang tidak mungkin, atau yang tidak biasa?",
    },
  },
  note: <>
              Kantormu menulis metadatanya, operator <strong>walidata</strong> memasukkannya ke INDAH, dan BPS
              memeriksanya. Dalam istilah komputer, angka tanpa koma disebut Integer dan teks disebut String.
            </>,
};
