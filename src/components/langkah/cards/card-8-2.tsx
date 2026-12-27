import { Scene } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

export const CARD: LangkahCard = {
  title: "Reviu Data",
  // The sheet in front of the place itself: one row does not match any more
  art: (
    <Scene
      name="review-summary"
      width={880}
      height={340}
      alt="Seseorang memegang lembar daftar di depan tempatnya, dan menandai satu baris."
    />
  ),
  rule: "Paling sedikit setahun sekali, bandingkan data dan aturannya dengan keadaan hari ini. Catat baris yang tidak cocok lagi, dengan buktinya. Jangan anggap usang hanya karena tua.",
  fill: {
    words: ["usang", "cocok", "tua"],
    hint: {
      explain: "Ingat kota yang kamu periksa tempat demi tempat.",
      ask: "Kapan sebuah baris perlu dicatat, dan apakah umurnya saja sudah jadi alasan?",
    },
  },
  note: <>
              Yang direviu bukan cuma angkanya, tetapi juga <strong>standar data, metadata, dan kode referensi</strong>. Reviu hanya menemukan dan mencatat. Memperbaikinya dilakukan sesudah itu.
            </>,
};
