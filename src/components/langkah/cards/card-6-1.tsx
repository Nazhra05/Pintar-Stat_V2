import { FOLDER_IDS, type FolderId } from "@/domain/learning/kelas-6-1";
import type { LangkahCard } from "./langkah-card";

export const INK = { stroke: "#0E1A2B", strokeWidth: 1.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export const FOLDER_COLORS: Readonly<Record<FolderId, readonly [string, string]>> = {
  collecting: ["#BFE9DE", "#36B9A0"],
  columns: ["#BAE6FD", "#009FE3"],
  counting: ["#C7C0FA", "#8F83F2"],
};

/** One table with its three folders. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 176"
      role="img"
      aria-label="Satu tabel dengan tiga map: metadata kegiatan, metadata variabel, dan metadata indikator."
    >
      <g {...INK} strokeWidth="1.8">
        <path d="M150 12h140v62H150Z" fill="#FFFFFF" />
        <path d="M290 12l12-8v62l-12 8ZM150 12l12-8h140l-12 8Z" fill="#DCE5EE" />
        <path d="M150 12h140v16H150Z" fill="#BAE6FD" />
        <path d="M150 43h140M150 58h140M220 12v62" />
        <path d="M220 74v14M72 100V88h296v12M220 88v12" fill="none" stroke="#7B8CA0" />
      </g>
      {FOLDER_IDS.map((id, i) => {
        const [front, back] = FOLDER_COLORS[id];
        return (
          <g key={id} transform={`translate(${22 + i * 148} 98)`}>
            <g {...INK} strokeWidth="1.8">
              <path d="M0 54V4h30l8 8h58v42Z" fill={back} />
              <path d="M10 9h74v32H10Z" fill="#FFFFFF" />
              <path d="M0 56 10 24h96L96 56Z" fill={front} />
              {id === "collecting" ? <path d="M42 33h18v14H42ZM42 38h18M47 33v-3M55 33v-3" fill="#FFFFFF" /> : null}
              {id === "columns" ? <path d="M42 31h20v17H42ZM42 36h20M52 31v17" fill="#FFFFFF" /> : null}
              {id === "counting" ? <path d="M43 40h18M52 33.5v.1M52 46.5v.1" strokeWidth="3.4" /> : null}
            </g>
            <text x="48" y="73" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0E1A2B">
              {{ collecting: "Kegiatan", columns: "Variabel", counting: "Indikator" }[id]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Jenis Metadata",
  art: <SummaryArt />,
  rule: "Kapan dan bagaimana datanya dikumpulkan ada di metadata kegiatan. Arti isi kolomnya ada di metadata variabel. Cara menghitung dan membaca angkanya ada di metadata indikator.",
  note: <>
              Kalau kamu mengisi metadata indikator, jangan lewatkan <strong>Interpretasi</strong>. Isian itu yang paling sering kosong.
            </>,
};
