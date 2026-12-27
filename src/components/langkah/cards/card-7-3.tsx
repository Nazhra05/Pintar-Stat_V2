import { personSrc, sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** Rows and columns go to the machine, a page and a picture go to people. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="CSV untuk mesin, PDF dan gambar untuk dibaca orang."
    >
      <image href={sceneSrc("files-for-machine-and-people")} width="440" height="170" />
      <image href={personSrc("announcer", "glad")} x="360" y="20" width="80" height="96" />
      <g data-names fontSize="17" fontWeight="700" fill="#0E1A2B" textAnchor="middle">
        <text x="118" y="146">
          Untuk mesin
        </text>
        <text x="338" y="146">
          Untuk dibaca orang
        </text>
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Format Terbuka",
  art: <SummaryArt />,
  rule: "Untuk mesin, kirim format terbuka seperti CSV: satu baris judul kolom, lalu isinya. Untuk dibaca orang, PDF atau gambar.",
  fill: {
    words: ["orang", "gambar", "mesin"],
    hint: {
      explain: "Ingat kaus tim yang dicetak dari berkasmu.",
      ask: "Apa yang butuh baris dan kolom, dan siapa yang cukup melihat halamannya?",
    },
  },
  note: <>
              Surat pengantar yang bertanda tangan boleh ikut sebagai PDF. Datanya tetap dikirim sebagai <strong>berkas terpisah</strong>.
            </>,
};
