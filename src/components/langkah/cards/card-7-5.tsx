import { Scene } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

export const CARD: LangkahCard = {
  title: "Objektivitas",
  art: (
    <Scene
      name="scales-and-ruler"
      width={880}
      height={340}
      alt="Kiri: formulir yang puas dan yang kecewa terletak sama tinggi di timbangan. Kanan: seekor ikan di atas penggaris."
    />
  ),
  rule: "Aturannya sama untuk yang memuji dan yang mengeluh. Angka berubah karena ada bukti, bukan karena ada permintaan. Dalam kabar, tulis angkanya, arahnya, dan sebab yang ada datanya.",
  fill: {
    words: ["permintaan", "sama", "bukti"],
    hint: {
      explain: "Ingat lomba memancing: ada protes yang pantas diikuti, ada yang hanya mendesak.",
      ask: "Apa yang membuatmu mau mengganti angka di papan, dan apa yang tidak cukup?",
    },
  },
  note: <>
              Kalau ada yang minta angkanya diubah, tanyakan dulu: <strong>apa buktinya?</strong> Kadang yang meminta memang benar.
            </>,
};
