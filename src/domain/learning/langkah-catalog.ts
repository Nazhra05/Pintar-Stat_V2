export type Takeaway = { title: string; rule: string; learned: string };

// Langkah that exist in the app (D-33 pilot), keyed "<kelas>.<langkah>".
// Text from docs/content/kelas-0/, section "Takeaway card".
const BUILT: Record<string, { takeaway: Takeaway }> = {
  "0.1": {
    takeaway: {
      title: "Data atau statistik?",
      rule: "Data adalah catatan mentah yang belum diolah. Statistik adalah data yang sudah diolah menjadi ringkasan.",
      learned: "membedakan data dan statistik di pekerjaanmu sehari-hari.",
    },
  },
  "0.2": {
    takeaway: {
      title: "Mengolah data jadi statistik",
      rule: "Hitung catatan per kelompok, pastikan totalnya sama dengan jumlah catatan. Hasilnya statistik yang menjawab pertanyaan.",
      learned: "mengolah data mentah menjadi statistik yang bisa dibaca orang lain.",
    },
  },
  "0.3": {
    takeaway: {
      title: "Tiga cara mendapat data",
      rule: "Sensus mendata semua, survei menanyai sebagian untuk memperkirakan, Kompromin memakai catatan yang sudah ada. Kebanyakan data OPD adalah Kompromin.",
      learned: "memilih cara mendapat data sesuai kebutuhan, dan bahwa pekerjaanmu termasuk statistik.",
    },
  },
};

export function builtLangkah(kelas: number, langkah: number) {
  return BUILT[`${kelas}.${langkah}`] ?? null;
}

export function parseLangkahSlug(kelasSlug: string, langkahSlug: string) {
  const k = /^kelas-(0|[1-9]\d*)$/.exec(kelasSlug);
  const l = /^langkah-([1-9]\d*)$/.exec(langkahSlug);
  return k && l ? { kelas: Number(k[1]), langkah: Number(l[1]) } : null;
}

export function langkahHref(kelas: number, langkah: number) {
  return `/belajar/kelas-${kelas}/langkah-${langkah}`;
}
