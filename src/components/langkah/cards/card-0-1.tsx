import type { LangkahCard } from "./langkah-card";

export const INK = "#0E1A2B";

/** Records become a result; the way back does not exist. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Buku catatan diolah menjadi total dan rata-rata"
    >
      <ellipse cx="220" cy="150" rx="190" ry="8" fill="#EEF3F8" />
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="m34 40 108-16 12 9v100L46 149l-12-9Z" fill="#0073A8" />
        <path d="m34 40 108-16v100L34 140Z" fill="#FFFFFF" />
        <path d="m34 40 108-16v16L34 56Z" fill="#009FE3" />
        <path d="m290 34 112-14 12 9v92l-112 16-12-9Z" fill="#0073A8" />
        <path d="m290 34 112-14v92l-112 16Z" fill="#EBF8FE" />
        <path d="M312 110V82l18-2.5V107.5ZM340 106V58l18-2.5V103.5ZM368 102V70l18-2.5V99.5Z" fill="#FFC857" />
        <path d="M178 76h48V62l32 24-32 24V96h-48Z" fill="#FFC857" />
      </g>
      <g strokeWidth="4.5" strokeLinecap="round">
        <path d="m46 72 44-6.5M46 90l36-5.5M46 108l48-7M46 125l38-5.5" stroke="#B8C6D6" />
        <path d="m112 62 16-2.4M112 80l16-2.4M112 98l16-2.4M112 116l16-2.4" stroke="#0073A8" />
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Data dan Statistik",
  art: <SummaryArt />,
  rule: "Data mentah adalah catatan satu per satu. Statistik adalah data yang sudah diolah, hasilnya berupa angka.",
  note: <>
              Rekap hanya bisa dibuat lagi kalau <strong>semua catatannya lengkap</strong>. Jadi simpan
              catatannya, jangan hanya rekapnya.
            </>,
};
