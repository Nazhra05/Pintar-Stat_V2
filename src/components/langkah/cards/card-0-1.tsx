import { Scene } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

export const INK = "#0E1A2B";

/** Records become a result; the way back does not exist. */
function SummaryArt() {
  return (
    <Scene
      name="notebook-to-board"
      alt="Buku catatan diolah menjadi total dan rata-rata"
      width={880}
      height={328}
    />
  );
}

export const CARD: LangkahCard = {
  title: "Data dan Statistik",
  art: <SummaryArt />,
  rule: "Data mentah adalah catatan satu per satu. Statistik adalah data yang sudah diolah, hasilnya berupa angka.",
  fill: {
    words: ["Statistik", "Grafik", "Data mentah"],
    hint: {
      explain: "Ingat telepon petani tadi: kamu membetulkan buku dulu, baru angka di papan.",
      ask: "Mana yang ditulis lebih dulu, dan mana yang baru muncul setelah dihitung?",
    },
  },
  note: <>
              Rekap hanya bisa dibuat ulang kalau <strong>semua catatannya lengkap</strong>. Jadi simpan
              catatannya, jangan hanya rekapnya.
            </>,
};
