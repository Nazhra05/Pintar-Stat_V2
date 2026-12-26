import { sceneSrc } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

/** A sheet from the catalogue with the five parts, and a glass that looks for it. */
function SummaryArt() {
  return (
    <svg
      viewBox="0 0 440 190"
      role="img"
      aria-label="Lembar standar luas panen dari katalog BPS dengan lima isian: konsep, definisi, klasifikasi, ukuran, dan satuan."
    >
      <image href={sceneSrc("standard-sheet")} width="440" height="190" />
      <text x="54" y="45" fontSize="17" fontWeight="700" fill="#0E1A2B">
        luas panen
      </text>
      {["Konsep", "Definisi", "Klasifikasi", "Ukuran", "Satuan"].map((label, i) => (
        <text key={label} x="54" y={74 + i * 23} fontSize="14.5" fontWeight="600" fill="#0E1A2B">
          {label}
        </text>
      ))}
    </svg>
  );
}

export const CARD: LangkahCard = {
  title: "Standar Data",
  art: <SummaryArt />,
  rule: "Cari dulu di katalog BPS, juga dengan kata lain, lalu baca artinya. Kalau standarnya belum ada, tanya Diskominfo.",
  note: <>
              Kalau satuan di templat lain dari standarnya, ikuti templatnya. Kalau sebuah standar tidak cocok dengan
              keadaan di lapangan, sampaikan masukanmu lewat <strong>Diskominfo</strong>.
            </>,
};
