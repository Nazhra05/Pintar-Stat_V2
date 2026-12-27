import { Scene } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

export const CARD: LangkahCard = {
  title: "Relevansi dan Aktualitas",
  art: (
    <Scene
      name="question-table-time"
      width={880}
      height={340}
      alt="Seseorang bertanya, satu tabel di rak menjawabnya, dan tabel itu sampai tepat waktu."
    />
  ),
  rule: "Pilih data yang menjawab pertanyaannya, bukan yang judulnya mirip. Makin cepat sesuatu berubah, makin baru datanya harus. Kalau belum lengkap, beri catatan. Kalau tidak ada, jawab belum ada.",
  fill: {
    words: ["baru", "mirip", "cepat"],
    hint: {
      explain: "Ingat tiga permintaan yang datanya kamu pilih menurut umurnya.",
      ask: "Hal yang berganti tiap hari, masih bisa dijawab tabel tahun lalu?",
    },
  },
  note: <>
              Aktualitas dilihat dari <strong>jeda antara akhir periode data dan hari terbitnya</strong>. Makin pendek jedanya, makin aktual.
            </>,
};
