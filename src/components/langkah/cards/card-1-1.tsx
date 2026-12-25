import type { LangkahCard } from "./langkah-card";

export const INK = "#0E1A2B";

/** One row with two things in a cell becomes two rows with one each. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Satu baris berisi dua hal menjadi dua baris berisi satu hal"
    >
      <ellipse cx="220" cy="150" rx="190" ry="8" fill="#EEF3F8" />
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="m28 52 126-18 12 9v78L40 139l-12-9Z" fill="#0073A8" />
        <path d="m28 52 126-18v78L28 130Z" fill="#FFFFFF" />
        <path d="m28 52 126-18v18L28 70Z" fill="#009FE3" />
        <path d="M91 61v60" fill="none" />
        <circle cx="47" cy="98" r="10" fill="#FFC857" />
        <circle cx="70" cy="94.5" r="10" fill="#6758E8" />
        <circle cx="111" cy="89" r="10" fill="#FFC857" />
        <circle cx="134" cy="85.5" r="10" fill="#6758E8" />
        <path d="M184 76h34V62l28 24-28 24V96h-34Z" fill="#FFC857" />
        <path d="m266 40 126-18 12 9v102l-126 18-12-9Z" fill="#0073A8" />
        <path d="m266 40 126-18v102l-126 18Z" fill="#FFFFFF" />
        <path d="m266 40 126-18v18L266 58Z" fill="#009FE3" />
        <path d="M329 49v84M266 100l126-18" fill="none" />
        <circle cx="297" cy="74.5" r="10" fill="#FFC857" />
        <circle cx="360" cy="65.5" r="10" fill="#FFC857" />
        <circle cx="297" cy="116.5" r="10" fill="#6758E8" />
        <circle cx="360" cy="107.5" r="10" fill="#6758E8" />
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Tabel Rapi",
  art: <SummaryArt />,
  rule: "Satu baris untuk satu hal, satu sel untuk satu nilai. Satuannya ditulis di judul kolom, dan setiap baris lengkap sendiri.",
  note: <>
              Mencari sel yang mengandung “campak” memang menemukan baris kakak adik itu, tetapi tidak tahu campak
              untuk siapa. Tabel rapi juga lebih mudah dipakai bersama oleh aplikasi lain, dan itu namanya{" "}
              <strong>interoperabilitas data</strong>.
            </>,
};
