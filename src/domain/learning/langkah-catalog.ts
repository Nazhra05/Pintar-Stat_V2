export type Takeaway = { title: string; rule: string; learned: string };

// Langkah that exist in the app (D-33 pilot), keyed "<kelas>.<langkah>".
// Text from docs/content/kelas-<K>/, section "Takeaway card" (Kelas 1: "Screens", Simpan).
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
      rule: "Sensus mendata semua, survei menanyai sebagian untuk memperkirakan, Kompromin memakai catatan yang sudah ada. OPD memakai survei atau Kompromin.",
      learned: "memilih cara mendapat data sesuai kebutuhan, dan bahwa pekerjaanmu termasuk statistik.",
    },
  },
  "0.4": {
    takeaway: {
      title: "Angkamu dipakai orang lain",
      rule: "Angka dari OPD dipakai untuk rencana dan keputusan. Satu salah ketik bisa memindahkan layanan ke tempat yang salah, jadi cek di mejamu sebelum dikirim.",
      learned: "statistik sektoral dan pemanfaatan data, serta mengecek angka sebelum dikirim.",
    },
  },
  "1.1": {
    takeaway: {
      title: "Satu sel, satu nilai",
      rule: "Sel angka hanya berisi angka, satuannya ditulis di judul kolom, dan satu baris hanya untuk satu unit. Kalau tidak, rumus melewati selnya tanpa memberi tanda.",
      learned: "tabel rapi, dan interoperabilitas data.",
    },
  },
  "1.2": {
    takeaway: {
      title: "Satuan yang sama",
      rule: "Satu kolom, satu satuan, tertulis di judul kolom. Ubah dulu baris yang satuannya beda sebelum menjumlah.",
      learned: "satuan dan ukuran, serta bahwa 52,6 km sama dengan 52.600 m.",
    },
  },
  "1.3": {
    takeaway: {
      title: "Satu nama untuk satu wilayah",
      rule: "Satu wilayah ditulis dengan satu kode resmi, bukan diketik bebas. Kode yang sama membuat tabel dari OPD mana pun bisa digabung tanpa salah hitung.",
      learned: "kode referensi dan data induk, serta kode wilayah tiap kecamatan.",
    },
  },
  "1.4": {
    takeaway: {
      title: "Tidak melapor bukan nol",
      rule: "Sel yang belum ada laporannya dikosongkan dan alasannya ditulis di catatan. Angka 0 hanya untuk unit yang melapor nol. Sebutkan juga berapa unit yang sudah melapor.",
      learned: "missing value dan response rate.",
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
