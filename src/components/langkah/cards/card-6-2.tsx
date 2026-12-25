import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Eyes, and a mouth that says how it went. */
export function Face({ y, happy, dark = false }: { readonly y: number; readonly happy: boolean; readonly dark?: boolean }) {
  const line = dark ? "#FFFFFF" : "#0E1A2B";
  return (
    <>
      <path d={`M17.2 ${y}h.1M22.8 ${y}h.1`} stroke={line} strokeWidth="1.9" />
      <path d={happy ? `M17.2 ${y + 2.8}q2.8 2.6 5.6 0` : `M17.4 ${y + 4.6}q2.6-2.4 5.2 0`} fill="none" stroke={line} strokeWidth="1.2" />
      {happy ? null : (
        <path className="l62-tear" d={`M25 ${y + 2}q2.4 3.4 0 4.6q-2.4-1.2 0-4.6Z`} fill="#009FE3" strokeWidth=".8" />
      )}
    </>
  );
}

export function Gatekeeper() {
  return (
    <>
      <path d="M11 50V35a9 9 0 0 1 18 0v15Z" fill="#0E1A2B" />
      <circle cx="20" cy="20" r="7.4" fill="#B97F54" />
      <path d="M11 17q9-5 18 0l2 1.6H9ZM12.4 15q0-8 7.6-8t7.6 8q-7-3-15.2 0Z" fill="#009FE3" />
      <path d="M20 32v12" stroke="#FFC857" strokeWidth="1.8" strokeDasharray=".1 4" />
      <Face y={21} happy />
    </>
  );
}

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
      <g {...INK} strokeWidth="1.8">
        <path d="M30 26 42 14h262v150l-12 12Z" fill="#0073A8" />
        <path d="M30 26h262v150H30Z" fill="#FFFFFF" />
        <path d="M30 26h262v34H30Z" fill="#BAE6FD" />
        <path d="M30 98h262M30 137h262" stroke="#DCE5EE" />
      </g>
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
      <g {...INK} transform="translate(312 28) scale(2.9)">
        <Gatekeeper />
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Metadata Variabel",
  art: <SummaryArt />,
  rule: "Tulis waktunya, tipe datanya, dan aturan isinya. Aturan menahan yang mustahil, bukan yang jarang. Angka yang tidak pernah dijumlahkan, seperti nomor telepon, disimpan sebagai teks.",
  note: <>
              Kantormu menulis metadatanya, operator <strong>walidata</strong> memasukkannya ke INDAH, dan BPS
              memeriksanya. Dalam istilah komputer, angka tanpa koma disebut Integer dan teks disebut String.
            </>,
};
