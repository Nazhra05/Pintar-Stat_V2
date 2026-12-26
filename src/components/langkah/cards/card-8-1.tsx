import { Scene } from "@/components/langkah/ila/pictures";
import type { LangkahCard } from "./langkah-card";

export const CARD: LangkahCard = {
  title: "ROMANTIK",
  art: (
    <Scene
      name="plan-to-bps-to-door"
      width={880}
      height={340}
      alt="Rancangan survei dikirim ke BPS, catatannya kembali, lalu petugas menanyai warga."
    />
  ),
  rule: "Cek dulu apakah kantor lain merencanakan survei yang sama. Lalu beri tahu BPS sebelum kuesioner dicetak, ikuti catatannya, dan serahkan hasilnya.",
  note: <>
              Sesudah kamu kirim, walidata mengecek apakah ada yang sama, lalu BPS memeriksa rancangannya. Ini berlaku untuk semua survei kantormu,
              juga yang hasilnya cuma dipakai sendiri. <strong>ROMANTIK</strong> berisi rencana sebelum mulai. <strong>Metadata</strong> melaporkan kegiatannya dari awal sampai akhir.
            </>,
};
