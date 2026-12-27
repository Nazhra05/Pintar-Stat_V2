import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** One row with two things in a cell becomes two rows with one each. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Satu baris berisi dua hal menjadi dua baris berisi satu hal"
    >
      <image href={sceneSrc("one-value-per-cell")} width="440" height="164" />
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Tabel Rapi",
  art: <SummaryArt />,
  rule: "Satu baris untuk satu hal dan lengkap sendiri, satu sel untuk satu nilai. Satuannya ditulis di judul kolom.",
  fill: {
    words: ["sel", "kolom", "baris"],
    hint: {
      explain: "Ingat pesan vaksin tadi: kamu memberi tiap anak tempatnya sendiri.",
      ask: "Mana yang memuat satu anak utuh, mana satu isian, dan mana yang berjudul?",
    },
  },
  note: <>
              Mencari sel yang mengandung “campak” memang menemukan baris kakak adik itu, tetapi tidak tahu campak
              untuk siapa. Tabel rapi juga lebih mudah dipakai bersama oleh aplikasi lain, dan itu namanya{" "}
              <strong>interoperabilitas data</strong>.
            </>,
};
