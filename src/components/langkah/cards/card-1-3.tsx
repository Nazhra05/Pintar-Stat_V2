import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** Two lists that write the name differently and meet in the code. */
function SummaryArt() {
  const lists = [
    { x: 20, name: "Kec. Sangir" },
    { x: 270, name: "SGR" },
  ];
  return (
    <svg
      viewBox="0 0 440 150"
      role="img"
      aria-label="Dua daftar menulis Kec. Sangir dan SGR. Keduanya bertemu lewat kode 13.11.01."
    >
      <image href={sceneSrc("same-code")} width="440" height="150" />
      {lists.map(({ x, name }) => (
        <g key={name} textAnchor="middle" fontWeight="700" fill="#0E1A2B">
          <text x={x + 70} y="46" fontSize="17">
            {name}
          </text>
          <text x={x + 70} y="103" fontSize="18">
            13.11.01
          </text>
        </g>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Kode Referensi",
  art: <SummaryArt />,
  rule: "Gabungkan tabel lewat kode, bukan lewat nama. Kodenya harus dari daftar yang sama. Kalau daftarnya beda, pakai tabel penghubung.",
  note: <>
              Data yang disepakati untuk dipakai bersama, misalnya data penduduk, namanya <strong>data induk</strong>.
              Kode hanya menandai barisnya, jadi angkanya tetap perlu diperiksa.
            </>,
};
