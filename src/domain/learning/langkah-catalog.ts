// Langkah that exist in the app (D-33 pilot), keyed "<kelas>.<langkah>".
// `skill` is what the agent can do afterwards, listed under "Yang akan kamu kuasai" on the Kelas page.
// `learned` holds the official terms, for the search in Pustaka. The card itself is in src/components/langkah/cards/.
const BUILT: Record<string, { skill: string; learned: string }> = {
  "0.1": {
    skill: "Membedakan data mentah dan statistik di pekerjaanmu",
    learned: "membedakan data mentah dan statistik di pekerjaanmu sehari-hari.",
  },
  "0.2": {
    skill: "Mengolah catatan menjadi angka yang menjawab pertanyaan",
    learned: "mengolah data mentah menjadi statistik yang bisa dibaca orang lain.",
  },
  "0.3": {
    skill: "Memilih cara mendapat data: sensus, survei, atau Kompromin",
    learned: "memilih cara mendapat data sesuai kebutuhan, dan bahwa pekerjaanmu termasuk statistik.",
  },
  "0.4": {
    skill: "Mengenali data mana yang dikerjakan kantormu dan mana yang diminta",
    learned: "tiga jenis statistik, dan bahwa rekap yang kamu susun di OPD adalah statistik sektoral.",
  },
  "1.1": {
    skill: "Mengisi tabel supaya tidak ada baris yang terlewat",
    learned: "tabel rapi, dan interoperabilitas data.",
  },
  "1.2": {
    skill: "Menyamakan satuan sebelum menjumlahkan",
    learned: "satuan dan ukuran, serta menyamakan satuan sebelum menjumlahkan.",
  },
  "1.3": {
    skill: "Menggabungkan dua tabel lewat kode, bukan lewat nama",
    learned: "kode referensi dan data induk, serta menghubungkan dua daftar kode.",
  },
  "1.4": {
    skill: "Membedakan angka nol dan data yang belum dilaporkan",
    learned: "missing value dan kelengkapan data.",
  },
  "2.1": {
    skill: "Menemukan angka yang membuat total tidak cocok",
    learned: "konsistensi total baris dan kolom.",
  },
  "2.2": {
    skill: "Menentukan persentase itu dari berapa",
    learned: "persentase dan pembaginya.",
  },
  "2.3": {
    skill: "Memilih angka yang mewakili data: rata-rata atau median",
    learned: "rata-rata dan median.",
  },
  "2.4": {
    skill: "Menghitung perubahan sebagai jumlah dan sebagai persen",
    learned: "pertumbuhan dan waktu pembandingnya.",
  },
  "3.1": {
    skill: "Memilih grafik yang cocok dengan pertanyaannya",
    learned: "jenis grafik dan pertanyaan yang cocok untuknya.",
  },
  "3.2": {
    skill: "Mengenali grafik yang menipu mata",
    learned: "cara membaca dan mengatur sumbu grafik.",
  },
  "3.3": {
    skill: "Melengkapi judul, satuan, waktu, sumber, dan arti kolom sebuah tabel",
    learned: "interpretabilitas: data yang mudah dipahami pembacanya.",
  },
  "4.1": {
    skill: "Mengirim data lewat Walidata dan membereskan yang dikembalikan",
    learned: "peran Produsen Data, Walidata, dan Pembina Data.",
  },
  "4.2": {
    skill: "Memilih data kantormu dan mendaftarkannya dengan jadwal yang cocok",
    learned: "Daftar Data: data yang akan dikumpulkan tahun depan, dengan produsen dan jadwalnya.",
  },
  "5.1": {
    skill: "Menetapkan siapa yang dihitung dan siapa yang tidak, sebelum menghitung",
    learned: "definisi: penjelasan yang memberi batas arti dan cakupan data.",
  },
  "5.2": {
    skill: "Memakai kelompok yang bisa dibandingkan dan digabung",
    learned: "klasifikasi: penggolongan data ke dalam kelompok yang baku.",
  },
  "5.3": {
    skill: "Mencari Standar Data di katalog BPS dan memakainya untuk data kantormu",
    learned: "lima isian Standar Data: konsep, definisi, klasifikasi, ukuran, dan satuan.",
  },
  "6.1": {
    skill: "Mencari jawaban di metadata yang tepat dan menulis cara membaca sebuah angka",
    learned: "tiga jenis metadata: kegiatan, variabel, dan indikator.",
  },
  "6.2": {
    skill: "Mengisi metadata variabel supaya orang lain bisa meneruskan datamu",
    learned: "metadata variabel: keterangan tentang isi satu kolom, dari artinya sampai aturan pengisiannya.",
  },
  "7.1": {
    skill: "Menemukan angka yang janggal dan menanyakannya sebelum dikirim",
    learned: "akurasi: seberapa dekat angkamu dengan keadaan yang sebenarnya.",
  },
  "7.2": {
    skill: "Menjaga supaya orang tidak bisa dikenali dari datamu",
    learned: "kerahasiaan: orang di dalam data tidak bisa dikenali, langsung maupun tidak langsung.",
  },
  "7.3": {
    skill: "Mengirim berkas yang langsung bisa diolah mesin",
    learned: "format terbuka: berkas yang baris dan kolomnya bisa dibaca mesin.",
  },
  "7.4": {
    skill: "Memilih data yang menjawab permintaan dan masih berlaku",
    learned: "relevansi dan aktualitas: datanya menjawab kebutuhan, dan datang selagi masih berguna.",
  },
  "7.5": {
    skill: "Memakai aturan yang sama untuk semua, dan mengubah angka hanya kalau ada buktinya",
    learned: "objektivitas: data menunjukkan keadaan yang sebenarnya, bukan pendapat pribadi.",
  },
  "8.1": {
    skill: "Memberi tahu BPS sebelum survei kantormu dimulai",
    learned: "ROMANTIK (Rekomendasi Kegiatan Statistik): BPS memeriksa rancangan survei sebelum dijalankan.",
  },
  "8.2": {
    skill: "Membandingkan data dan aturannya dengan keadaan hari ini",
    learned: "reviu: memeriksa apakah data dan aturannya masih cocok dengan keadaan hari ini.",
  },
  "8.3": {
    skill: "Memperbarui yang tidak cocok lagi, dan mencatat apa yang berubah dan kenapa",
    learned: "pemutakhiran: memperbaiki data dan aturannya dari hasil reviu, dengan catatan perubahannya.",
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

/** The cards of a Kelas in Pustaka, opened at the one of this Langkah. */
export function cardHref(kelas: number, langkah: number) {
  return `/pustaka/kelas-${kelas}?kartu=${langkah}`;
}
