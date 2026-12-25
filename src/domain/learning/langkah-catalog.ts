export type Takeaway = { title: string; rule: string; learned: string };

// Langkah that exist in the app (D-33 pilot), keyed "<kelas>.<langkah>".
// Text from docs/content/kelas-<K>/, section "Takeaway card" (Kelas 1: "Screens", Simpan).
// `skill` is what the agent can do afterwards, listed under "Yang akan kamu kuasai" on the Kelas page.
const BUILT: Record<string, { skill: string; takeaway: Takeaway }> = {
  "0.1": {
    skill: "Membedakan data mentah dan statistik di pekerjaanmu",
    takeaway: {
      title: "Data dan Statistik",
      rule: "Data mentah adalah catatan satu per satu. Statistik adalah data yang sudah diolah, hasilnya berupa angka.",
      learned: "membedakan data mentah dan statistik di pekerjaanmu sehari-hari.",
    },
  },
  "0.2": {
    skill: "Mengolah catatan menjadi angka yang menjawab pertanyaan",
    takeaway: {
      title: "Mengolah Data",
      rule: "Mengolah data berarti mengubah banyak catatan menjadi rekap (tabulasi) yang menjawab pertanyaan.",
      learned: "mengolah data mentah menjadi statistik yang bisa dibaca orang lain.",
    },
  },
  "0.3": {
    skill: "Memilih cara mendapat data: sensus, survei, atau Kompromin",
    takeaway: {
      title: "Sensus, Survei, Kompromin",
      rule: "Sensus mendata semua, survei menanya sebagian untuk memperkirakan semuanya, Kompromin merangkum catatan yang sudah ada. OPD memakai survei atau Kompromin.",
      learned: "memilih cara mendapat data sesuai kebutuhan, dan bahwa pekerjaanmu termasuk statistik.",
    },
  },
  "0.4": {
    skill: "Mengenali data mana yang dikerjakan kantormu dan mana yang diminta",
    takeaway: {
      title: "Statistik Dasar, Sektoral, Khusus",
      rule: "Statistik dasar dibuat BPS untuk keperluan luas. Statistik sektoral dibuat instansi pemerintah untuk tugasnya. Statistik khusus dibuat lembaga atau masyarakat untuk kebutuhannya sendiri.",
      learned: "tiga jenis statistik, dan bahwa rekap yang kamu susun di OPD adalah statistik sektoral.",
    },
  },
  "1.1": {
    skill: "Mengisi tabel supaya tidak ada baris yang terlewat",
    takeaway: {
      title: "Tabel Rapi",
      rule: "Satu baris untuk satu hal, satu sel untuk satu nilai. Satuannya ditulis di judul kolom, dan setiap baris lengkap sendiri.",
      learned: "tabel rapi, dan interoperabilitas data.",
    },
  },
  "1.2": {
    skill: "Menyamakan satuan sebelum menjumlahkan",
    takeaway: {
      title: "Satuan",
      rule: "Satu kolom, satu satuan, tertulis di judul kolom. Samakan dulu satuannya sebelum menjumlahkan, dan tanyakan kalau isinya belum jelas.",
      learned: "satuan dan ukuran, serta menyamakan satuan sebelum menjumlahkan.",
    },
  },
  "1.3": {
    skill: "Menggabungkan dua tabel lewat kode, bukan lewat nama",
    takeaway: {
      title: "Kode Referensi",
      rule: "Gabungkan tabel lewat kode, bukan lewat nama. Kodenya harus dari daftar yang sama. Kalau daftarnya beda, pakai tabel penghubung.",
      learned: "kode referensi dan data induk, serta menghubungkan dua daftar kode.",
    },
  },
  "1.4": {
    skill: "Membedakan angka nol dan data yang belum dilaporkan",
    takeaway: {
      title: "Data Kosong dan Nol",
      rule: "Angka 0 hanya untuk yang melapor nol. Yang belum melapor dibiarkan kosong dengan catatan, dan total selalu menyebut berapa yang sudah melapor.",
      learned: "missing value dan kelengkapan data.",
    },
  },
  "2.1": {
    skill: "Menemukan angka yang membuat total tidak cocok",
    takeaway: {
      title: "Konsistensi Total",
      rule: "Kalau total tidak cocok, jangan ganti totalnya supaya pas. Telusuri baris dan kolomnya, lalu kembali ke sumber datanya. Total yang cocok pun belum tentu isinya benar.",
      learned: "konsistensi total baris dan kolom.",
    },
  },
  "2.2": {
    skill: "Menentukan persentase itu dari berapa",
    takeaway: {
      title: "Persentase",
      rule: "Persen baru berarti kalau tahu dari berapa. Sebutkan jumlah pembaginya, dan hitung ulang dari jumlahnya kalau beberapa kelompok digabung.",
      learned: "persentase dan pembaginya.",
    },
  },
  "2.3": {
    skill: "Memilih angka yang mewakili data: rata-rata atau median",
    takeaway: {
      title: "Rata-rata dan Median",
      rule: "Kalau yang dicari jatah yang sama besar, pakai rata-rata. Kalau yang dicari kebiasaan dan ada angka yang jauh sendiri, periksa dulu angka itu, lalu pakai median.",
      learned: "rata-rata dan median.",
    },
  },
  "2.4": {
    skill: "Menghitung perubahan sebagai jumlah dan sebagai persen",
    takeaway: {
      title: "Pertumbuhan",
      rule: "Pertumbuhan dihitung dari keadaan sebelumnya. Tulis selisihnya dan persennya, dan sebutkan dibanding kapan.",
      learned: "pertumbuhan dan waktu pembandingnya.",
    },
  },
  "3.1": {
    skill: "Memilih grafik yang cocok dengan pertanyaannya",
    takeaway: {
      title: "Jenis Grafik",
      rule: "Batang untuk membandingkan, garis untuk perubahan dari waktu ke waktu, lingkaran untuk bagian dari satu keseluruhan. Masukkan hanya yang ditanyakan.",
      learned: "jenis grafik dan pertanyaan yang cocok untuknya.",
    },
  },
  "3.2": {
    skill: "Mengenali grafik yang menipu mata",
    takeaway: {
      title: "Sumbu Grafik",
      rule: "Sumbu grafik batang mulai dari 0. Grafik garis boleh mulai dari angka lain, asal tertulis. Baca angka di sumbunya sebelum membandingkan.",
      learned: "cara membaca dan mengatur sumbu grafik.",
    },
  },
  "3.3": {
    skill: "Melengkapi judul, satuan, waktu, sumber, dan arti kolom sebuah tabel",
    takeaway: {
      title: "Keterangan Tabel",
      rule: "Tulis judul, satuan, waktu, sumber, dan arti tiap kolom di tabelnya sendiri, lalu cocokkan dengan isinya. Keterangan selebihnya ada di metadata.",
      learned: "interpretabilitas: data yang mudah dipahami pembacanya.",
    },
  },
  "4.1": {
    skill: "Mengirim data lewat Walidata dan membereskan yang dikembalikan",
    takeaway: {
      title: "Produsen Data dan Walidata",
      rule: "Kantormu menghasilkan data dan memperbaikinya dari catatan sendiri. Diskominfo memeriksa, mengembalikan yang belum sesuai, lalu menerbitkannya.",
      learned: "peran Produsen Data, Walidata, dan Pembina Data.",
    },
  },
  "4.2": {
    skill: "Memilih data kantormu dan mendaftarkannya dengan jadwal yang cocok",
    takeaway: {
      title: "Daftar Data",
      rule: "Daftarkan data yang dihasilkan kantormu sesuai tugasnya. Jadwal pemutakhirannya mengikuti kapan angka barunya ada, dan daftarnya disusun lagi tiap tahun.",
      learned: "Daftar Data: data yang akan dikumpulkan tahun depan, dengan produsen dan jadwalnya.",
    },
  },
  "5.1": {
    skill: "Menetapkan siapa yang dihitung dan siapa yang tidak, sebelum menghitung",
    takeaway: {
      title: "Definisi",
      rule: "Tulis batasnya sebelum menghitung: siapa yang ikut dan siapa yang tidak. Kalau batasnya berubah, angkanya tidak bisa langsung dibandingkan.",
      learned: "definisi: penjelasan yang memberi batas arti dan cakupan data.",
    },
  },
  "5.2": {
    skill: "Memakai kelompok yang bisa dibandingkan dan digabung",
    takeaway: {
      title: "Klasifikasi",
      rule: "Setiap hal masuk tepat satu kelompok, dan semua kantor memakai kelompok yang sama. Kelompok kecil bisa digabung, kelompok besar tidak bisa dipecah tanpa catatannya.",
      learned: "klasifikasi: penggolongan data ke dalam kelompok yang baku.",
    },
  },
  "5.3": {
    skill: "Mencari Standar Data di katalog BPS dan memakainya untuk data kantormu",
    takeaway: {
      title: "Standar Data",
      rule: "Cari dulu di katalog BPS, juga dengan kata lain, lalu baca artinya. Kalau standarnya belum ada, tanya Diskominfo.",
      learned: "lima isian Standar Data: konsep, definisi, klasifikasi, ukuran, dan satuan.",
    },
  },
  "6.1": {
    skill: "Mencari jawaban di metadata yang tepat dan menulis cara membaca sebuah angka",
    takeaway: {
      title: "Jenis Metadata",
      rule: "Kapan dan bagaimana datanya dikumpulkan ada di metadata kegiatan. Arti isi kolomnya ada di metadata variabel. Cara menghitung dan membaca angkanya ada di metadata indikator.",
      learned: "tiga jenis metadata: kegiatan, variabel, dan indikator.",
    },
  },
  "6.2": {
    skill: "Mengisi metadata variabel supaya orang lain bisa meneruskan datamu",
    takeaway: {
      title: "Metadata Variabel",
      rule: "Tulis waktunya, tipe datanya, dan aturan isinya. Aturan menahan yang mustahil, bukan yang jarang. Angka yang tidak pernah dijumlahkan, seperti nomor telepon, disimpan sebagai teks.",
      learned: "metadata variabel: keterangan tentang isi satu kolom, dari artinya sampai aturan pengisiannya.",
    },
  },
  "7.1": {
    skill: "Menemukan angka yang janggal dan menanyakannya sebelum dikirim",
    takeaway: {
      title: "Akurasi",
      rule: "Angka yang janggal dan belum ada penjelasannya ditanyakan ke sumbernya, bukan ditebak. Angka yang terlalu rapi juga bisa janggal.",
      learned: "akurasi: seberapa dekat angkamu dengan keadaan yang sebenarnya.",
    },
  },
  "7.2": {
    skill: "Menjaga supaya orang tidak bisa dikenali dari datamu",
    takeaway: {
      title: "Kerahasiaan",
      rule: "Orang bisa dikenali tanpa namanya. Buang juga kolom yang menunjuk ke satu orang, dan gabungkan baris yang isinya terlalu sedikit. Daftar lengkap hanya untuk yang berhak.",
      learned: "kerahasiaan: orang di dalam data tidak bisa dikenali, langsung maupun tidak langsung.",
    },
  },
  "7.3": {
    skill: "Mengirim berkas yang langsung bisa diolah mesin",
    takeaway: {
      title: "Format Terbuka",
      rule: "Untuk mesin, kirim format terbuka seperti CSV: satu baris judul kolom, lalu isinya. Untuk dibaca orang, PDF atau gambar.",
      learned: "format terbuka: berkas yang baris dan kolomnya bisa dibaca mesin.",
    },
  },
  "7.4": {
    skill: "Memilih data yang menjawab permintaan dan masih berlaku",
    takeaway: {
      title: "Relevansi dan Aktualitas",
      rule: "Pilih data yang menjawab pertanyaannya, bukan yang judulnya mirip. Makin cepat sesuatu berubah, makin baru datanya harus. Kalau belum lengkap, beri catatan. Kalau tidak ada, jawab belum ada.",
      learned: "relevansi dan aktualitas: datanya menjawab kebutuhan, dan datang selagi masih berguna.",
    },
  },
  "7.5": {
    skill: "Memakai aturan yang sama untuk semua, dan mengubah angka hanya kalau ada buktinya",
    takeaway: {
      title: "Objektivitas",
      rule: "Aturannya sama untuk yang memuji dan yang mengeluh. Angka berubah karena ada bukti, bukan karena ada yang meminta. Dalam kabar, tulis angkanya, arahnya, dan sebab yang ada datanya.",
      learned: "objektivitas: data menunjukkan keadaan yang sebenarnya, bukan pendapat pribadi.",
    },
  },
  "8.1": {
    skill: "Memberi tahu BPS sebelum survei kantormu dimulai",
    takeaway: {
      title: "ROMANTIK",
      rule: "Cek dulu apakah kantor lain sudah merencanakan survei yang sama. Lalu kirim rancangannya lewat ROMANTIK sebelum kuesioner dicetak, ikuti catatan BPS, dan serahkan hasilnya. Berlaku juga untuk survei yang hasilnya cuma dipakai kantormu.",
      learned: "ROMANTIK (Rekomendasi Kegiatan Statistik): BPS memeriksa rancangan survei sebelum dijalankan.",
    },
  },
  "8.2": {
    skill: "Membandingkan data dan aturannya dengan keadaan hari ini",
    takeaway: {
      title: "Reviu Data",
      rule: "Paling sedikit setahun sekali, bandingkan data dan aturannya dengan keadaan hari ini. Catat baris yang tidak cocok lagi, dengan buktinya. Yang tua belum tentu usang.",
      learned: "reviu: memeriksa apakah data dan aturannya masih cocok dengan keadaan hari ini.",
    },
  },
  "8.3": {
    skill: "Memperbarui yang tidak cocok lagi, dan mencatat apa yang berubah dan kenapa",
    takeaway: {
      title: "Pemutakhiran",
      rule: "Perbaiki datamu sendiri, dan bicarakan dulu lewat Diskominfo kalau aturannya dipakai bersama. Tulis apa yang berubah, mulai kapan, dan kenapa.",
      learned: "pemutakhiran: memperbaiki data dan aturannya dari hasil reviu, dengan catatan perubahannya.",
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
