import type { LangkahCard } from "./langkah-card";

const INK = { stroke: "#0E1A2B", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** One table with its five kinds of information, each named beside it. */
function SummaryArt() {
  const names = [
    { name: "judul", y: 36, color: "#0073A8" },
    { name: "satuan", y: 60, color: "#0F766E" },
    { name: "waktu", y: 84, color: "#4C3EC4" },
    { name: "arti kolom", y: 148, color: "#B45309" },
    { name: "sumber", y: 172, color: "#C23B32" },
  ];
  return (
    <svg
      viewBox="0 0 440 200"
      role="img"
      aria-label="Tabel pohon peneduh dengan judul, satuan batang, waktu 5 Mei 2026, arti kolom H yaitu hilang, dan sumber Dinas Lingkungan Hidup."
    >
      <path d="M22 18h280v178H22Z" fill="#DCE5EE" />
      <path d="M14 10h280v178H14Z" fill="#FFFFFF" {...INK} />
      <path d="M28 94h252M28 118h252" fill="none" stroke="#B8C6D6" strokeWidth="1.4" />
      <g fontSize="16" fontWeight="700">
        <text x="28" y="41" fill="#0073A8">
          Pohon peneduh
        </text>
        <text x="28" y="65" fill="#0F766E">
          (batang)
        </text>
        <text x="116" y="65" fill="#4C3EC4">
          5 Mei 2026
        </text>
        <g fill="#0E1A2B" fontSize="15">
          <text x="28" y="111">
            Jalan Pasar
          </text>
          <text x="196" y="111" textAnchor="end">
            10
          </text>
          <text x="262" y="111" textAnchor="end">
            8
          </text>
          <text x="196" y="88" textAnchor="end">
            Ditanam
          </text>
          <text x="262" y="88" textAnchor="end">
            H
          </text>
        </g>
        <text x="28" y="153" fill="#B45309">
          H = hilang
        </text>
        <text x="28" y="177" fill="#C23B32" fontSize="15">
          Dinas Lingkungan Hidup
        </text>
        {names.map(({ name, y, color }) => (
          <text key={name} x="322" y={y + 5} fill={color} fontSize="17">
            {name}
          </text>
        ))}
      </g>
      {names.map(({ name, y, color }) => (
        <path key={name} d={`M300 ${y}h14`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Keterangan Tabel",
  art: <SummaryArt />,
  rule: "Tulis judul, satuan, waktu, sumber, dan arti tiap kolom di tabelnya sendiri, lalu cocokkan dengan isinya.",
  fill: {
    words: ["isinya", "suratnya", "tabelnya"],
    hint: {
      explain: "Ingat orang yang menebak-nebak isi tabel lampu jalanmu.",
      ask: "Kalau Pak Hendra sudah pindah, keterangannya dibaca di mana, dan harus cocok dengan apa?",
    },
  },
  note: <>
              Data yang mudah dipahami pembacanya punya <strong>interpretabilitas</strong>. Lapisan berikutnya{" "}
              <strong>metadata</strong>: keterangan lebih lengkap yang menyertai data.
            </>,
};
