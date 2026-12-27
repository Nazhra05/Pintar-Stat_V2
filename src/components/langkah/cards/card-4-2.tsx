import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** A list with three rows; each row is renewed in the months in which its figure is new. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 170"
      role="img"
      aria-label="Daftar dengan tiga data. Sumur bor diperbarui tiap bulan, saluran tiap tiga bulan, dan pipa sekali setahun."
    >
      <image href={sceneSrc("renewal-calendar")} width="440" height="170" />
      <g fill="#0E1A2B" fontSize="16" fontWeight="700">
        {["Sumur bor", "Saluran", "Pipa"].map((name, i) => (
          <text key={name} x="38" y={71 + i * 35}>
            {name}
          </text>
        ))}
      </g>
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Daftar Data",
  art: <SummaryArt />,
  rule: "Daftarkan data yang dihasilkan kantormu sesuai tugasnya. Jadwal pemutakhirannya mengikuti kapan angka barunya ada, dan daftarnya disusun lagi tiap tahun.",
  fill: {
    words: ["daftarnya", "permintaannya", "angka barunya"],
    hint: {
      explain: "Ingat formulir yang masuk sepanjang tahun di mejamu.",
      ask: "Jadwal tiap data ikut apa, dan apa yang disusun ulang setiap tahun?",
    },
  },
  note: <>
              Diskominfo memeriksa daftarnya, dan bupati menetapkannya. <strong>Jadwal Rilis</strong> adalah hal lain:
              kapan angkanya diterbitkan secara resmi.
            </>,
};
