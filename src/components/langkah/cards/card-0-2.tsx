import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** One pile of records becomes two different recaps. */
function SummaryIllustration() {
  const recaps = [
    { x: 214, name: "Per kecamatan", middle: 250, values: [40, 15, 15] },
    { x: 358, name: "Per materi", middle: 376, values: [45, 25] },
  ];
  return (
    <svg
      viewBox="0 0 440 164"
      role="img"
      aria-label="Enam catatan pelatihan menjadi dua rekap: per kecamatan 40, 15, 15 dan per materi 45, 25"
    >
      <image href={sceneSrc("records-to-recaps")} width="440" height="164" />
      <g fontSize="13" fontWeight="700" textAnchor="middle" fill="#0E1A2B">
        {recaps.map(({ x, name, middle, values }) => (
          <g key={name}>
            {values.map((value, i) => (
              <text key={i} x={x + i * 36} y={106 - value * 1.4}>
                {value}
              </text>
            ))}
            <text x={middle} y="146">
              {name}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Mengolah Data",
  art: <SummaryIllustration />,
  rule: "Mengolah data berarti mengubah banyak catatan menjadi rekap (tabulasi) yang menjawab pertanyaan.",
  fill: {
    words: ["pertanyaan", "rekap", "catatan"],
    hint: {
      explain: "Ingat kertas laporan irigasi yang kamu hitung per kecamatan tadi.",
      ask: "Apa yang kamu pegang di awal, apa yang kamu buat, dan untuk menjawab apa?",
    },
  },
  note: <>
              Sebelum merekap, tanyakan dua hal: <strong>dikelompokkan per apa</strong>, dan{" "}
              <strong>apa yang dihitung</strong>. Kadang lembarnya, kadang isinya.
            </>,
};
